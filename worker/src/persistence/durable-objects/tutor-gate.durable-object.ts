import { PresetFlights } from "./preset-flights";
import { reserve, type Reservation } from "./provider-budget";
import {
  TUTOR_GATE_SCHEMA_DDL,
  type AccessPinEntity,
  type EnrolledStudentEntity,
  type GlobalUsageEntity,
  type PinPolicyEntity,
  type RosterPolicyEntity,
  type StudentUsageEntity,
} from "#persistence/schema/tutor-gate.schema";

export interface DurableObjectSqlCursor<T = Record<string, unknown>> {
  toArray: () => T[];
  one: () => T;
}

export interface DurableObjectSqlLike {
  exec: <T = Record<string, unknown>>(
    query: string,
    ...bindings: unknown[]
  ) => DurableObjectSqlCursor<T>;
}

export interface DurableObjectStateLike {
  storage: {
    sql: DurableObjectSqlLike;
  };
  blockConcurrencyWhile: <T>(callback: () => Promise<T>) => Promise<T>;
}

const DEFAULT_DAILY_STUDENT_LIMIT = 200;
const DEFAULT_GLOBAL_DAILY_LIMIT = 15000;
const MAX_CONCURRENT_SLOTS = 5;
const MAX_QUEUE_LENGTH = 60;
const SLOT_TTL_MS = 120_000;
const QUEUE_WAIT_TIMEOUT_MS = 12_000;
const AUTH_FAIL_WINDOW_MS = 10 * 60_000;
const AUTH_FAIL_MAX = 25;

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

function parseClampedInt(
  raw: string | null,
  fallback: number,
  min: number,
  max: number,
): number {
  const parsed = Number(raw ?? fallback);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }
  return Math.max(min, Math.min(max, Math.floor(parsed)));
}

/**
 * SQLite-backed Cloudflare Durable Object providing:
 * 1) FIFO concurrency semaphore (`class-<utcDay>` shard) + per-student/global daily quotas
 * 2) Expiring shared and single-device one-time access PIN registry (`auth-pins` shard)
 * 3) Zero-PII hashed LMS Trainee ID roster (`auth-pins` shard)
 */
export class TutorGate {
  private readonly presets = new PresetFlights();
  private readonly _ctx: DurableObjectStateLike;
  private readonly _owners = new Map<string, string>();
  private readonly _activeTokens = new Map<string, number>();
  private readonly _waitQueue: Array<(slotToken: string) => void> = [];
  private readonly _authFailures = new Map<string, number[]>();

  public constructor(ctx: DurableObjectStateLike, _env: unknown) {
    this._ctx = ctx;
    void ctx.blockConcurrencyWhile(async () => {
      for (const ddl of TUTOR_GATE_SCHEMA_DDL) {
        this._ctx.storage.sql.exec(ddl);
      }
      // A slow inference can outlive this object instance. Recover the
      // outstanding reservations before the next acquire or release.
      const active = this._ctx.storage.sql
        .exec<{ token: string; student: string; acquired: number }>(
          "SELECT token,student,acquired FROM pending_answers",
        )
        .toArray();
      for (const row of active) {
        this._activeTokens.set(row.token, row.acquired);
        this._owners.set(row.token, row.student);
      }
      this.pruneExpiredSlots();
    });
  }

  private reported(student: string) {
    return (
      this._ctx.storage.sql
        .exec<{ outputTokens: number; measuredReplies: number }>(
          "SELECT outputTokens, measuredReplies FROM reply_usage WHERE student=?",
          student,
        )
        .toArray()[0] ?? { outputTokens: 0, measuredReplies: 0 }
    );
  }
  private isPinEnforced(): boolean {
    const rows = this._ctx.storage.sql
      .exec<Pick<PinPolicyEntity, "enforced">>(
        "SELECT enforced FROM pin_policy WHERE key = 'auth'",
      )
      .toArray();
    return Number(rows[0]?.enforced ?? 0) === 1;
  }

  private isRosterEnforced(): boolean {
    const rows = this._ctx.storage.sql
      .exec<Pick<RosterPolicyEntity, "enforced">>(
        "SELECT enforced FROM roster_policy WHERE key = 'auth'",
      )
      .toArray();
    return Number(rows[0]?.enforced ?? 0) === 1;
  }

  private getRosterStatus(): {
    enforced: boolean;
    activeCount: number;
    cohorts: Array<{ cohort: string; count: number }>;
  } {
    const cohorts = this._ctx.storage.sql
      .exec<{ cohort: string; count: number }>(
        "SELECT cohort, COUNT(*) AS count FROM enrolled_students WHERE active = 1 GROUP BY cohort ORDER BY cohort ASC",
      )
      .toArray()
      .map((row) => ({ cohort: row.cohort, count: Number(row.count ?? 0) }));
    const activeCount = cohorts.reduce((sum, item) => sum + item.count, 0);
    return {
      enforced: this.isRosterEnforced(),
      activeCount,
      cohorts,
    };
  }

  private pruneAuthFailures(key: string, now: number): number[] {
    const existing = this._authFailures.get(key) ?? [];
    const recent = existing.filter((ts) => now - ts < AUTH_FAIL_WINDOW_MS);
    if (recent.length > 0) {
      this._authFailures.set(key, recent);
    } else {
      this._authFailures.delete(key);
    }
    return recent;
  }

  private getStudentCount(studentId: string): number {
    const rows = this._ctx.storage.sql
      .exec<Pick<StudentUsageEntity, "count">>(
        "SELECT count FROM student_usage WHERE student_id = ?",
        studentId,
      )
      .toArray();
    return Number(rows[0]?.count ?? 0);
  }

  private getGlobalCount(): number {
    const rows = this._ctx.storage.sql
      .exec<Pick<GlobalUsageEntity, "count">>(
        "SELECT count FROM global_usage WHERE key = 'all'",
      )
      .toArray();
    return Number(rows[0]?.count ?? 0);
  }

  private pruneExpiredSlots(): void {
    const now = Date.now();
    for (const [token, acquiredAt] of this._activeTokens.entries()) {
      if (now - acquiredAt > SLOT_TTL_MS) {
        this._activeTokens.delete(token);
        this._owners.delete(token);
        this._ctx.storage.sql.exec(
          "DELETE FROM pending_answers WHERE token=?",
          token,
        );
      }
    }
    this.drainQueue();
  }

  private drainQueue(): void {
    while (
      this._activeTokens.size < MAX_CONCURRENT_SLOTS &&
      this._waitQueue.length > 0
    ) {
      const waiter = this._waitQueue.shift();
      if (!waiter) {
        break;
      }
      const slotToken = crypto.randomUUID();
      this._activeTokens.set(slotToken, Date.now());
      waiter(slotToken);
    }
  }

  public async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const json = jsonResponse;
    if (request.method === "POST" && url.pathname === "/preset")
      return this.presets.handle(request);
    if (request.method === "POST" && url.pathname === "/provider") {
      const body = (await request.json()) as Reservation;
      return json({
        allowed: reserve(this._ctx.storage.sql, body, Date.now()),
      });
    }

    if (request.method === "GET" && url.pathname === "/quota") {
      this.pruneExpiredSlots();
      const studentId = (url.searchParams.get("studentId") ?? "anon").slice(
        0,
        36,
      );
      const limit = parseClampedInt(
        url.searchParams.get("limit"),
        DEFAULT_DAILY_STUDENT_LIMIT,
        1,
        500,
      );
      const used = this.getStudentCount(studentId);
      return json({
        ...this.reported(studentId),
        used,
        limit,
        remaining: Math.max(0, limit - used),
        activeSlots: this._activeTokens.size,
        queued: this._waitQueue.length,
      });
    }

    if (request.method === "POST" && url.pathname === "/acquire") {
      this.pruneExpiredSlots();
      const body = (await request.json()) as {
        studentId?: string;
        studentLimit?: number;
        globalLimit?: number;
      };
      const studentId = (body.studentId ?? "anon").slice(0, 36);
      const studentLimit = Math.max(
        1,
        Math.min(
          500,
          Math.floor(body.studentLimit ?? DEFAULT_DAILY_STUDENT_LIMIT),
        ),
      );
      const globalLimit = Math.max(
        100,
        Math.min(
          20_000,
          Math.floor(body.globalLimit ?? DEFAULT_GLOBAL_DAILY_LIMIT),
        ),
      );

      const initialStudentCount = this.getStudentCount(studentId);
      if (initialStudentCount >= studentLimit) {
        return json(
          {
            allowed: false,
            reason: "student_limit",
            used: initialStudentCount,
            limit: studentLimit,
            remaining: 0,
          },
          429,
        );
      }
      const initialGlobalCount = this.getGlobalCount();
      if (initialGlobalCount >= globalLimit) {
        return json(
          {
            allowed: false,
            reason: "class_limit",
            used: initialStudentCount,
            limit: studentLimit,
            remaining: Math.max(0, studentLimit - initialStudentCount),
          },
          429,
        );
      }

      const startWait = Date.now();
      let slotToken = "";
      if (
        this._activeTokens.size < MAX_CONCURRENT_SLOTS &&
        this._waitQueue.length === 0
      ) {
        slotToken = crypto.randomUUID();
        this._activeTokens.set(slotToken, Date.now());
      } else {
        if (this._waitQueue.length >= MAX_QUEUE_LENGTH) {
          return json(
            {
              allowed: false,
              reason: "queue_full",
              retryAfterSec: 4,
              used: initialStudentCount,
              limit: studentLimit,
              remaining: Math.max(0, studentLimit - initialStudentCount),
            },
            429,
          );
        }
        const waitedToken = await new Promise<string | null>((resolve) => {
          let settled = false;
          const waiter = (tok: string): void => {
            if (settled) {
              return;
            }
            settled = true;
            clearTimeout(timer);
            resolve(tok);
          };
          const timer = setTimeout(() => {
            if (settled) {
              return;
            }
            settled = true;
            const idx = this._waitQueue.indexOf(waiter);
            if (idx >= 0) {
              this._waitQueue.splice(idx, 1);
            }
            resolve(null);
          }, QUEUE_WAIT_TIMEOUT_MS);
          this._waitQueue.push(waiter);
        });
        if (!waitedToken) {
          return json(
            { allowed: false, reason: "queue_timeout", retryAfterSec: 4 },
            503,
          );
        }
        slotToken = waitedToken;
      }

      const queuedMs = Date.now() - startWait;
      const recheckedStudentCount = this.getStudentCount(studentId);
      const recheckedGlobalCount = this.getGlobalCount();
      const pending = Array.from(this._owners.values()).filter(
        (owner) => owner === studentId,
      ).length;
      if (recheckedStudentCount + pending >= studentLimit) {
        this._activeTokens.delete(slotToken);
        this.drainQueue();
        return json(
          {
            allowed: false,
            reason: "student_limit",
            used: recheckedStudentCount,
            limit: studentLimit,
            remaining: 0,
          },
          429,
        );
      }
      if (recheckedGlobalCount + this._owners.size >= globalLimit) {
        this._activeTokens.delete(slotToken);
        this.drainQueue();
        return json(
          {
            allowed: false,
            reason: "class_limit",
            used: recheckedStudentCount,
            limit: studentLimit,
            remaining: Math.max(0, studentLimit - recheckedStudentCount),
          },
          429,
        );
      }

      this._ctx.storage.sql.exec(
        "INSERT INTO pending_answers(token,student,acquired) VALUES(?,?,?)",
        slotToken,
        studentId,
        Date.now(),
      );
      this._owners.set(slotToken, studentId);
      return json({
        allowed: true,
        slotToken,
        queuedMs,
        used: recheckedStudentCount,
        limit: studentLimit,
        remaining: Math.max(0, studentLimit - recheckedStudentCount),
      });
    }

    if (request.method === "POST" && url.pathname === "/release") {
      const body = (await request.json()) as {
        slotToken?: string;
        studentId?: string;
        studentLimit?: number;
        charged?: boolean;
        outputTokens?: number;
      };
      const studentId = (body.studentId ?? "anon").slice(0, 36);
      const studentLimit = Math.max(
        1,
        Math.min(
          500,
          Math.floor(body.studentLimit ?? DEFAULT_DAILY_STUDENT_LIMIT),
        ),
      );
      const token = body.slotToken ?? "";
      const valid = this._owners.get(token) === studentId;
      if (valid) {
        this._owners.delete(token);
        this._ctx.storage.sql.exec(
          "DELETE FROM pending_answers WHERE token=?",
          token,
        );
        this._activeTokens.delete(token);
      }
      if (valid && body.charged === true) {
        if (
          typeof body.outputTokens === "number" &&
          Number.isSafeInteger(body.outputTokens) &&
          body.outputTokens >= 0
        ) {
          this._ctx.storage.sql.exec(
            "INSERT INTO reply_usage VALUES (?, ?, 1) ON CONFLICT(student) DO UPDATE SET outputTokens=outputTokens+excluded.outputTokens, measuredReplies=measuredReplies+1",
            studentId,
            body.outputTokens,
          );
        }
        this._ctx.storage.sql.exec(
          "INSERT INTO student_usage (student_id, count) VALUES (?, 1) ON CONFLICT(student_id) DO UPDATE SET count = count + 1",
          studentId,
        );
        this._ctx.storage.sql.exec(
          "INSERT INTO global_usage (key, count) VALUES ('all', 1) ON CONFLICT(key) DO UPDATE SET count = count + 1",
        );
      }
      const used = this.getStudentCount(studentId);
      this.drainQueue();
      return json({
        ...this.reported(studentId),
        used,
        limit: studentLimit,
        remaining: Math.max(0, studentLimit - used),
      });
    }

    if (request.method === "GET" && url.pathname === "/pins/status") {
      const now = Date.now();
      const rows = this._ctx.storage.sql
        .exec<{ cnt: number }>(
          "SELECT COUNT(*) AS cnt FROM access_pins WHERE expires_at >= ?",
          now,
        )
        .toArray();
      return json({
        enforced: this.isPinEnforced(),
        activeCount: Number(rows[0]?.cnt ?? 0),
      });
    }

    if (request.method === "POST" && url.pathname === "/pins/create") {
      const body = (await request.json()) as {
        pins?: Array<{
          pinHash: string;
          label: string;
          expiresAt: number;
          singleDevice: boolean;
        }>;
      };
      const items = Array.isArray(body.pins) ? body.pins : [];
      for (const item of items) {
        this._ctx.storage.sql.exec(
          "INSERT OR REPLACE INTO access_pins (pin_hash, label, expires_at, single_device, bound_student) VALUES (?, ?, ?, ?, NULL)",
          item.pinHash,
          item.label,
          Math.floor(item.expiresAt),
          item.singleDevice ? 1 : 0,
        );
      }
      this._ctx.storage.sql.exec(
        "INSERT INTO pin_policy (key, enforced) VALUES ('auth', 1) ON CONFLICT(key) DO UPDATE SET enforced = 1",
      );
      return json({ ok: true, count: items.length });
    }

    if (request.method === "GET" && url.pathname === "/pins/list") {
      const now = Date.now();
      this._ctx.storage.sql.exec(
        "DELETE FROM access_pins WHERE expires_at < ?",
        now - 7 * 86_400_000,
      );
      const rows = this._ctx.storage.sql
        .exec<AccessPinEntity>(
          "SELECT pin_hash, label, expires_at, single_device, bound_student FROM access_pins ORDER BY expires_at DESC",
        )
        .toArray();
      return json({
        enforced: this.isPinEnforced(),
        pins: rows.map((row) => ({
          pinHashPrefix: row.pin_hash.slice(0, 10),
          label: row.label,
          expiresAt: row.expires_at,
          expiresAtIso: new Date(row.expires_at).toISOString(),
          expired: now > row.expires_at,
          singleDevice: row.single_device === 1,
          bound: row.bound_student !== null,
        })),
      });
    }

    if (request.method === "POST" && url.pathname === "/pins/revoke") {
      const body = (await request.json()) as {
        pinHash?: string | null;
        revokeAll?: boolean;
        openAccess?: boolean;
      };
      if (body.revokeAll === true) {
        this._ctx.storage.sql.exec("DELETE FROM access_pins");
      } else if (body.pinHash) {
        this._ctx.storage.sql.exec(
          "DELETE FROM access_pins WHERE pin_hash = ?",
          body.pinHash,
        );
      }
      if (body.openAccess === true) {
        this._ctx.storage.sql.exec(
          "INSERT INTO pin_policy (key, enforced) VALUES ('auth', 0) ON CONFLICT(key) DO UPDATE SET enforced = 0",
        );
      }
      return json({ ok: true, enforced: this.isPinEnforced() });
    }

    if (request.method === "POST" && url.pathname === "/pins/verify") {
      const body = (await request.json()) as {
        pinHash?: string;
        studentId?: string;
        hasStaticPin?: boolean;
      };
      const enforced = this.isPinEnforced();
      if (!enforced && !body.hasStaticPin) {
        return json({ ok: true, enforced: false });
      }
      const pinHash = (body.pinHash ?? "").trim();
      if (pinHash.length === 0) {
        return json({ ok: false, reason: "missing", enforced: true }, 401);
      }
      const rows = this._ctx.storage.sql
        .exec<AccessPinEntity>(
          "SELECT pin_hash, label, expires_at, single_device, bound_student FROM access_pins WHERE pin_hash = ?",
          pinHash,
        )
        .toArray();
      const row = rows[0];
      if (!row) {
        return json({ ok: false, reason: "invalid", enforced: true }, 401);
      }
      if (Date.now() >= row.expires_at) {
        return json(
          {
            ok: false,
            reason: "expired",
            expiresAt: row.expires_at,
            enforced: true,
          },
          401,
        );
      }
      const studentId = (body.studentId ?? "anon").slice(0, 36);
      if (row.single_device === 1) {
        if (!row.bound_student) {
          this._ctx.storage.sql.exec(
            "UPDATE access_pins SET bound_student = ? WHERE pin_hash = ? AND bound_student IS NULL",
            studentId,
            pinHash,
          );
          const check = this._ctx.storage.sql
            .exec<{ bound_student: string | null }>(
              "SELECT bound_student FROM access_pins WHERE pin_hash = ?",
              pinHash,
            )
            .toArray();
          if (check[0]?.bound_student !== studentId) {
            return json(
              { ok: false, reason: "already_claimed", enforced: true },
              401,
            );
          }
        } else if (row.bound_student !== studentId) {
          return json(
            { ok: false, reason: "already_claimed", enforced: true },
            401,
          );
        }
      }
      return json({
        ok: true,
        enforced: true,
        expiresAt: row.expires_at,
        label: row.label,
        singleDevice: row.single_device === 1,
      });
    }

    if (request.method === "GET" && url.pathname === "/roster/status") {
      return json(this.getRosterStatus());
    }

    if (request.method === "POST" && url.pathname === "/roster/sync") {
      const body = (await request.json()) as {
        cohort?: string;
        mode?: "upsert" | "replace_cohort";
        entries?: Array<{ idHash: string; studentKey: string; cohort: string }>;
      };
      const cohort = (body.cohort ?? "default").trim().slice(0, 64);
      const mode = body.mode === "replace_cohort" ? "replace_cohort" : "upsert";
      const entries = Array.isArray(body.entries) ? body.entries : [];
      const now = Date.now();
      if (mode === "replace_cohort") {
        this._ctx.storage.sql.exec(
          "UPDATE enrolled_students SET active = 0, updated_at = ? WHERE cohort = ?",
          now,
          cohort,
        );
      }
      for (const entry of entries) {
        this._ctx.storage.sql.exec(
          `INSERT INTO enrolled_students (id_hash, student_key, cohort, active, updated_at)
           VALUES (?, ?, ?, 1, ?)
           ON CONFLICT(id_hash) DO UPDATE SET
             student_key = excluded.student_key,
             cohort = excluded.cohort,
             active = 1,
             updated_at = excluded.updated_at`,
          entry.idHash,
          entry.studentKey,
          entry.cohort || cohort,
          now,
        );
      }
      this._ctx.storage.sql.exec(
        "INSERT INTO roster_policy (key, enforced) VALUES ('auth', 1) ON CONFLICT(key) DO UPDATE SET enforced = 1",
      );
      const status = this.getRosterStatus();
      return json({
        ok: true,
        syncedCount: entries.length,
        totalActive: status.activeCount,
      });
    }

    if (request.method === "POST" && url.pathname === "/roster/verify") {
      const body = (await request.json()) as {
        idHash?: string;
        rateLimitKey?: string;
      };
      const rateLimitKey = (body.rateLimitKey || "anon").slice(0, 64);
      const now = Date.now();
      const recentFailures = this.pruneAuthFailures(rateLimitKey, now);
      if (recentFailures.length >= AUTH_FAIL_MAX) {
        return json(
          { ok: false, reason: "rate_limited", retryAfterSec: 60 },
          429,
        );
      }
      const idHash = (body.idHash ?? "").trim();
      const rows =
        idHash.length > 0
          ? this._ctx.storage.sql
              .exec<Pick<EnrolledStudentEntity, "student_key" | "cohort">>(
                "SELECT student_key, cohort FROM enrolled_students WHERE id_hash = ? AND active = 1",
                idHash,
              )
              .toArray()
          : [];
      const row = rows[0];
      if (!row) {
        recentFailures.push(now);
        this._authFailures.set(rateLimitKey, recentFailures);
        return json({ ok: false, reason: "not_found" }, 401);
      }
      return json({
        ok: true,
        studentKey: row.student_key,
        cohort: row.cohort,
      });
    }

    if (request.method === "GET" && url.pathname === "/roster/active") {
      const studentKey = (url.searchParams.get("studentKey") ?? "")
        .trim()
        .slice(0, 64);
      if (studentKey.length === 0) {
        return json({ active: false });
      }
      const rows = this._ctx.storage.sql
        .exec<{ cohort: string }>(
          "SELECT cohort FROM enrolled_students WHERE student_key = ? AND active = 1",
          studentKey,
        )
        .toArray();
      const row = rows[0];
      if (!row) {
        return json({ active: false });
      }
      return json({ active: true, cohort: row.cohort });
    }

    if (request.method === "POST" && url.pathname === "/roster/revoke") {
      const body = (await request.json()) as {
        idHash?: string | null;
        cohort?: string | null;
        revokeAll?: boolean;
        openAccess?: boolean;
      };
      const now = Date.now();
      if (body.revokeAll === true) {
        this._ctx.storage.sql.exec(
          "UPDATE enrolled_students SET active = 0, updated_at = ?",
          now,
        );
      } else if (body.cohort) {
        this._ctx.storage.sql.exec(
          "UPDATE enrolled_students SET active = 0, updated_at = ? WHERE cohort = ?",
          now,
          body.cohort.trim().slice(0, 64),
        );
      } else if (body.idHash) {
        this._ctx.storage.sql.exec(
          "UPDATE enrolled_students SET active = 0, updated_at = ? WHERE id_hash = ?",
          now,
          body.idHash.trim(),
        );
      }
      if (body.openAccess === true) {
        this._ctx.storage.sql.exec(
          "INSERT INTO roster_policy (key, enforced) VALUES ('auth', 0) ON CONFLICT(key) DO UPDATE SET enforced = 0",
        );
      }
      return json(this.getRosterStatus());
    }

    return json({ error: "Not found" }, 404);
  }
}

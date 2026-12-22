import type {
  IRosterStore,
  RosterActiveResult,
  RosterEntryInput,
  RosterVerifyResult,
} from "#business-logic-abstractions/persistence/roster-store.interface";
import type { RosterStatusResponseDto } from "#dto/roster/roster-response.dto";
import type { DurableObjectStubLike } from "#settings/tutor.settings";

export class DoRosterStoreAdapter implements IRosterStore {
  private readonly _authStub: DurableObjectStubLike | null;

  public constructor(authStub: DurableObjectStubLike | null) {
    this._authStub = authStub;
  }

  public async getStatusAsync(): Promise<RosterStatusResponseDto> {
    if (!this._authStub) {
      return { enforced: false, activeCount: 0, cohorts: [] };
    }
    try {
      const res = await this._authStub.fetch(
        "https://gate.internal/roster/status",
      );
      if (!res.ok) {
        return { enforced: false, activeCount: 0, cohorts: [] };
      }
      return (await res.json()) as RosterStatusResponseDto;
    } catch {
      return { enforced: false, activeCount: 0, cohorts: [] };
    }
  }

  public async syncEntriesAsync(
    cohort: string,
    entries: RosterEntryInput[],
    mode: "upsert" | "replace_cohort",
  ): Promise<{ syncedCount: number; totalActive: number }> {
    if (!this._authStub) {
      throw new Error("authStub not configured");
    }
    const res = await this._authStub.fetch(
      "https://gate.internal/roster/sync",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cohort, mode, entries }),
      },
    );
    const data = (await res.json()) as {
      syncedCount?: number;
      totalActive?: number;
    };
    return {
      syncedCount: Number(data.syncedCount ?? entries.length),
      totalActive: Number(data.totalActive ?? 0),
    };
  }

  public async verifyHashAsync(
    idHash: string,
    rateLimitKey: string,
  ): Promise<RosterVerifyResult> {
    if (!this._authStub) {
      return { ok: false, reason: "not_found", retryAfterSec: null };
    }
    const res = await this._authStub.fetch(
      "https://gate.internal/roster/verify",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idHash, rateLimitKey }),
      },
    );
    const data = (await res.json()) as {
      ok?: boolean;
      studentKey?: string;
      cohort?: string;
      reason?: "not_found" | "rate_limited";
      retryAfterSec?: number;
    };
    if (res.ok && data.ok && data.studentKey) {
      return {
        ok: true,
        studentKey: data.studentKey,
        cohort: data.cohort ?? "default",
      };
    }
    if (data.reason === "rate_limited" || res.status === 429) {
      return {
        ok: false,
        reason: "rate_limited",
        retryAfterSec: data.retryAfterSec ?? 60,
      };
    }
    return { ok: false, reason: "not_found", retryAfterSec: null };
  }

  public async isStudentKeyActiveAsync(
    studentKey: string,
  ): Promise<RosterActiveResult> {
    if (!this._authStub) {
      return { active: false, cohort: null };
    }
    try {
      const res = await this._authStub.fetch(
        `https://gate.internal/roster/active?studentKey=${encodeURIComponent(studentKey)}`,
      );
      if (!res.ok) {
        return { active: false, cohort: null };
      }
      const data = (await res.json()) as { active?: boolean; cohort?: string };
      return {
        active: Boolean(data.active),
        cohort: data.cohort ?? null,
      };
    } catch {
      return { active: false, cohort: null };
    }
  }

  public async revokeAsync(options: {
    idHash: string | null;
    cohort: string | null;
    revokeAll: boolean;
    openAccess: boolean;
  }): Promise<RosterStatusResponseDto> {
    if (!this._authStub) {
      return { enforced: false, activeCount: 0, cohorts: [] };
    }
    const res = await this._authStub.fetch(
      "https://gate.internal/roster/revoke",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(options),
      },
    );
    return (await res.json()) as RosterStatusResponseDto;
  }
}

import type {
  AcquireSlotResult,
  IQuotaGate,
} from "#business-logic-abstractions/persistence/quota-gate.interface";
import type { QuotaSnapshotDto } from "#dto/tutor/tutor-ask-response.dto";
import type { DurableObjectStubLike } from "#settings/tutor.settings";

export class DoQuotaGateAdapter implements IQuotaGate {
  private readonly _gateStub: DurableObjectStubLike | null;

  public constructor(gateStub: DurableObjectStubLike | null) {
    this._gateStub = gateStub;
  }

  public async getQuotaAsync(
    studentKey: string,
    studentLimit: number,
  ): Promise<QuotaSnapshotDto> {
    if (!this._gateStub) {
      return {
        used: 0,
        limit: studentLimit,
        remaining: studentLimit,
        activeSlots: 0,
        queued: 0,
      };
    }
    const res = await this._gateStub.fetch(
      `https://gate.internal/quota?studentId=${encodeURIComponent(studentKey)}&limit=${studentLimit}`,
    );
    const data = (await res.json()) as {
      outputTokens?: number;
      measuredReplies?: number;
      used?: number;
      limit?: number;
      remaining?: number;
      activeSlots?: number;
      queued?: number;
    };
    return {
      outputTokens: data.outputTokens,
      measuredReplies: data.measuredReplies,
      used: Number(data.used ?? 0),
      limit: Number(data.limit ?? studentLimit),
      remaining: Number(data.remaining ?? studentLimit),
      activeSlots:
        typeof data.activeSlots === "number" ? data.activeSlots : null,
      queued: typeof data.queued === "number" ? data.queued : null,
    };
  }

  public async acquireAsync(
    studentKey: string,
    studentLimit: number,
    globalLimit: number,
  ): Promise<AcquireSlotResult> {
    if (!this._gateStub) {
      return {
        allowed: true,
        reason: null,
        slotToken: null,
        queuedMs: 0,
        retryAfterSec: null,
        quota: null,
      };
    }
    const res = await this._gateStub.fetch("https://gate.internal/acquire", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId: studentKey,
        studentLimit,
        globalLimit,
      }),
    });
    const data = (await res.json()) as {
      allowed?: boolean;
      reason?: AcquireSlotResult["reason"];
      slotToken?: string;
      queuedMs?: number;
      retryAfterSec?: number;
      used?: number;
      limit?: number;
      remaining?: number;
    };
    const quota: QuotaSnapshotDto | null =
      typeof data.used === "number" &&
      typeof data.limit === "number" &&
      typeof data.remaining === "number"
        ? {
            used: data.used,
            limit: data.limit,
            remaining: data.remaining,
            activeSlots: null,
            queued: null,
          }
        : null;

    if (!res.ok || !data.allowed) {
      return {
        allowed: false,
        reason: data.reason ?? "queue_full",
        slotToken: null,
        queuedMs: 0,
        retryAfterSec: data.retryAfterSec ?? 4,
        quota,
      };
    }
    return {
      allowed: true,
      reason: null,
      slotToken: data.slotToken ?? null,
      queuedMs: data.queuedMs ?? 0,
      retryAfterSec: null,
      quota,
    };
  }

  public async releaseAsync(
    slotToken: string,
    studentKey: string,
    studentLimit: number,
    charged: boolean,
    outputTokens?: number,
  ): Promise<QuotaSnapshotDto | null> {
    if (!this._gateStub || slotToken.length === 0) {
      return null;
    }
    try {
      const res = await this._gateStub.fetch("https://gate.internal/release", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slotToken,
          studentId: studentKey,
          studentLimit,
          charged,
          outputTokens,
        }),
      });
      if (!res.ok) {
        return null;
      }
      const data = (await res.json()) as {
        outputTokens?: number;
        measuredReplies?: number;
        used?: number;
        limit?: number;
        remaining?: number;
      };
      return {
        outputTokens: data.outputTokens,
        measuredReplies: data.measuredReplies,
        used: Number(data.used ?? 0),
        limit: Number(data.limit ?? studentLimit),
        remaining: Number(data.remaining ?? studentLimit),
        activeSlots: null,
        queued: null,
      };
    } catch {
      return null;
    }
  }
}

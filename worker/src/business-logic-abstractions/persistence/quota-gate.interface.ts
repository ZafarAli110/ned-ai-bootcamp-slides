import type { QuotaSnapshotDto } from "#dto/tutor/tutor-ask-response.dto";

export interface AcquireSlotResult {
  allowed: boolean;
  reason:
    "student_limit" | "class_limit" | "queue_full" | "queue_timeout" | null;
  slotToken: string | null;
  queuedMs: number;
  retryAfterSec: number | null;
  quota: QuotaSnapshotDto | null;
}

export interface IQuotaGate {
  getQuotaAsync(
    studentKey: string,
    studentLimit: number,
  ): Promise<QuotaSnapshotDto>;
  acquireAsync(
    studentKey: string,
    studentLimit: number,
    globalLimit: number,
  ): Promise<AcquireSlotResult>;
  releaseAsync(
    slotToken: string,
    studentKey: string,
    studentLimit: number,
    charged: boolean,
    outputTokens?: number,
  ): Promise<QuotaSnapshotDto | null>;
}

export const QUOTA_GATE = Symbol("IQuotaGate");

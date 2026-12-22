import type { RosterStatusResponseDto } from "#dto/roster/roster-response.dto";

export interface RosterEntryInput {
  idHash: string;
  studentKey: string;
  cohort: string;
}

export type RosterVerifyResult =
  | { ok: true; studentKey: string; cohort: string }
  | {
      ok: false;
      reason: "not_found" | "rate_limited";
      retryAfterSec: number | null;
    };

export interface RosterActiveResult {
  active: boolean;
  cohort: string | null;
}

export interface IRosterStore {
  getStatusAsync(): Promise<RosterStatusResponseDto>;
  syncEntriesAsync(
    cohort: string,
    entries: RosterEntryInput[],
    mode: "upsert" | "replace_cohort",
  ): Promise<{ syncedCount: number; totalActive: number }>;
  verifyHashAsync(
    idHash: string,
    rateLimitKey: string,
  ): Promise<RosterVerifyResult>;
  isStudentKeyActiveAsync(studentKey: string): Promise<RosterActiveResult>;
  revokeAsync(options: {
    idHash: string | null;
    cohort: string | null;
    revokeAll: boolean;
    openAccess: boolean;
  }): Promise<RosterStatusResponseDto>;
}

export const ROSTER_STORE = Symbol("IRosterStore");

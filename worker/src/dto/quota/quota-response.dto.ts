export interface QuotaResponseDto {
  authRequired: boolean;
  rosterRequired: boolean;
  pinRequired: boolean;
  authMethod: "student_token" | "pin" | "open";
  cohort: string | null;
  pinExpiresAt: string | null;
  outputTokens?: number;
  measuredReplies?: number;
  used: number;
  limit: number;
  remaining: number;
  activeSlots: number | null;
  queued: number | null;
}

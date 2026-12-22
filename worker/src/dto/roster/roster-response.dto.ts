export interface RosterCohortCountDto {
  cohort: string;
  count: number;
}

export interface RosterStatusResponseDto {
  enforced: boolean;
  activeCount: number;
  cohorts: RosterCohortCountDto[];
}

export interface RosterSyncResponseDto {
  ok: true;
  cohort: string;
  mode: "upsert" | "replace_cohort";
  syncedCount: number;
  totalActive: number;
}

export interface RosterRevokeResponseDto {
  ok: true;
  enforced: boolean;
  activeCount: number;
  cohorts: RosterCohortCountDto[];
}

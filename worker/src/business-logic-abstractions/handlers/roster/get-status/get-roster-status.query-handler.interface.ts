import type { RosterStatusResponseDto } from "#dto/roster/roster-response.dto";

export interface IGetRosterStatusQueryHandler {
  executeAsync(adminToken: string): Promise<RosterStatusResponseDto>;
}

export const GET_ROSTER_STATUS_QUERY_HANDLER = Symbol(
  "IGetRosterStatusQueryHandler",
);

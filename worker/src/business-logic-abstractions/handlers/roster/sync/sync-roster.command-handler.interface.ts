import type { RosterSyncResponseDto } from "#dto/roster/roster-response.dto";
import type { RosterSyncRequestDto } from "#dto/roster/roster-sync-request.dto";

export interface ISyncRosterCommandHandler {
  executeAsync(
    adminToken: string,
    request: RosterSyncRequestDto,
  ): Promise<RosterSyncResponseDto>;
}

export const SYNC_ROSTER_COMMAND_HANDLER = Symbol("ISyncRosterCommandHandler");

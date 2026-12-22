import type { RosterRevokeResponseDto } from "#dto/roster/roster-response.dto";
import type { RosterRevokeRequestDto } from "#dto/roster/roster-revoke-request.dto";

export interface IRevokeRosterCommandHandler {
  executeAsync(
    adminToken: string,
    request: RosterRevokeRequestDto,
  ): Promise<RosterRevokeResponseDto>;
}

export const REVOKE_ROSTER_COMMAND_HANDLER = Symbol(
  "IRevokeRosterCommandHandler",
);

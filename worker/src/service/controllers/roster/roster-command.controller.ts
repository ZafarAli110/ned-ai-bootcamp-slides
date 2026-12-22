import type { IRevokeRosterCommandHandler } from "#business-logic-abstractions/handlers/roster/revoke/revoke-roster.command-handler.interface";
import type { ISyncRosterCommandHandler } from "#business-logic-abstractions/handlers/roster/sync/sync-roster.command-handler.interface";
import type {
  RosterRevokeResponseDto,
  RosterSyncResponseDto,
} from "#dto/roster/roster-response.dto";
import { RosterRevokeRequestSchema } from "#dto/roster/roster-revoke-request.dto";
import { RosterSyncRequestSchema } from "#dto/roster/roster-sync-request.dto";
import {
  MAX_ROSTER_BODY_BYTES,
  parseValidatedBodyAsync,
} from "#service/validation/valibot-body.parser";

export class RosterCommandController {
  private readonly _syncRosterCommandHandler: ISyncRosterCommandHandler;
  private readonly _revokeRosterCommandHandler: IRevokeRosterCommandHandler;

  public constructor(
    syncRosterCommandHandler: ISyncRosterCommandHandler,
    revokeRosterCommandHandler: IRevokeRosterCommandHandler,
  ) {
    this._syncRosterCommandHandler = syncRosterCommandHandler;
    this._revokeRosterCommandHandler = revokeRosterCommandHandler;
  }

  public async syncAsync(
    request: Request,
    adminToken: string,
  ): Promise<RosterSyncResponseDto> {
    const dto = await parseValidatedBodyAsync(
      request,
      RosterSyncRequestSchema,
      {
        maxBytes: MAX_ROSTER_BODY_BYTES,
      },
    );
    return this._syncRosterCommandHandler.executeAsync(adminToken, dto);
  }

  public async revokeAsync(
    request: Request,
    adminToken: string,
  ): Promise<RosterRevokeResponseDto> {
    const dto = await parseValidatedBodyAsync(
      request,
      RosterRevokeRequestSchema,
      {
        allowEmpty: true,
        maxBytes: MAX_ROSTER_BODY_BYTES,
      },
    );
    return this._revokeRosterCommandHandler.executeAsync(adminToken, dto);
  }
}

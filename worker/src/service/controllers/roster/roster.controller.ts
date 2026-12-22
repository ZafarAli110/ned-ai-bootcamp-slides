import type { IGetRosterStatusQueryHandler } from "#business-logic-abstractions/handlers/roster/get-status/get-roster-status.query-handler.interface";
import type { RosterStatusResponseDto } from "#dto/roster/roster-response.dto";

export class RosterController {
  private readonly _getRosterStatusQueryHandler: IGetRosterStatusQueryHandler;

  public constructor(
    getRosterStatusQueryHandler: IGetRosterStatusQueryHandler,
  ) {
    this._getRosterStatusQueryHandler = getRosterStatusQueryHandler;
  }

  public getStatusAsync(adminToken: string): Promise<RosterStatusResponseDto> {
    return this._getRosterStatusQueryHandler.executeAsync(adminToken);
  }
}

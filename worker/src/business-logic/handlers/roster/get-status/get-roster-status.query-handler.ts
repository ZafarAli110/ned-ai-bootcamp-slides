import type { IGetRosterStatusQueryHandler } from "#business-logic-abstractions/handlers/roster/get-status/get-roster-status.query-handler.interface";
import type { IRosterStore } from "#business-logic-abstractions/persistence/roster-store.interface";
import type { ICryptoService } from "#business-logic-abstractions/security/crypto-service.interface";
import type { RosterStatusResponseDto } from "#dto/roster/roster-response.dto";
import { assertAdminAccessAsync } from "#business-logic/security/admin-authorization";

export class GetRosterStatusQueryHandler implements IGetRosterStatusQueryHandler {
  private readonly _rosterStore: IRosterStore;
  private readonly _crypto: ICryptoService;
  private readonly _adminToken: string | null;
  private readonly _durableObjectBound: boolean;

  public constructor(
    rosterStore: IRosterStore,
    crypto: ICryptoService,
    adminToken: string | null,
    durableObjectBound: boolean,
  ) {
    this._rosterStore = rosterStore;
    this._crypto = crypto;
    this._adminToken = adminToken;
    this._durableObjectBound = durableObjectBound;
  }

  public async executeAsync(
    adminToken: string,
  ): Promise<RosterStatusResponseDto> {
    await assertAdminAccessAsync({
      providedToken: adminToken,
      configuredAdminToken: this._adminToken,
      durableObjectBound: this._durableObjectBound,
      crypto: this._crypto,
    });
    return this._rosterStore.getStatusAsync();
  }
}

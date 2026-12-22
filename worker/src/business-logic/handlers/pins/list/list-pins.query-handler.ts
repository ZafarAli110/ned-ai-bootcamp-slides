import type { IListPinsQueryHandler } from "#business-logic-abstractions/handlers/pins/list/list-pins.query-handler.interface";
import type { IPinStore } from "#business-logic-abstractions/persistence/pin-store.interface";
import type { ICryptoService } from "#business-logic-abstractions/security/crypto-service.interface";
import type { PinListResponseDto } from "#dto/pins/pin-response.dto";
import { assertAdminAccessAsync } from "#business-logic/security/admin-authorization";

export class ListPinsQueryHandler implements IListPinsQueryHandler {
  private readonly _pinStore: IPinStore;
  private readonly _crypto: ICryptoService;
  private readonly _adminToken: string | null;
  private readonly _durableObjectBound: boolean;

  public constructor(
    pinStore: IPinStore,
    crypto: ICryptoService,
    adminToken: string | null,
    durableObjectBound: boolean,
  ) {
    this._pinStore = pinStore;
    this._crypto = crypto;
    this._adminToken = adminToken;
    this._durableObjectBound = durableObjectBound;
  }

  public async executeAsync(adminToken: string): Promise<PinListResponseDto> {
    await assertAdminAccessAsync({
      providedToken: adminToken,
      configuredAdminToken: this._adminToken,
      durableObjectBound: this._durableObjectBound,
      crypto: this._crypto,
    });
    return this._pinStore.listPinsAsync();
  }
}

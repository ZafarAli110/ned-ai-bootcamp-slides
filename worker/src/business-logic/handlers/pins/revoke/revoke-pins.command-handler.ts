import type { IRevokePinsCommandHandler } from "#business-logic-abstractions/handlers/pins/revoke/revoke-pins.command-handler.interface";
import type { IPinStore } from "#business-logic-abstractions/persistence/pin-store.interface";
import type { ICryptoService } from "#business-logic-abstractions/security/crypto-service.interface";
import type { PinRevokeResponseDto } from "#dto/pins/pin-response.dto";
import type { PinRevokeRequestDto } from "#dto/pins/pin-revoke-request.dto";
import { assertAdminAccessAsync } from "#business-logic/security/admin-authorization";

export class RevokePinsCommandHandler implements IRevokePinsCommandHandler {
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

  public async executeAsync(
    adminToken: string,
    request: PinRevokeRequestDto,
  ): Promise<PinRevokeResponseDto> {
    await assertAdminAccessAsync({
      providedToken: adminToken,
      configuredAdminToken: this._adminToken,
      durableObjectBound: this._durableObjectBound,
      crypto: this._crypto,
    });
    const pinHash =
      request.pin !== null && request.pin.length > 0
        ? await this._crypto.sha256HexAsync(request.pin)
        : null;
    const res = await this._pinStore.revokePinsAsync({
      pinHash,
      revokeAll: request.revokeAll,
      openAccess: request.openAccess,
    });
    return { ok: true, enforced: res.enforced };
  }
}

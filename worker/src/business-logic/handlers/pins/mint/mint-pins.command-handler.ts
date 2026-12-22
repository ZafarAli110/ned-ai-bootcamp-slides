import type { IMintPinsCommandHandler } from "#business-logic-abstractions/handlers/pins/mint/mint-pins.command-handler.interface";
import type {
  AccessPinRecord,
  IPinStore,
} from "#business-logic-abstractions/persistence/pin-store.interface";
import type { ICryptoService } from "#business-logic-abstractions/security/crypto-service.interface";
import type { IClock } from "#business-logic-abstractions/time/clock.interface";
import type { PinMintRequestDto } from "#dto/pins/pin-mint-request.dto";
import type { PinMintResponseDto } from "#dto/pins/pin-response.dto";
import { assertAdminAccessAsync } from "#business-logic/security/admin-authorization";

function clampInt(
  raw: number,
  fallback: number,
  min: number,
  max: number,
): number {
  if (!Number.isFinite(raw)) {
    return fallback;
  }
  return Math.max(min, Math.min(max, Math.floor(raw)));
}

export class MintPinsCommandHandler implements IMintPinsCommandHandler {
  private readonly _pinStore: IPinStore;
  private readonly _crypto: ICryptoService;
  private readonly _clock: IClock;
  private readonly _adminToken: string | null;
  private readonly _durableObjectBound: boolean;

  public constructor(
    pinStore: IPinStore,
    crypto: ICryptoService,
    clock: IClock,
    adminToken: string | null,
    durableObjectBound: boolean,
  ) {
    this._pinStore = pinStore;
    this._crypto = crypto;
    this._clock = clock;
    this._adminToken = adminToken;
    this._durableObjectBound = durableObjectBound;
  }

  public async executeAsync(
    adminToken: string,
    request: PinMintRequestDto,
  ): Promise<PinMintResponseDto> {
    await assertAdminAccessAsync({
      providedToken: adminToken,
      configuredAdminToken: this._adminToken,
      durableObjectBound: this._durableObjectBound,
      crypto: this._crypto,
    });

    const ttlHours = clampInt(request.ttlHours, 24, 1, 168);
    const oneTime = request.oneTime;
    const customPin =
      request.pin !== null && request.pin.length > 0 ? request.pin : null;
    const count = customPin !== null ? 1 : clampInt(request.count, 1, 1, 60);
    const label =
      request.label !== null && request.label.length > 0
        ? request.label
        : oneTime
          ? `One-time ${ttlHours}h`
          : `Class ${ttlHours}h`;
    const expiresAt = this._clock.nowMs() + ttlHours * 3_600_000;
    const prefix = oneTime ? "ned-1x" : `ned-${ttlHours}h`;

    const plainPins: string[] = [];
    const records: AccessPinRecord[] = [];
    for (let i = 0; i < count; i += 1) {
      const code = customPin ?? this._crypto.generatePinCode(prefix);
      plainPins.push(code);
      records.push({
        pinHash: await this._crypto.sha256HexAsync(code),
        label,
        expiresAt,
        singleDevice: oneTime,
      });
    }

    await this._pinStore.createPinsAsync(records);
    return {
      ok: true,
      pins: plainPins,
      ttlHours,
      oneTime,
      label,
      expiresAtIso: new Date(expiresAt).toISOString(),
    };
  }
}

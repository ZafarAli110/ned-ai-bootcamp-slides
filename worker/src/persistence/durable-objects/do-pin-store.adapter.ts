import type {
  AccessPinRecord,
  IPinStore,
  PinCheckResult,
} from "#business-logic-abstractions/persistence/pin-store.interface";
import type { ICryptoService } from "#business-logic-abstractions/security/crypto-service.interface";
import type { PinListResponseDto } from "#dto/pins/pin-response.dto";
import type { DurableObjectStubLike } from "#settings/tutor.settings";

export class DoPinStoreAdapter implements IPinStore {
  private readonly _authStub: DurableObjectStubLike | null;
  private readonly _crypto: ICryptoService;
  private readonly _staticClassPin: string | null;

  public constructor(
    authStub: DurableObjectStubLike | null,
    crypto: ICryptoService,
    staticClassPin: string | null,
  ) {
    this._authStub = authStub;
    this._crypto = crypto;
    this._staticClassPin = staticClassPin;
  }

  public async isEnforcedAsync(): Promise<boolean> {
    if (this._staticClassPin !== null) {
      return true;
    }
    if (!this._authStub) {
      return false;
    }
    try {
      const res = await this._authStub.fetch(
        "https://gate.internal/pins/status",
      );
      if (!res.ok) {
        return false;
      }
      const data = (await res.json()) as { enforced?: boolean };
      return Boolean(data.enforced);
    } catch {
      return false;
    }
  }

  public async verifyAsync(
    providedPin: string,
    studentKey: string,
  ): Promise<PinCheckResult> {
    const cleanPin = providedPin.trim();
    if (this._staticClassPin !== null && cleanPin.length > 0) {
      const ok = await this._crypto.verifySecretAsync(
        cleanPin,
        this._staticClassPin,
      );
      if (ok) {
        return {
          ok: true,
          pinRequired: true,
          reason: null,
          error: null,
          expiresAtIso: null,
        };
      }
    }
    if (this._authStub) {
      const pinHash =
        cleanPin.length > 0 ? await this._crypto.sha256HexAsync(cleanPin) : "";
      const res = await this._authStub.fetch(
        "https://gate.internal/pins/verify",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pinHash,
            studentId: studentKey,
            hasStaticPin: this._staticClassPin !== null,
          }),
        },
      );
      const data = (await res.json()) as {
        ok?: boolean;
        enforced?: boolean;
        reason?: PinCheckResult["reason"];
        expiresAt?: number;
      };
      if (res.ok && data.ok) {
        return {
          ok: true,
          pinRequired: Boolean(data.enforced || this._staticClassPin !== null),
          reason: null,
          error: null,
          expiresAtIso:
            typeof data.expiresAt === "number"
              ? new Date(data.expiresAt).toISOString()
              : null,
        };
      }
      const reason = data.reason ?? "invalid";
      const error =
        reason === "expired"
          ? "This Class PIN has expired. Ask your instructor for a new PIN."
          : reason === "already_claimed"
            ? "This one-time PIN is already linked to another browser."
            : "Invalid or missing class PIN.";
      return {
        ok: false,
        pinRequired: true,
        reason,
        error,
        expiresAtIso: null,
      };
    }
    if (this._staticClassPin !== null) {
      return {
        ok: false,
        pinRequired: true,
        reason: "invalid",
        error: "Invalid or missing class PIN.",
        expiresAtIso: null,
      };
    }
    return {
      ok: true,
      pinRequired: false,
      reason: null,
      error: null,
      expiresAtIso: null,
    };
  }

  public async createPinsAsync(records: AccessPinRecord[]): Promise<void> {
    if (!this._authStub) {
      throw new Error("authStub not configured");
    }
    await this._authStub.fetch("https://gate.internal/pins/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pins: records }),
    });
  }

  public async listPinsAsync(): Promise<PinListResponseDto> {
    if (!this._authStub) {
      return { enforced: false, pins: [] };
    }
    const res = await this._authStub.fetch("https://gate.internal/pins/list");
    return (await res.json()) as PinListResponseDto;
  }

  public async revokePinsAsync(options: {
    pinHash: string | null;
    revokeAll: boolean;
    openAccess: boolean;
  }): Promise<{ enforced: boolean }> {
    if (!this._authStub) {
      return { enforced: false };
    }
    const res = await this._authStub.fetch(
      "https://gate.internal/pins/revoke",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(options),
      },
    );
    return (await res.json()) as { enforced: boolean };
  }
}

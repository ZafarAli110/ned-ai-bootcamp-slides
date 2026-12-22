import {
  ConfigurationException,
  ValidationException,
} from "#business-logic-abstractions/errors/application.exception";
import type { IRevokeRosterCommandHandler } from "#business-logic-abstractions/handlers/roster/revoke/revoke-roster.command-handler.interface";
import type { IRosterStore } from "#business-logic-abstractions/persistence/roster-store.interface";
import type { ICryptoService } from "#business-logic-abstractions/security/crypto-service.interface";
import type { RosterRevokeResponseDto } from "#dto/roster/roster-response.dto";
import type { RosterRevokeRequestDto } from "#dto/roster/roster-revoke-request.dto";
import { assertAdminAccessAsync } from "#business-logic/security/admin-authorization";
import {
  isSha256Hex,
  isValidTraineeIdFormat,
  normalizeTraineeId,
} from "#business-logic/security/trainee-id.rules";

export class RevokeRosterCommandHandler implements IRevokeRosterCommandHandler {
  private readonly _rosterStore: IRosterStore;
  private readonly _crypto: ICryptoService;
  private readonly _adminToken: string | null;
  private readonly _signingSecret: string | null;
  private readonly _durableObjectBound: boolean;

  public constructor(
    rosterStore: IRosterStore,
    crypto: ICryptoService,
    adminToken: string | null,
    signingSecret: string | null,
    durableObjectBound: boolean,
  ) {
    this._rosterStore = rosterStore;
    this._crypto = crypto;
    this._adminToken = adminToken;
    this._signingSecret = signingSecret;
    this._durableObjectBound = durableObjectBound;
  }

  public async executeAsync(
    adminToken: string,
    request: RosterRevokeRequestDto,
  ): Promise<RosterRevokeResponseDto> {
    await assertAdminAccessAsync({
      providedToken: adminToken,
      configuredAdminToken: this._adminToken,
      durableObjectBound: this._durableObjectBound,
      crypto: this._crypto,
    });
    if (!this._signingSecret) {
      throw new ConfigurationException(
        "ROSTER_SECRET or ADMIN_TOKEN secret is not configured.",
      );
    }

    let storedHash: string | null = null;
    if (request.idHash !== null && request.idHash.trim().length > 0) {
      if (!isSha256Hex(request.idHash)) {
        throw new ValidationException(
          "idHash must be a 64-character SHA-256 hex string.",
        );
      }
      storedHash = await this._crypto.hmacSha256HexAsync(
        this._signingSecret,
        request.idHash.trim().toLowerCase(),
      );
    } else if (
      request.traineeId !== null &&
      request.traineeId.trim().length > 0
    ) {
      const normalized = normalizeTraineeId(request.traineeId);
      if (!isValidTraineeIdFormat(normalized)) {
        throw new ValidationException("Invalid traineeId format.");
      }
      const clientSha = await this._crypto.sha256HexAsync(normalized);
      storedHash = await this._crypto.hmacSha256HexAsync(
        this._signingSecret,
        clientSha,
      );
    }

    const status = await this._rosterStore.revokeAsync({
      idHash: storedHash,
      cohort:
        request.cohort !== null && request.cohort.trim().length > 0
          ? request.cohort.trim()
          : null,
      revokeAll: request.revokeAll,
      openAccess: request.openAccess,
    });
    return { ok: true, ...status };
  }
}

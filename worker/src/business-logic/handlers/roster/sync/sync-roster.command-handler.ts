import {
  ConfigurationException,
  ValidationException,
} from "#business-logic-abstractions/errors/application.exception";
import type { ISyncRosterCommandHandler } from "#business-logic-abstractions/handlers/roster/sync/sync-roster.command-handler.interface";
import type {
  IRosterStore,
  RosterEntryInput,
} from "#business-logic-abstractions/persistence/roster-store.interface";
import type { ICryptoService } from "#business-logic-abstractions/security/crypto-service.interface";
import type { RosterSyncResponseDto } from "#dto/roster/roster-response.dto";
import type { RosterSyncRequestDto } from "#dto/roster/roster-sync-request.dto";
import { assertAdminAccessAsync } from "#business-logic/security/admin-authorization";
import {
  isSha256Hex,
  isValidTraineeIdFormat,
  normalizeTraineeId,
} from "#business-logic/security/trainee-id.rules";

const MAX_ROSTER_BATCH = 2000;

export class SyncRosterCommandHandler implements ISyncRosterCommandHandler {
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
    request: RosterSyncRequestDto,
  ): Promise<RosterSyncResponseDto> {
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

    const clientHashes = new Set<string>();
    for (const rawHash of request.idHashes) {
      if (!isSha256Hex(rawHash)) {
        throw new ValidationException(
          "All idHashes must be 64-character SHA-256 hex strings.",
        );
      }
      clientHashes.add(rawHash.trim().toLowerCase());
    }
    for (const rawId of request.traineeIds) {
      const normalized = normalizeTraineeId(rawId);
      if (!isValidTraineeIdFormat(normalized)) {
        throw new ValidationException(
          "Invalid trainee ID format in traineeIds.",
        );
      }
      clientHashes.add(await this._crypto.sha256HexAsync(normalized));
    }

    if (clientHashes.size === 0) {
      throw new ValidationException(
        "Provide at least one idHash or traineeId.",
      );
    }
    if (clientHashes.size > MAX_ROSTER_BATCH) {
      throw new ValidationException(
        `Roster batch cannot exceed ${MAX_ROSTER_BATCH} entries.`,
      );
    }

    const entries: RosterEntryInput[] = [];
    for (const clientSha of clientHashes) {
      const storedHash = await this._crypto.hmacSha256HexAsync(
        this._signingSecret,
        clientSha,
      );
      entries.push({
        idHash: storedHash,
        studentKey: `trn_${storedHash.slice(0, 24)}`,
        cohort: request.cohort,
      });
    }

    const res = await this._rosterStore.syncEntriesAsync(
      request.cohort,
      entries,
      request.mode,
    );
    return {
      ok: true,
      cohort: request.cohort,
      mode: request.mode,
      syncedCount: res.syncedCount,
      totalActive: res.totalActive,
    };
  }
}

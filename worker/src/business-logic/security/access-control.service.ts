import type { IPinStore } from "#business-logic-abstractions/persistence/pin-store.interface";
import type { IRosterStore } from "#business-logic-abstractions/persistence/roster-store.interface";
import type {
  AccessCheckResult,
  AuthorizeInput,
  IAccessControlService,
} from "#business-logic-abstractions/security/access-control.interface";
import type { ICryptoService } from "#business-logic-abstractions/security/crypto-service.interface";

/**
 * Unified authorization gate supporting:
 * 1) Signed LMS Trainee ID session tokens bound to active hashed roster rows
 * 2) Optional guest/instructor PIN fallback (explicit match only)
 * 3) Open access when neither roster nor PIN policy is enforced
 */
export class AccessControlService implements IAccessControlService {
  private readonly _rosterStore: IRosterStore;
  private readonly _pinStore: IPinStore;
  private readonly _crypto: ICryptoService;
  private readonly _signingSecret: string | null;

  public constructor(
    rosterStore: IRosterStore,
    pinStore: IPinStore,
    crypto: ICryptoService,
    signingSecret: string | null,
  ) {
    this._rosterStore = rosterStore;
    this._pinStore = pinStore;
    this._crypto = crypto;
    this._signingSecret = signingSecret;
  }

  public async authorizeAsync(
    input: AuthorizeInput,
  ): Promise<AccessCheckResult> {
    const cleanToken = input.studentToken.trim();
    const cleanPin = input.providedPin.trim();
    let tokenFailureReason: string | null = null;
    let pinFailureReason: string | null = null;
    let pinFailureError: string | null = null;

    if (cleanToken.length > 0) {
      if (!this._signingSecret) {
        tokenFailureReason = "invalid_session";
      } else {
        const verifyRes = await this._crypto.verifySessionTokenAsync(
          this._signingSecret,
          cleanToken,
        );
        if (verifyRes.ok) {
          const activeRes = await this._rosterStore.isStudentKeyActiveAsync(
            verifyRes.payload.sub,
          );
          if (activeRes.active) {
            return {
              ok: true,
              authMethod: "student_token",
              effectiveStudentKey: verifyRes.payload.sub,
              authRequired: true,
              rosterRequired: true,
              pinRequired: false,
              cohort: activeRes.cohort ?? verifyRes.payload.cohort,
              reason: null,
              error: null,
              expiresAtIso: null,
            };
          }
          tokenFailureReason = "student_revoked";
        } else {
          tokenFailureReason =
            verifyRes.reason === "expired"
              ? "session_expired"
              : "invalid_session";
        }
      }
    }

    if (cleanPin.length > 0) {
      const pinCheck = await this._pinStore.verifyAsync(
        cleanPin,
        input.fallbackStudentKey,
      );
      // Guard: only accept PIN fallback when an actual static or DO PIN matched.
      if (pinCheck.ok && pinCheck.pinRequired) {
        return {
          ok: true,
          authMethod: "pin",
          effectiveStudentKey: input.fallbackStudentKey,
          authRequired: true,
          rosterRequired: false,
          pinRequired: true,
          cohort: null,
          reason: null,
          error: null,
          expiresAtIso: pinCheck.expiresAtIso,
        };
      }
      if (!pinCheck.ok) {
        pinFailureReason = pinCheck.reason;
        pinFailureError = pinCheck.error;
      } else {
        pinFailureReason = "invalid";
        pinFailureError = "Invalid or missing class PIN.";
      }
    }

    const [rosterStatus, pinEnforced] = await Promise.all([
      this._rosterStore.getStatusAsync(),
      this._pinStore.isEnforcedAsync(),
    ]);

    if (!rosterStatus.enforced && !pinEnforced) {
      return {
        ok: true,
        authMethod: "open",
        effectiveStudentKey: input.fallbackStudentKey,
        authRequired: false,
        rosterRequired: false,
        pinRequired: false,
        cohort: null,
        reason: null,
        error: null,
        expiresAtIso: null,
      };
    }

    let reason = "missing";
    let error = rosterStatus.enforced
      ? "Sign in with your LMS Trainee ID to unlock the AI tutor."
      : "Invalid or missing class PIN.";

    if (tokenFailureReason === "session_expired") {
      reason = "session_expired";
      error = "Your session expired. Sign in again with your LMS Trainee ID.";
    } else if (tokenFailureReason === "student_revoked") {
      reason = "student_revoked";
      error =
        "Your Trainee ID is no longer active in this cohort. Contact your instructor.";
    } else if (tokenFailureReason === "invalid_session") {
      reason = "invalid_session";
      error =
        "Your saved session is invalid. Sign in again with your LMS Trainee ID.";
    } else if (pinFailureReason !== null) {
      reason = pinFailureReason;
      error = pinFailureError ?? error;
    }

    return {
      ok: false,
      authMethod: "none",
      effectiveStudentKey: input.fallbackStudentKey,
      authRequired: true,
      rosterRequired: rosterStatus.enforced,
      pinRequired: pinEnforced,
      cohort: null,
      reason,
      error,
      expiresAtIso: null,
    };
  }
}

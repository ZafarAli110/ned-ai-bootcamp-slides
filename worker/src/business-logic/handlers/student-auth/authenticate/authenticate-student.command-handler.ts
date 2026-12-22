import {
  ConfigurationException,
  TooManyRequestsException,
  UnauthorizedException,
  ValidationException,
} from "#business-logic-abstractions/errors/application.exception";
import type { IAuthenticateStudentCommandHandler } from "#business-logic-abstractions/handlers/student-auth/authenticate/authenticate-student.command-handler.interface";
import type { IRosterStore } from "#business-logic-abstractions/persistence/roster-store.interface";
import type { ICryptoService } from "#business-logic-abstractions/security/crypto-service.interface";
import type { IClock } from "#business-logic-abstractions/time/clock.interface";
import type { StudentLoginRequestDto } from "#dto/student-auth/student-login-request.dto";
import type { StudentLoginResponseDto } from "#dto/student-auth/student-login-response.dto";
import {
  isValidTraineeIdFormat,
  normalizeTraineeId,
} from "#business-logic/security/trainee-id.rules";

const DEFAULT_SESSION_TTL_DAYS = 30;

export class AuthenticateStudentCommandHandler implements IAuthenticateStudentCommandHandler {
  private readonly _rosterStore: IRosterStore;
  private readonly _crypto: ICryptoService;
  private readonly _clock: IClock;
  private readonly _signingSecret: string | null;
  private readonly _durableObjectBound: boolean;
  private readonly _sessionTtlDays: number;

  public constructor(
    rosterStore: IRosterStore,
    crypto: ICryptoService,
    clock: IClock,
    signingSecret: string | null,
    durableObjectBound: boolean,
    sessionTtlDays = DEFAULT_SESSION_TTL_DAYS,
  ) {
    this._rosterStore = rosterStore;
    this._crypto = crypto;
    this._clock = clock;
    this._signingSecret = signingSecret;
    this._durableObjectBound = durableObjectBound;
    this._sessionTtlDays = sessionTtlDays;
  }

  public async executeAsync(
    request: StudentLoginRequestDto,
    rateLimitKey: string,
  ): Promise<StudentLoginResponseDto> {
    if (!this._durableObjectBound) {
      throw new ConfigurationException(
        "Durable Object TUTOR_GATE is not bound.",
      );
    }
    if (!this._signingSecret) {
      throw new ConfigurationException(
        "ROSTER_SECRET or ADMIN_TOKEN secret is not configured.",
      );
    }

    const normalized = normalizeTraineeId(request.traineeId);
    if (!isValidTraineeIdFormat(normalized)) {
      throw new ValidationException(
        "Enter a valid LMS Trainee ID (for example, TRN-YYYY-NNNNNN).",
      );
    }

    const clientSha = await this._crypto.sha256HexAsync(normalized);
    const storedHash = await this._crypto.hmacSha256HexAsync(
      this._signingSecret,
      clientSha,
    );
    const verifyRes = await this._rosterStore.verifyHashAsync(
      storedHash,
      rateLimitKey,
    );

    if (!verifyRes.ok) {
      if (verifyRes.reason === "rate_limited") {
        throw new TooManyRequestsException(
          "Too many sign-in attempts. Please wait a few minutes and try again.",
          { retryAfterSec: verifyRes.retryAfterSec ?? 60 },
        );
      }
      throw new UnauthorizedException(
        "Trainee ID not found in the active cohort roster. Check your LMS ID (for example, TRN-YYYY-NNNNNN) or ask your instructor.",
        {
          authRequired: true,
          rosterRequired: true,
          reason: "trainee_not_found",
        },
      );
    }

    const iat = Math.floor(this._clock.nowMs() / 1000);
    const exp = iat + this._sessionTtlDays * 86_400;
    const token = await this._crypto.signSessionTokenAsync(
      this._signingSecret,
      {
        sub: verifyRes.studentKey,
        cohort: verifyRes.cohort,
        iat,
        exp,
      },
    );

    return {
      ok: true,
      token,
      cohort: verifyRes.cohort,
      expiresAtIso: new Date(exp * 1000).toISOString(),
    };
  }
}

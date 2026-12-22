import { UnauthorizedException } from "#business-logic-abstractions/errors/application.exception";
import type {
  GetQuotaCallerContext,
  IGetQuotaQueryHandler,
} from "#business-logic-abstractions/handlers/quota/get/get-quota.query-handler.interface";
import type { IQuotaGate } from "#business-logic-abstractions/persistence/quota-gate.interface";
import type { IAccessControlService } from "#business-logic-abstractions/security/access-control.interface";
import type { QuotaResponseDto } from "#dto/quota/quota-response.dto";

export class GetQuotaQueryHandler implements IGetQuotaQueryHandler {
  private readonly _accessControl: IAccessControlService;
  private readonly _quotaGate: IQuotaGate;
  private readonly _studentLimit: number;

  public constructor(
    accessControl: IAccessControlService,
    quotaGate: IQuotaGate,
    studentLimit: number,
  ) {
    this._accessControl = accessControl;
    this._quotaGate = quotaGate;
    this._studentLimit = studentLimit;
  }

  public async executeAsync(
    caller: GetQuotaCallerContext,
  ): Promise<QuotaResponseDto> {
    const access = await this._accessControl.authorizeAsync({
      studentToken: caller.studentToken,
      providedPin: caller.providedPin,
      fallbackStudentKey: caller.fallbackStudentKey,
    });
    if (!access.ok) {
      throw new UnauthorizedException(
        access.error ?? "Authentication required.",
        {
          authRequired: access.authRequired,
          rosterRequired: access.rosterRequired,
          pinRequired: access.pinRequired,
          reason: access.reason ?? undefined,
        },
      );
    }
    const quota = await this._quotaGate.getQuotaAsync(
      access.effectiveStudentKey,
      this._studentLimit,
    );
    return {
      authRequired: access.authRequired,
      rosterRequired: access.rosterRequired,
      pinRequired: access.pinRequired,
      authMethod: access.authMethod === "none" ? "open" : access.authMethod,
      cohort: access.cohort,
      pinExpiresAt: access.expiresAtIso,
      outputTokens: quota.outputTokens,
      measuredReplies: quota.measuredReplies,
      used: quota.used,
      limit: quota.limit,
      remaining: quota.remaining,
      activeSlots: quota.activeSlots,
      queued: quota.queued,
    };
  }
}

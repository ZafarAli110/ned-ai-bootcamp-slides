import type {
  GetQuotaCallerContext,
  IGetQuotaQueryHandler,
} from "#business-logic-abstractions/handlers/quota/get/get-quota.query-handler.interface";
import type { QuotaResponseDto } from "#dto/quota/quota-response.dto";

export class QuotaController {
  private readonly _getQuotaQueryHandler: IGetQuotaQueryHandler;

  public constructor(getQuotaQueryHandler: IGetQuotaQueryHandler) {
    this._getQuotaQueryHandler = getQuotaQueryHandler;
  }

  public getAsync(caller: GetQuotaCallerContext): Promise<QuotaResponseDto> {
    return this._getQuotaQueryHandler.executeAsync(caller);
  }
}

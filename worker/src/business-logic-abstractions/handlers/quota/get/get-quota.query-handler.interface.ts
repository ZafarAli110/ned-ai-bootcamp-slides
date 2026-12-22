import type { QuotaResponseDto } from "#dto/quota/quota-response.dto";

export interface GetQuotaCallerContext {
  studentToken: string;
  providedPin: string;
  fallbackStudentKey: string;
}

export interface IGetQuotaQueryHandler {
  executeAsync(caller: GetQuotaCallerContext): Promise<QuotaResponseDto>;
}

export const GET_QUOTA_QUERY_HANDLER = Symbol("IGetQuotaQueryHandler");

import type { HealthResponseDto } from "#dto/health/health-response.dto";

export interface IGetHealthQueryHandler {
  executeAsync(): Promise<HealthResponseDto>;
}

export const GET_HEALTH_QUERY_HANDLER = Symbol("IGetHealthQueryHandler");

import type { IGetHealthQueryHandler } from "#business-logic-abstractions/handlers/health/get/get-health.query-handler.interface";
import type { HealthResponseDto } from "#dto/health/health-response.dto";

export class HealthController {
  private readonly _getHealthQueryHandler: IGetHealthQueryHandler;

  public constructor(getHealthQueryHandler: IGetHealthQueryHandler) {
    this._getHealthQueryHandler = getHealthQueryHandler;
  }

  public getAsync(): Promise<HealthResponseDto> {
    return this._getHealthQueryHandler.executeAsync();
  }
}

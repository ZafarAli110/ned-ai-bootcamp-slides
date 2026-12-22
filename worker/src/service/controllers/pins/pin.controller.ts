import type { IListPinsQueryHandler } from "#business-logic-abstractions/handlers/pins/list/list-pins.query-handler.interface";
import type { PinListResponseDto } from "#dto/pins/pin-response.dto";

export class PinController {
  private readonly _listPinsQueryHandler: IListPinsQueryHandler;

  public constructor(listPinsQueryHandler: IListPinsQueryHandler) {
    this._listPinsQueryHandler = listPinsQueryHandler;
  }

  public listAsync(adminToken: string): Promise<PinListResponseDto> {
    return this._listPinsQueryHandler.executeAsync(adminToken);
  }
}

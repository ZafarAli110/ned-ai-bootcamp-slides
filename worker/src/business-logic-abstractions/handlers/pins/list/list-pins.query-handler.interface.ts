import type { PinListResponseDto } from "#dto/pins/pin-response.dto";

export interface IListPinsQueryHandler {
  executeAsync(adminToken: string): Promise<PinListResponseDto>;
}

export const LIST_PINS_QUERY_HANDLER = Symbol("IListPinsQueryHandler");

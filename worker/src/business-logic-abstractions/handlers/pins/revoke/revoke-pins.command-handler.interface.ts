import type { PinRevokeResponseDto } from "#dto/pins/pin-response.dto";
import type { PinRevokeRequestDto } from "#dto/pins/pin-revoke-request.dto";

export interface IRevokePinsCommandHandler {
  executeAsync(
    adminToken: string,
    request: PinRevokeRequestDto,
  ): Promise<PinRevokeResponseDto>;
}

export const REVOKE_PINS_COMMAND_HANDLER = Symbol("IRevokePinsCommandHandler");

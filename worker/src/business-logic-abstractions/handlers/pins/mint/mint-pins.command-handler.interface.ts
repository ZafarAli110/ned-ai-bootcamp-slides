import type { PinMintRequestDto } from "#dto/pins/pin-mint-request.dto";
import type { PinMintResponseDto } from "#dto/pins/pin-response.dto";

export interface IMintPinsCommandHandler {
  executeAsync(
    adminToken: string,
    request: PinMintRequestDto,
  ): Promise<PinMintResponseDto>;
}

export const MINT_PINS_COMMAND_HANDLER = Symbol("IMintPinsCommandHandler");

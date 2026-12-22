import type { IMintPinsCommandHandler } from "#business-logic-abstractions/handlers/pins/mint/mint-pins.command-handler.interface";
import type { IRevokePinsCommandHandler } from "#business-logic-abstractions/handlers/pins/revoke/revoke-pins.command-handler.interface";
import { PinMintRequestSchema } from "#dto/pins/pin-mint-request.dto";
import type {
  PinMintResponseDto,
  PinRevokeResponseDto,
} from "#dto/pins/pin-response.dto";
import { PinRevokeRequestSchema } from "#dto/pins/pin-revoke-request.dto";
import { parseValidatedBodyAsync } from "#service/validation/valibot-body.parser";

export class PinCommandController {
  private readonly _mintPinsCommandHandler: IMintPinsCommandHandler;
  private readonly _revokePinsCommandHandler: IRevokePinsCommandHandler;

  public constructor(
    mintPinsCommandHandler: IMintPinsCommandHandler,
    revokePinsCommandHandler: IRevokePinsCommandHandler,
  ) {
    this._mintPinsCommandHandler = mintPinsCommandHandler;
    this._revokePinsCommandHandler = revokePinsCommandHandler;
  }

  public async mintAsync(
    request: Request,
    adminToken: string,
  ): Promise<PinMintResponseDto> {
    const dto = await parseValidatedBodyAsync(request, PinMintRequestSchema);
    return this._mintPinsCommandHandler.executeAsync(adminToken, dto);
  }

  public async revokeAsync(
    request: Request,
    adminToken: string,
  ): Promise<PinRevokeResponseDto> {
    const dto = await parseValidatedBodyAsync(request, PinRevokeRequestSchema, {
      allowEmpty: true,
    });
    return this._revokePinsCommandHandler.executeAsync(adminToken, dto);
  }
}

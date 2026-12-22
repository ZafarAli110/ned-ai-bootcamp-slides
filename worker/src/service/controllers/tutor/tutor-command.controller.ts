import type {
  AskTutorCallerContext,
  IAskTutorCommandHandler,
} from "#business-logic-abstractions/handlers/tutor/ask/ask-tutor.command-handler.interface";
import { TutorAskRequestSchema } from "#dto/tutor/tutor-ask-request.dto";
import type { TutorAskResponseDto } from "#dto/tutor/tutor-ask-response.dto";
import { parseValidatedBodyAsync } from "#service/validation/valibot-body.parser";

export class TutorCommandController {
  private readonly _askTutorCommandHandler: IAskTutorCommandHandler;

  public constructor(askTutorCommandHandler: IAskTutorCommandHandler) {
    this._askTutorCommandHandler = askTutorCommandHandler;
  }

  public async askAsync(
    request: Request,
    caller: AskTutorCallerContext,
  ): Promise<TutorAskResponseDto> {
    const dto = await parseValidatedBodyAsync(request, TutorAskRequestSchema, {
      maxBytes: 128 * 1024,
    });
    // Only Cloudflare can supply request.cf. Do not trust location headers.
    const country = (request as Request & { cf?: { country?: string } }).cf
      ?.country;
    const sensitive =
      /\bTRN-\d|[\w.+-]+@[\w.-]+\.[a-z]+|\b\d{5}-?\d{7}-?\d\b|\b(?:03|923)\d{9}\b|\b(?:gsk_|AIza|sk-)[\w-]{12,}/i;
    // Legacy clients may still send the old checkbox. It cannot grant permission.
    delete dto.googleTraining;
    const googleRequestEligible =
      country === "PK" &&
      ![
        dto.question,
        dto.context,
        dto.slideText,
        dto.slideTitle,
        dto.deckTitle,
        dto.slideId,
      ].some((text) => sensitive.test(text ?? ""));
    return this._askTutorCommandHandler.executeAsync(
      { ...caller, googleRequestEligible },
      dto,
    );
  }
}

import type { TutorAskRequestDto } from "#dto/tutor/tutor-ask-request.dto";
import type { TutorAskResponseDto } from "#dto/tutor/tutor-ask-response.dto";

export interface AskTutorCallerContext {
  studentKey: string;
  studentToken: string;
  providedPin: string;
  googleRequestEligible?: boolean;
}

export interface IAskTutorCommandHandler {
  executeAsync(
    caller: AskTutorCallerContext,
    request: TutorAskRequestDto,
  ): Promise<TutorAskResponseDto>;
}

export const ASK_TUTOR_COMMAND_HANDLER = Symbol("IAskTutorCommandHandler");

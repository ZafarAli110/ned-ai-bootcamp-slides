import type { IAuthenticateStudentCommandHandler } from "#business-logic-abstractions/handlers/student-auth/authenticate/authenticate-student.command-handler.interface";
import { StudentLoginRequestSchema } from "#dto/student-auth/student-login-request.dto";
import type { StudentLoginResponseDto } from "#dto/student-auth/student-login-response.dto";
import { parseValidatedBodyAsync } from "#service/validation/valibot-body.parser";

export class StudentAuthCommandController {
  private readonly _authenticateStudentCommandHandler: IAuthenticateStudentCommandHandler;

  public constructor(
    authenticateStudentCommandHandler: IAuthenticateStudentCommandHandler,
  ) {
    this._authenticateStudentCommandHandler = authenticateStudentCommandHandler;
  }

  public async loginAsync(
    request: Request,
    rateLimitKey: string,
  ): Promise<StudentLoginResponseDto> {
    const dto = await parseValidatedBodyAsync(
      request,
      StudentLoginRequestSchema,
    );
    return this._authenticateStudentCommandHandler.executeAsync(
      dto,
      rateLimitKey,
    );
  }
}

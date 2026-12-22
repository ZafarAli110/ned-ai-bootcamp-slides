import type { StudentLoginRequestDto } from "#dto/student-auth/student-login-request.dto";
import type { StudentLoginResponseDto } from "#dto/student-auth/student-login-response.dto";

export interface IAuthenticateStudentCommandHandler {
  executeAsync(
    request: StudentLoginRequestDto,
    rateLimitKey: string,
  ): Promise<StudentLoginResponseDto>;
}

export const AUTHENTICATE_STUDENT_COMMAND_HANDLER = Symbol(
  "IAuthenticateStudentCommandHandler",
);

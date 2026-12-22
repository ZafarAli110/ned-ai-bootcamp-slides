export interface AuthorizeInput {
  studentToken: string;
  providedPin: string;
  fallbackStudentKey: string;
}

export interface AccessCheckResult {
  ok: boolean;
  authMethod: "student_token" | "pin" | "open" | "none";
  effectiveStudentKey: string;
  authRequired: boolean;
  rosterRequired: boolean;
  pinRequired: boolean;
  cohort: string | null;
  reason: string | null;
  error: string | null;
  expiresAtIso: string | null;
}

export interface IAccessControlService {
  authorizeAsync(input: AuthorizeInput): Promise<AccessCheckResult>;
}

export const ACCESS_CONTROL_SERVICE = Symbol("IAccessControlService");

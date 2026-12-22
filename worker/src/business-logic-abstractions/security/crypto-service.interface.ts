export interface StudentSessionPayload {
  sub: string;
  cohort: string;
  iat: number;
  exp: number;
}

export type SessionVerifyResult =
  | { ok: true; payload: StudentSessionPayload }
  | { ok: false; reason: "invalid" | "expired" };

export interface ICryptoService {
  sha256HexAsync(value: string): Promise<string>;
  hmacSha256HexAsync(secret: string, value: string): Promise<string>;
  signSessionTokenAsync(
    secret: string,
    payload: StudentSessionPayload,
  ): Promise<string>;
  verifySessionTokenAsync(
    secret: string,
    token: string,
  ): Promise<SessionVerifyResult>;
  verifySecretAsync(provided: string, expected: string): Promise<boolean>;
  generatePinCode(prefix: string): string;
}

export const CRYPTO_SERVICE = Symbol("ICryptoService");

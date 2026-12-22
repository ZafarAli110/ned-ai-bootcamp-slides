import type { ICryptoService } from "#business-logic-abstractions/security/crypto-service.interface";

export const fakeCrypto: ICryptoService = {
  sha256HexAsync: async (value: string) => `h-${value.length}`,
  hmacSha256HexAsync: async (_secret: string, value: string) =>
    `hmac-${value.length}`,
  signSessionTokenAsync: async (_secret: string, payload) =>
    `tok-${payload.sub}`,
  verifySessionTokenAsync: async () => ({ ok: false, reason: "invalid" }),
  verifySecretAsync: async (provided: string, expected: string) =>
    provided === expected,
  generatePinCode: (prefix: string) => `${prefix}-1234`,
};

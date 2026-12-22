import type {
  ICryptoService,
  SessionVerifyResult,
  StudentSessionPayload,
} from "#business-logic-abstractions/security/crypto-service.interface";

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function base64UrlToBytes(raw: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(raw)) {
    return null;
  }
  const padded =
    raw.replace(/-/g, "+").replace(/_/g, "/") +
    "=".repeat((4 - (raw.length % 4)) % 4);
  try {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function utf8ToBase64Url(value: string): string {
  return bytesToBase64Url(new TextEncoder().encode(value));
}

function base64UrlToUtf8(raw: string): string | null {
  const bytes = base64UrlToBytes(raw);
  if (!bytes) {
    return null;
  }
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

function bytesToHex(bytes: Uint8Array): string {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  }
  return diff === 0;
}

async function computeHmacBytesAsync(
  secret: string,
  value: string,
): Promise<Uint8Array> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return new Uint8Array(sig);
}

export class WebCryptoService implements ICryptoService {
  public async sha256HexAsync(value: string): Promise<string> {
    const data = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return bytesToHex(new Uint8Array(digest));
  }

  public async hmacSha256HexAsync(
    secret: string,
    value: string,
  ): Promise<string> {
    const sig = await computeHmacBytesAsync(secret, value);
    return bytesToHex(sig);
  }

  public async signSessionTokenAsync(
    secret: string,
    payload: StudentSessionPayload,
  ): Promise<string> {
    const body = `v1.${utf8ToBase64Url(JSON.stringify(payload))}`;
    const sigBytes = await computeHmacBytesAsync(secret, body);
    return `${body}.${bytesToBase64Url(sigBytes)}`;
  }

  public async verifySessionTokenAsync(
    secret: string,
    token: string,
  ): Promise<SessionVerifyResult> {
    const parts = token.trim().split(".");
    if (parts.length !== 3 || parts[0] !== "v1") {
      return { ok: false, reason: "invalid" };
    }
    const payloadB64 = parts[1] ?? "";
    const sigB64 = parts[2] ?? "";
    const providedSig = base64UrlToBytes(sigB64);
    if (!providedSig) {
      return { ok: false, reason: "invalid" };
    }
    const body = `v1.${payloadB64}`;
    const expectedSig = await computeHmacBytesAsync(secret, body);
    if (!constantTimeEqual(providedSig, expectedSig)) {
      return { ok: false, reason: "invalid" };
    }
    const rawJson = base64UrlToUtf8(payloadB64);
    if (!rawJson) {
      return { ok: false, reason: "invalid" };
    }
    try {
      const parsed = JSON.parse(rawJson) as Partial<StudentSessionPayload>;
      if (
        typeof parsed.sub !== "string" ||
        parsed.sub.trim().length === 0 ||
        typeof parsed.cohort !== "string" ||
        typeof parsed.iat !== "number" ||
        typeof parsed.exp !== "number" ||
        !Number.isFinite(parsed.exp)
      ) {
        return { ok: false, reason: "invalid" };
      }
      if (Date.now() / 1000 > parsed.exp) {
        return { ok: false, reason: "expired" };
      }
      return {
        ok: true,
        payload: {
          sub: parsed.sub,
          cohort: parsed.cohort,
          iat: parsed.iat,
          exp: parsed.exp,
        },
      };
    } catch {
      return { ok: false, reason: "invalid" };
    }
  }

  public async verifySecretAsync(
    provided: string,
    expected: string,
  ): Promise<boolean> {
    const encoder = new TextEncoder();
    const a = new Uint8Array(
      await crypto.subtle.digest("SHA-256", encoder.encode(provided)),
    );
    const b = new Uint8Array(
      await crypto.subtle.digest("SHA-256", encoder.encode(expected)),
    );
    return constantTimeEqual(a, b);
  }

  public generatePinCode(prefix: string): string {
    const bytes = new Uint8Array(3);
    crypto.getRandomValues(bytes);
    const num =
      (((bytes[0]! << 16) | (bytes[1]! << 8) | bytes[2]!) % 9000) + 1000;
    return `${prefix}-${num}`;
  }
}

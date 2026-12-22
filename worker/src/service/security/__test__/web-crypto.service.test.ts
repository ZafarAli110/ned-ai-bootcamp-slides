import { describe, expect, test } from "bun:test";
import { WebCryptoService } from "#service/security/web-crypto.service";

describe("WebCryptoService", () => {
  const cryptoService = new WebCryptoService();

  test("computes deterministic HMAC-SHA256 hex that depends on secret", async () => {
    const h1 = await cryptoService.hmacSha256HexAsync("secret-a", "payload");
    const h2 = await cryptoService.hmacSha256HexAsync("secret-a", "payload");
    const h3 = await cryptoService.hmacSha256HexAsync("secret-b", "payload");
    expect(h1).toHaveLength(64);
    expect(h1).toBe(h2);
    expect(h1).not.toBe(h3);
  });

  test("signs and verifies valid session tokens", async () => {
    const nowSec = Math.floor(Date.now() / 1000);
    const token = await cryptoService.signSessionTokenAsync("my-secret", {
      sub: "trn_abc123",
      cohort: "PSEB-AI-KHI-03",
      iat: nowSec,
      exp: nowSec + 3600,
    });
    const verified = await cryptoService.verifySessionTokenAsync(
      "my-secret",
      token,
    );
    expect(verified.ok).toBe(true);
    if (verified.ok) {
      expect(verified.payload.sub).toBe("trn_abc123");
      expect(verified.payload.cohort).toBe("PSEB-AI-KHI-03");
    }
  });

  test("rejects tampered tokens, wrong secrets, and expired tokens", async () => {
    const nowSec = Math.floor(Date.now() / 1000);
    const valid = await cryptoService.signSessionTokenAsync("s1", {
      sub: "trn_1",
      cohort: "c1",
      iat: nowSec,
      exp: nowSec + 3600,
    });
    const parts = valid.split(".");
    const tampered = `${parts[0]}.${parts[1]}.AAAA`;
    expect(await cryptoService.verifySessionTokenAsync("s1", tampered)).toEqual(
      {
        ok: false,
        reason: "invalid",
      },
    );
    expect(await cryptoService.verifySessionTokenAsync("s2", valid)).toEqual({
      ok: false,
      reason: "invalid",
    });

    const expired = await cryptoService.signSessionTokenAsync("s1", {
      sub: "trn_1",
      cohort: "c1",
      iat: nowSec - 7200,
      exp: nowSec - 10,
    });
    expect(await cryptoService.verifySessionTokenAsync("s1", expired)).toEqual({
      ok: false,
      reason: "expired",
    });
  });
});

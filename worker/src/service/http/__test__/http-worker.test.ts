import { REPO_INDEX } from "../../../repo-index";
import { describe, expect, test } from "bun:test";
import worker, { type ExecutionContextLike } from "../../../index";
import type { Env } from "#settings/tutor.settings";
import { makeSqliteDoBinding } from "#test-setup/sqlite-durable-object";

const makeCtx = (): ExecutionContextLike => ({ waitUntil: () => {} });

const baseEnv = (overrides: Partial<Env> = {}): Env => ({
  AI: {
    run: async (model: string) => {
      if (model.includes("granite")) {
        return {
          choices: [
            { message: { content: '{"tier":"easy","intent":"concept"}' } },
          ],
        };
      }
      if (model.includes("bge-reranker")) {
        return { response: [{ id: 0, score: 0.9 }] };
      }
      return {
        response: "<think>step</think>ReLU outputs 0 for negative inputs.",
      };
    },
  },
  MODEL: "@cf/google/gemma-4-26b-a4b-it",
  AI_GATEWAY_ID: "ned-ai-slides-gateway",
  CF_ACCOUNT_ID: "acct-123",
  ALLOWED_ORIGINS: "https://zafarali110.github.io,http://127.0.0.1:4173",
  MAX_TOKENS: "768",
  ...overrides,
});

describe("HTTP worker integration", () => {
  test("GET /health reports acme-clean-bun-worker, indexed files, gateway, and provider flags", async () => {
    const res = await worker.fetch(
      new Request("https://tutor.example.com/health", {
        headers: { Origin: "http://127.0.0.1:4173" },
      }),
      baseEnv({
        GEMINI_API_KEY: "g",
        GROQ_API_KEY: "q",
        OPENROUTER_API_KEY: "o",
        GITHUB_MODELS_TOKEN: "gh",
        CF_AIG_TOKEN: "aig",
        ADMIN_TOKEN: "adm",
      }),
      makeCtx(),
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as Record<string, unknown>;
    expect(body).toMatchObject({
      ok: true,
      architecture: "acme-clean-bun-worker",
      aiGateway: {
        enabled: true,
        id: "ned-ai-slides-gateway",
        externalRoutingEnabled: true,
      },
      repoFilesIndexed: REPO_INDEX.length,
      retrieval: "lexical",
      adminEnabled: true,
      dailyStudentLimit: 200,
    });
  });

  test("returns RFC 9457 Problem Details for forbidden origin, empty/unknown fields, and 413", async () => {
    const forbidden = await worker.fetch(
      new Request("https://tutor.example.com/health", {
        headers: { Origin: "https://evil.example.com" },
      }),
      baseEnv(),
      makeCtx(),
    );
    expect(forbidden.status).toBe(403);
    expect(forbidden.headers.get("Content-Type")).toContain(
      "application/problem+json",
    );

    const invalid = await worker.fetch(
      new Request("https://tutor.example.com/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "http://127.0.0.1:4173",
        },
        body: JSON.stringify({ question: "   ", unknownField: 123 }),
      }),
      baseEnv(),
      makeCtx(),
    );
    expect(invalid.status).toBe(400);
    expect(invalid.headers.get("Content-Type")).toContain(
      "application/problem+json",
    );
    const problem = (await invalid.json()) as Record<string, unknown>;
    expect(problem).toMatchObject({
      type: "urn:ned-tutor:error:validation",
      status: 400,
      instance: "/ask",
    });
    expect(typeof problem.traceId).toBe("string");
    expect(typeof problem.timestamp).toBe("string");

    const oversized = await worker.fetch(
      new Request("https://tutor.example.com/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "http://127.0.0.1:4173",
        },
        body: JSON.stringify({
          slideText: "a".repeat(140_000),
          question: "Explain",
        }),
      }),
      baseEnv(),
      makeCtx(),
    );
    expect(oversized.status).toBe(413);
  });

  test("POST /admin/pin mints expiring PINs and enforces them across /quota and /ask", async () => {
    const { binding } = makeSqliteDoBinding();
    await new Promise((resolve) => setTimeout(resolve, 0));
    const env = baseEnv({ ADMIN_TOKEN: "secret-admin", TUTOR_GATE: binding });

    const minted = await worker.fetch(
      new Request("https://tutor.example.com/admin/pin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-Token": "secret-admin",
        },
        body: JSON.stringify({ ttlHours: 8, label: "Lab test" }),
      }),
      env,
      makeCtx(),
    );
    expect(minted.status).toBe(200);
    const pin = ((await minted.json()) as { pins: string[] }).pins[0]!;

    const unauth = await worker.fetch(
      new Request("https://tutor.example.com/quota", {
        headers: { "X-Student-Id": "s1" },
      }),
      env,
      makeCtx(),
    );
    expect(unauth.status).toBe(401);

    const askRes = await worker.fetch(
      new Request("https://tutor.example.com/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Student-Id": "s1",
          "X-Class-Pin": pin,
        },
        body: JSON.stringify({
          slideId: "chai-tent",
          question: "What is ReLU?",
        }),
      }),
      env,
      makeCtx(),
    );
    expect(askRes.status).toBe(200);
    const data = (await askRes.json()) as {
      answer: string;
      routerSource: string;
      quota: { used: number };
    };
    expect(data.answer).toBe("ReLU outputs 0 for negative inputs.");
    expect(data.routerSource).toBe("rule_fallback");
    expect(data.quota.used).toBe(1);
  });

  test("roster auth enforces hashed Trainee ID login, rejects bogus PIN, ties quota across browsers, and supports revocation", async () => {
    const { binding } = makeSqliteDoBinding();
    await new Promise((resolve) => setTimeout(resolve, 0));
    const env = baseEnv({ ADMIN_TOKEN: "adm-roster", TUTOR_GATE: binding });

    const syncRes = await worker.fetch(
      new Request("https://tutor.example.com/admin/roster", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-Token": "adm-roster",
        },
        body: JSON.stringify({
          cohort: "PSEB-AI-KHI-03",
          traineeIds: ["TRN-2026-000001", "trn-2026-000002"],
        }),
      }),
      env,
      makeCtx(),
    );
    expect(syncRes.status).toBe(200);

    const bogusPin = await worker.fetch(
      new Request("https://tutor.example.com/quota", {
        headers: { "X-Student-Id": "browser-a", "X-Class-Pin": "bogus" },
      }),
      env,
      makeCtx(),
    );
    expect(bogusPin.status).toBe(401);

    const loginRes = await worker.fetch(
      new Request("https://tutor.example.com/auth/student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ traineeId: " trn-2026-000001 " }),
      }),
      env,
      makeCtx(),
    );
    expect(loginRes.status).toBe(200);
    const loginData = (await loginRes.json()) as {
      token: string;
      cohort: string;
    };

    const ask1 = await worker.fetch(
      new Request("https://tutor.example.com/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Student-Id": "browser-a",
          "X-Student-Token": loginData.token,
        },
        body: JSON.stringify({ slideId: "s1", question: "What is ReLU?" }),
      }),
      env,
      makeCtx(),
    );
    expect(ask1.status).toBe(200);
    expect(
      ((await ask1.json()) as { quota: { used: number } }).quota.used,
    ).toBe(1);

    const quotaBrowserB = (await (
      await worker.fetch(
        new Request("https://tutor.example.com/quota", {
          headers: {
            "X-Student-Id": "browser-b",
            "X-Student-Token": loginData.token,
          },
        }),
        env,
        makeCtx(),
      )
    ).json()) as { used: number; authMethod: string; cohort: string };
    expect(quotaBrowserB).toMatchObject({
      used: 1,
      authMethod: "student_token",
      cohort: "PSEB-AI-KHI-03",
    });

    await worker.fetch(
      new Request("https://tutor.example.com/admin/roster", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-Token": "adm-roster",
        },
        body: JSON.stringify({ traineeId: "TRN-2026-000001" }),
      }),
      env,
      makeCtx(),
    );
    const afterRevoke = await worker.fetch(
      new Request("https://tutor.example.com/quota", {
        headers: { "X-Student-Token": loginData.token },
      }),
      env,
      makeCtx(),
    );
    expect(afterRevoke.status).toBe(401);
    expect(((await afterRevoke.json()) as { reason: string }).reason).toBe(
      "student_revoked",
    );
  });
});

test("guest PIN expires exactly 12 hours after issuance, even if used just before expiry", async () => {
  const { binding, db } = makeSqliteDoBinding();
  const env = baseEnv({ ADMIN_TOKEN: "test-only", TUTOR_GATE: binding });
  const now = Date.now;
  const issued = now();
  try {
    Date.now = () => issued;
    const mint = (body: object) =>
      worker.fetch(
        new Request("https://tutor.example.com/admin/pin", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Admin-Token": "test-only",
          },
          body: JSON.stringify(body),
        }),
        env,
        makeCtx(),
      );
    expect((await mint({ ttlHours: 25 })).status).toBe(400);
    const mint24 = await mint({ ttlHours: 24 });
    expect(mint24.status).toBe(200);
    const data24 = (await mint24.json()) as { expiresAtIso: string };
    expect(Date.parse(data24.expiresAtIso)).toBe(issued + 24 * 3600000);
    const data = (await (await mint({})).json()) as {
      pins: string[];
      expiresAtIso: string;
    };
    const end = issued + 12 * 3600000;
    expect(Date.parse(data.expiresAtIso)).toBe(end);
    const quota = () =>
      worker.fetch(
        new Request("https://tutor.example.com/quota", {
          headers: {
            "X-Class-Pin": data.pins[0]!,
            "X-Student-Id": "guest-test",
          },
        }),
        env,
        makeCtx(),
      );
    Date.now = () => end - 1;
    expect((await quota()).status).toBe(200);
    Date.now = () => end;
    expect((await quota()).status).toBe(401);
  } finally {
    Date.now = now;
    db.close();
  }
});
test("PIN issuer can mint and list but cannot change the roster or open access", async () => {
  const { binding, db } = makeSqliteDoBinding();
  const env = baseEnv({
    PIN_ADMIN_TOKEN: "issuer",
    ADMIN_TOKEN: "full-admin",
    TUTOR_GATE: binding,
  });
  const call = (path: string, method: string, key = "issuer") =>
    worker.fetch(
      new Request("https://tutor.example.com/admin/" + path, {
        method,
        headers: { "X-Admin-Token": key, "Content-Type": "application/json" },
        body:
          method === "GET"
            ? undefined
            : JSON.stringify(method === "DELETE" ? { openAccess: true } : {}),
      }),
      env,
      makeCtx(),
    );
  try {
    expect((await call("pin", "POST", "")).status).toBe(401);
    expect((await call("pin", "POST", "wrong")).status).toBe(401);
    expect((await call("pin", "POST")).status).toBe(200);
    expect((await call("pins", "GET")).status).toBe(200);
    expect((await call("roster", "GET")).status).toBe(401);
    expect((await call("pins", "DELETE")).status).toBe(401);
  } finally {
    db.close();
  }
});

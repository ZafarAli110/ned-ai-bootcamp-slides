import { describe, expect, test } from "bun:test";
import type {
  CachedTutorReply,
  IResponseCache,
} from "#business-logic-abstractions/cache/response-cache.interface";
import type { IQuotaGate } from "#business-logic-abstractions/persistence/quota-gate.interface";
import type { IAiProviderSlot } from "#business-logic-abstractions/rest-clients/ai-provider.interface";
import type { RoutingDecision } from "#business-logic-abstractions/rest-clients/decision-router.interface";
import { AskTutorCommandHandler } from "#business-logic/handlers/tutor/ask/ask-tutor.command-handler";
import { AccessControlService } from "#business-logic/security/access-control.service";
import { DoPinStoreAdapter } from "#persistence/durable-objects/do-pin-store.adapter";
import { DoQuotaGateAdapter } from "#persistence/durable-objects/do-quota-gate.adapter";
import { DoRosterStoreAdapter } from "#persistence/durable-objects/do-roster-store.adapter";
import { fakeCrypto } from "#test-setup/fake-crypto";
import { fakeLogger } from "#test-setup/fake-logger";
import { makeSqliteDoBinding } from "#test-setup/sqlite-durable-object";

const makeRequest = (question: string) => ({
  deckTitle: "Module 4",
  slideId: "backprop",
  slideTitle: "Backpropagation",
  slideText: "loss.backward()",
  question,
  webSearch: false,
  softOverflow: false,
});

const makeCaller = () => ({
  studentKey: "stu-1",
  studentToken: "",
  providedPin: "",
});

const baseConfig = {
  primaryModel: "@cf/google/gemma-4-26b-a4b-it",
  routerModel: "@cf/ibm-granite/granite-4.0-h-micro",
  maxTokens: 768,
  studentLimit: 200,
  globalLimit: 4000,
  cacheTtlSeconds: 86_400,
  webSearchEnabled: false,
};

describe("AskTutorCommandHandler", () => {
  test("cache hit bypasses quota gate and router completely", async () => {
    let acquireCalled = false;
    let routerCalled = false;
    const { binding } = makeSqliteDoBinding();
    const authStub = binding.get(binding.idFromName("auth-pins"));
    const accessControl = new AccessControlService(
      new DoRosterStoreAdapter(authStub),
      new DoPinStoreAdapter(authStub, fakeCrypto, null),
      fakeCrypto,
      null,
    );

    const cached: CachedTutorReply = {
      answer: "Cached explanation",
      model: "@cf/google/gemma-4-26b-a4b-it",
      provider: "cloudflare",
      routeTier: "easy",
      intent: "concept",
      routerSource: "fast_path",
      sources: ["week4/README.md"],
      usedWebSearch: false,
    };
    const cache: IResponseCache = {
      getAsync: async () => cached,
      put: () => {},
    };
    const quotaGate: IQuotaGate = {
      getQuotaAsync: async () => ({
        used: 5,
        limit: 200,
        remaining: 195,
        activeSlots: 0,
        queued: 0,
      }),
      acquireAsync: async () => {
        acquireCalled = true;
        return {
          allowed: true,
          reason: null,
          slotToken: "t1",
          queuedMs: 0,
          retryAfterSec: null,
          quota: null,
        };
      },
      releaseAsync: async () => null,
    };

    const handler = new AskTutorCommandHandler(
      accessControl,
      quotaGate,
      cache,
      {
        classifyAsync: async () => {
          routerCalled = true;
          return { tier: "easy", intent: "concept", source: "fast_path" };
        },
      },
      { retrieveAsync: async () => [] },
      { searchAsync: async () => "" },
      [],
      fakeCrypto,
      fakeLogger,
      baseConfig,
    );

    const reply = await handler.executeAsync(
      makeCaller(),
      makeRequest("Explain this slide simply for a complete beginner."),
    );
    expect(reply.cached).toBe(true);
    expect(reply.answer).toBe("Cached explanation");
    expect(acquireCalled).toBe(false);
    expect(routerCalled).toBe(false);
  });

  test("off_topic redirects without calling providers or charging real SQLite quota", async () => {
    let providerCalled = false;
    const { binding } = makeSqliteDoBinding();
    await new Promise((resolve) => setTimeout(resolve, 0));
    const stub = binding.get(binding.idFromName("class-2026-12-21"));
    const authStub = binding.get(binding.idFromName("auth-pins"));
    const accessControl = new AccessControlService(
      new DoRosterStoreAdapter(authStub),
      new DoPinStoreAdapter(authStub, fakeCrypto, null),
      fakeCrypto,
      null,
    );
    const quotaGate = new DoQuotaGateAdapter(stub);

    const provider: IAiProviderSlot = {
      provider: "cloudflare",
      model: "@cf/google/gemma-4-26b-a4b-it",
      runAsync: async () => {
        providerCalled = true;
        return { answer: "should not run", model: "x" };
      },
    };

    const handler = new AskTutorCommandHandler(
      accessControl,
      quotaGate,
      { getAsync: async () => null, put: () => {} },
      {
        classifyAsync: async (): Promise<RoutingDecision> => ({
          tier: "easy",
          intent: "off_topic",
          source: "granite_micro",
        }),
      },
      { retrieveAsync: async () => [] },
      { searchAsync: async () => "" },
      [provider],
      fakeCrypto,
      fakeLogger,
      baseConfig,
    );

    const reply = await handler.executeAsync(
      makeCaller(),
      makeRequest("Who won the 1992 cricket world cup?"),
    );
    expect(reply.provider).toBe("router");
    expect(reply.intent).toBe("off_topic");
    expect(providerCalled).toBe(false);
    expect(reply.quota?.used).toBe(0);
  });

  test("switches model on 429 and charges quota only on success", async () => {
    let attempts = 0;
    const { binding } = makeSqliteDoBinding();
    await new Promise((resolve) => setTimeout(resolve, 0));
    const stub = binding.get(binding.idFromName("class-2026-12-21"));
    const accessControl = {
      authorizeAsync: async () => ({
        ok: true,
        authMethod: "student_token" as const,
        effectiveStudentKey: "verified",
        authRequired: true,
        rosterRequired: true,
        pinRequired: false,
        cohort: "test",
        reason: null,
        error: null,
        expiresAtIso: null,
      }),
    };
    const quotaGate = new DoQuotaGateAdapter(stub);

    const handler = new AskTutorCommandHandler(
      accessControl,
      quotaGate,
      { getAsync: async () => null, put: () => {} },
      {
        classifyAsync: async () => ({
          tier: "complex",
          intent: "code_debug",
          source: "granite_micro",
        }),
      },
      {
        retrieveAsync: async () => [
          {
            path: "week4/README.md",
            title: "Week 4",
            snippet: "DL",
            score: 0.9,
          },
        ],
      },
      { searchAsync: async () => "" },
      [
        {
          provider: "google",
          model: "gemma-4-31b-it",
          runAsync: async () => {
            attempts++;
            throw new Error("429 rate limit");
          },
        },
        {
          provider: "google",
          model: "gemma-4-26b-a4b-it",
          runAsync: async () => {
            attempts++;
            return {
              answer: "Recovered on fallback.",
              model: "gemma-4-26b-a4b-it",
            };
          },
        },
      ],
      fakeCrypto,
      fakeLogger,
      { ...baseConfig, googleTrainingKeys: new Set(["verified"]) },
    );

    const reply = await handler.executeAsync(
      { ...makeCaller(), googleRequestEligible: true },
      makeRequest("Debug my PyTorch loop"),
    );
    expect(attempts).toBe(2);
    expect(reply.answer).toBe("Recovered on fallback.");
    expect(reply.quota?.used).toBe(1);
  });
});

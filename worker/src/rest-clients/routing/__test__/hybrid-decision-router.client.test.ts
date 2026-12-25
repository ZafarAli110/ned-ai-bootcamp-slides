import { describe, expect, test } from "bun:test";
import {
  HybridDecisionRouterClient,
  parseRouterJson,
} from "#rest-clients/routing/hybrid-decision-router.client";

describe("HybridDecisionRouterClient", () => {
  test("Stage 0 fast-path handles presets and tracebacks without calling AI", async () => {
    let called = false;
    const router = new HybridDecisionRouterClient(
      {
        run: async () => {
          called = true;
          return {};
        },
      },
      "gw",
    );
    expect(
      await router.classifyAsync(
        "Explain this slide simply for a complete beginner.",
        "ReLU",
      ),
    ).toEqual({ tier: "easy", intent: "concept", source: "fast_path" });
    expect(
      await router.classifyAsync(
        "Traceback (most recent call last): ValueError",
        "Loop",
      ),
    ).toEqual({ tier: "complex", intent: "code_debug", source: "fast_path" });
    expect(called).toBe(false);
  });

  test("Stage 1 parses Granite Micro JSON and upgrades code_debug", () => {
    const parsed = parseRouterJson(
      '```json\n{"tier":"easy","intent":"code_debug"}\n```',
    );
    expect(parsed).toEqual({
      tier: "complex",
      intent: "code_debug",
      source: "granite_micro",
    });
    const offTopic = parseRouterJson(
      '{"tier":"off_topic","intent":"off_topic"}',
    );
    expect(offTopic).toEqual({
      tier: "easy",
      intent: "off_topic",
      source: "granite_micro",
    });
  });

  test("Stage 2 falls back cleanly to rules when Granite throws", async () => {
    const router = new HybridDecisionRouterClient(
      {
        run: async () => {
          throw new Error("timeout");
        },
      },
      "gw",
    );
    const decision = await router.classifyAsync("What is a tensor?", "Tensors");
    expect(decision).toEqual({
      tier: "easy",
      intent: "concept",
      source: "rule_fallback",
    });
  });

  test("Course and slide navigation questions override false off_topic from router", async () => {
    const router = new HybridDecisionRouterClient(
      {
        run: async () => ({
          response: '{"tier":"easy","intent":"off_topic"}',
        }),
      },
      "gw",
    );
    const decision = await router.classifyAsync(
      "what is the next slide?",
      "Data leakage",
    );
    expect(decision.intent).not.toBe("off_topic");
    expect(decision).toEqual({
      tier: "easy",
      intent: "concept",
      source: "rule_fallback",
    });
  });

  test("Course concepts and corrections override false off_topic from router", async () => {
    const router = new HybridDecisionRouterClient(
      {
        run: async () => ({
          response: '{"tier":"easy","intent":"off_topic"}',
        }),
      },
      "gw",
    );
    const correction = await router.classifyAsync(
      "I asked regarding neural networks and not data leakage?",
      "Data leakage",
    );
    expect(correction.intent).not.toBe("off_topic");
    const weather = await router.classifyAsync(
      "What is the weather in Karachi today?",
      "Data leakage",
    );
    expect(weather.intent).toBe("off_topic");
  });

  test("General dev questions (git) stay on-topic and pasted errors fast-path to complex code_debug", async () => {
    const router = new HybridDecisionRouterClient(
      {
        run: async () => ({
          response: '{"tier":"easy","intent":"off_topic"}',
        }),
      },
      "gw",
    );
    const gitRes = await router.classifyAsync(
      "how do I undo my last git commit?",
      "Data leakage",
    );
    expect(gitRes.intent).not.toBe("off_topic");

    const errRes = await router.classifyAsync(
      "ModuleNotFoundError: No module named 'pandas'",
      "Data leakage",
    );
    expect(errRes).toEqual({
      tier: "complex",
      intent: "code_debug",
      source: "fast_path",
    });
  });

  test("Classifies deep-dive requests as complex concept_deep_dive on fast path before Granite", async () => {
    let called = false;
    const router = new HybridDecisionRouterClient(
      {
        run: async () => {
          called = true;
          return { response: '{"tier":"easy","intent":"concept"}' };
        },
      },
      "gw",
    );
    const decision = await router.classifyAsync(
      "Give me a deeper intuition for the previous concept with concrete examples and curated resources.",
      "Activation functions",
    );
    expect(decision).toEqual({
      tier: "complex",
      intent: "concept_deep_dive",
      source: "fast_path",
    });
    expect(called).toBe(false);
    expect(
      parseRouterJson('{"tier":"easy","intent":"concept_deep_dive"}'),
    ).toEqual({
      tier: "complex",
      intent: "concept_deep_dive",
      source: "granite_micro",
    });
  });
});

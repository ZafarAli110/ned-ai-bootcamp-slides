import { describe, expect, test } from "bun:test";
import type { IAiProviderSlot } from "#business-logic-abstractions/rest-clients/ai-provider.interface";
import { buildSystemPrompt } from "#business-logic/policies/prompt.policy";
import { selectProviderOrder } from "#business-logic/policies/provider-cascade.policy";

const makeSlot = (
  provider: IAiProviderSlot["provider"],
  model: string,
): IAiProviderSlot => ({
  provider,
  model,
  runAsync: async () => ({ answer: "ok", model }),
});

const allSlots = [
  makeSlot("cloudflare", "@cf/google/gemma-4-26b-a4b-it"),
  makeSlot("google", "gemini-3.5-flash-lite"),
  makeSlot("google", "gemini-3.1-flash-lite"),
  makeSlot("google", "gemma-4-31b-it"),
  makeSlot("google", "gemma-4-26b-a4b-it"),
  makeSlot("groq", "qwen/qwen3.8-27b"),
  makeSlot("groq", "openai/gpt-oss-120b"),
  makeSlot("groq", "openai/gpt-oss-20b"),
  makeSlot("openrouter", "openrouter/free"),
  makeSlot("github", "openai/gpt-4.1-mini"),
];

describe("providerCascadePolicy", () => {
  test("Gemini Flash Lite leads, Google Gemma precedes Groq Qwen, and Qwen precedes other Groq models", () => {
    for (const tier of ["easy", "medium", "complex"] as const) {
      for (const overflow of [false, true]) {
        const ordered = selectProviderOrder(
          { tier, intent: "concept", source: "fast_path" },
          overflow,
          allSlots,
        );
        expect(ordered[0]?.model).toBe("gemini-3.1-flash-lite");
        expect(ordered[1]?.model).toBe("gemini-3.5-flash-lite");
        const expectedGemma =
          tier === "complex" || !overflow
            ? "gemma-4-31b-it"
            : "gemma-4-26b-a4b-it";
        const gemmaIndex = ordered.findIndex((m) => m.model === expectedGemma);
        const qwenIndex = ordered.findIndex(
          (m) => m.model === "qwen/qwen3.8-27b",
        );
        expect(gemmaIndex).toBeGreaterThan(-1);
        expect(gemmaIndex).toBeLessThan(qwenIndex);
        expect(ordered.filter((m) => m.provider === "groq")[0]?.model).toBe(
          "qwen/qwen3.8-27b",
        );
        expect(ordered.some((m) => m.provider === "github")).toBe(false);
        expect(ordered.at(-1)?.model).toBe("openrouter/free");
      }
    }
  });
  test("long follow-ups use Flash Lite when eligible", () => {
    expect(
      selectProviderOrder(
        { tier: "easy", intent: "concept", source: "fast_path" },
        false,
        allSlots.filter((s) => s.model !== "gemini-3.1-flash-lite"),
        true,
      )[0]?.model,
    ).toBe("gemini-3.5-flash-lite");
  });
  test("unknown and paid routes never run", () => {
    expect(
      selectProviderOrder(
        { tier: "medium", intent: "math", source: "fast_path" },
        false,
        [
          makeSlot("google", "unknown"),
          makeSlot("mistral", "paid"),
          makeSlot("openrouter", "paid"),
          makeSlot("github", "old"),
          makeSlot("nvidia", "other"),
        ],
      ),
    ).toEqual([]);
  });
  test("homework_fishing injects guided step-by-step TODO teaching prompt", () => {
    const prompt = buildSystemPrompt({
      tier: "medium",
      intent: "homework_fishing",
      source: "granite_micro",
    });
    expect(prompt).toContain("one step with plain-English comments");
    expect(prompt).toContain("Do not dump an entire multi-file submission");
  });
});

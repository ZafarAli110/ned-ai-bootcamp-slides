// Offline capacity model. No HTTP requests or credentials. This estimates only
// generation budgets, not uptime, response quality or real provider latency.
import { strict as assert } from "node:assert";
import { selectProviderOrder } from "../src/business-logic/policies/provider-cascade.policy";
import { makeSqliteDoState } from "../src/test-setup/sqlite-durable-object";
import {
  resolveConversation,
  packPrompt,
} from "../src/business-logic/policies/conversation.policy";
import { BgeRepoRetrieverClient } from "../src/rest-clients/retrieval/bge-repo-retriever.client";
import {
  estimateTokens,
  reserve,
} from "../src/persistence/durable-objects/provider-budget";
import { TutorGate } from "../src/persistence/durable-objects/tutor-gate.durable-object";
import type { IAiProviderSlot } from "../src/business-logic-abstractions/rest-clients/ai-provider.interface";

const mock = (
  provider: IAiProviderSlot["provider"],
  model: string,
): IAiProviderSlot => ({
  provider,
  model,
  runAsync: async () => {
    throw new Error("simulation only");
  },
});
const slots = [
  mock("openrouter", "openrouter/free"),
  mock("google", "gemini-3.5-flash-lite"),
  mock("google", "gemini-3.1-flash-lite"),
  mock("groq", "qwen/qwen3.8-27b"),
  mock("groq", "openai/gpt-oss-120b"),
  mock("groq", "openai/gpt-oss-20b"),
  mock("cloudflare", "@cf/google/gemma-4-26b-a4b-it"),
];
const search = new BgeRepoRetrieverClient(null, null, 3);
const samples = await Promise.all(
  [
    ["Explain neural networks", ""],
    ["Explain this slide simply for a complete beginner.", ""],
    ["How do I split the training data in pandas?", ""],
    [
      "Can you explain it for complete beginner and with visuals?",
      "Question: Explain neural networks\nAnswer: A neural network learns by adjusting weights.",
    ],
    ["How do I calculate mean squared error?", ""],
    [
      "Why is it useful?",
      "Question: What is regression?\nAnswer: A regression model predicts a number. ".repeat(
        90,
      ),
    ],
  ].map(async ([question, context], index) => {
    const resolved = resolveConversation({
      question: question!,
      context,
      slideTitle: "Data leakage at checkout",
      slideText: "Which details were known when the customer ordered?",
      slideId: "checkout",
      deckTitle: "Module 3",
      webSearch: false,
      softOverflow: false,
    });
    const matches = await search.retrieveAsync(resolved.lookup);
    const hard = index === 4;
    const decision = {
      tier: hard ? "complex" : "medium",
      intent: hard ? "math" : "concept",
      source: "fast_path",
    } as const;
    const sizes = new Map(
      slots.map((slot) => [
        slot,
        estimateTokens(
          JSON.stringify(
            packPrompt(resolved, decision, slot, matches, "").messages,
          ),
        ),
      ]),
    );
    return { decision, sizes, hard, long: (context?.length ?? 0) > 5600 };
  }),
);
console.log(
  "Estimated input tokens by example across routes",
  samples.map(({ sizes }) => [
    Math.min(...sizes.values()),
    Math.max(...sizes.values()),
  ]),
);
const students = 60;
for (const perStudent of [100, 200]) {
  const total = students * perStudent;
  for (const google of [false, true]) {
    for (const tokens of [2400, 0]) {
      const { state, db } = makeSqliteDoState();
      const gate = new TutorGate(state, {});
      assert.ok(gate);
      const available = slots.filter((s) => google || s.provider !== "google");
      let generated = 0;
      let reused = 0;
      for (let i = 0; i < total; i++) {
        // Hypothesis: 30% course guide or shared hits evenly spread across 7 teaching hours.
        if (i % 10 < 3) {
          reused++;
          continue;
        }
        const now = Math.floor((i * 420 * 60000) / total);
        const { decision, sizes, hard, long } =
          samples[(i - reused) % samples.length]!;
        const ordered = selectProviderOrder(
          decision,
          Math.floor((i - reused) / students) >= 160,
          available,
          long,
        );
        if (long)
          reserve(
            state.storage.sql,
            { key: "cloudflare:granite", tokens: 400, output: 50 },
            now,
          );
        reserve(
          state.storage.sql,
          { key: "cloudflare:bge-reranker", tokens: 900, output: 0 },
          now,
        );
        if (
          ordered.some((s) =>
            reserve(
              state.storage.sql,
              {
                key: s.provider + ":" + s.model,
                tokens: tokens || sizes.get(s)!,
                output: s.provider === "groq" ? 768 : hard ? 1536 : 1024,
              },
              now,
            ),
          )
        )
          generated++;
      }
      console.log({
        google,
        perStudent,
        tokens: tokens || "examples",
        total,
        reused,
        generated,
        needsFallback: total - reused - generated,
      });
      db.close();
    }
  }
}

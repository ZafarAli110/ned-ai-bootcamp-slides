import type { IAiProviderSlot } from "#business-logic-abstractions/rest-clients/ai-provider.interface";
import type { RoutingDecision } from "#business-logic-abstractions/rest-clients/decision-router.interface";

// Limits are shared across the class, not per student. Only these exact routes
// may receive prompts. Google and Groq must also use unbilled accounts.
export const qwen = "groq:qwen/qwen3.8-27b";
const small = "google:gemma-4-26b-a4b-it";
const large = "google:gemma-4-31b-it";
const flash = "google:gemini-3.5-flash-lite";
const alternate = "google:gemini-3.1-flash-lite";
const cloud = "cloudflare:@cf/google/gemma-4-26b-a4b-it";
const reasoning = "groq:openai/gpt-oss-120b";
const fast = "groq:openai/gpt-oss-20b";
const backup = "openrouter:openrouter/free";

export function selectProviderOrder(
  decision: RoutingDecision,
  overflow: boolean,
  available: IAiProviderSlot[],
  longChat = false,
): IAiProviderSlot[] {
  if (available[0]?.provider === "local") return [available[0]];
  const complex =
    decision.tier === "complex" ||
    ["math", "code_debug", "concept_deep_dive"].includes(decision.intent);
  const priority = complex
    ? [alternate, flash, large, qwen, reasoning, small, cloud, fast, backup]
    : overflow
      ? [alternate, flash, small, qwen, large, cloud, fast, reasoning, backup]
      : [alternate, flash, large, small, qwen, cloud, fast, reasoning, backup];
  const slots = new Map(
    available.map((slot) => [slot.provider + ":" + slot.model, slot]),
  );
  return [
    ...new Set(longChat ? [alternate, flash, ...priority] : priority),
  ].flatMap((key) => {
    const slot = slots.get(key);
    return slot ? [slot] : [];
  });
}

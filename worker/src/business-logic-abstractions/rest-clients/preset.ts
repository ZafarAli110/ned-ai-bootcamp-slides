import type { RoutingDecision } from "#business-logic-abstractions/rest-clients/decision-router.interface";
export function presetDecision(question: string): RoutingDecision | null {
  const q = question.trim();
  const lower = q.toLowerCase();
  if (lower === "explain this slide simply for a complete beginner.") {
    return { tier: "easy", intent: "concept", source: "fast_path" };
  }
  if (lower === "walk through the math or code on this slide step by step.") {
    return { tier: "complex", intent: "concept", source: "fast_path" };
  }
  if (lower === "what is one common beginner mistake on this slide?") {
    return { tier: "medium", intent: "concept", source: "fast_path" };
  }
  return null;
}

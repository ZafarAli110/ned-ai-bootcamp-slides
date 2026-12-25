// Both the deck and Worker recognize these as continuations of a conversation.
export const tutorActions = {
  Explain:
    "Explain the previous answer in simpler words using the same example.",
  Steps:
    "Walk me through the previous example step by step. Show how each result was obtained.",
  Pitfalls:
    "What beginner mistake should I avoid in the previous example? Show how to spot it.",
  Visualize: "Show the previous example visually with labels and units.",
  Python:
    "Show the previous example in beginner-friendly Python with comments and expected output.",
  DeepDive:
    "Give me a deeper intuition for the previous concept with concrete examples and curated resources.",
};
export function tutorAction(question: string) {
  return (Object.keys(tutorActions) as (keyof typeof tutorActions)[]).find(
    (key) => tutorActions[key] === question,
  );
}

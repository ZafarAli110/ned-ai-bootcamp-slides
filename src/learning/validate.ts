import bank from "../../worker/src/dto/learning.json";

// The Worker scores the same versioned items that the standalone decks display.
export function validateLearning(slug: string, slideIds: Set<string>) {
  const unique = (values: string[]) => values.length === new Set(values).size;
  if (
    !unique(bank.questions.map((q) => q.questionId)) ||
    !unique(bank.topics.map((t) => t.id)) ||
    !unique(bank.resources.map((r) => r.id))
  )
    throw Error("Duplicate revision content ID");
  const mapped = new Set<string>();
  for (const resource of bank.resources) {
    if (!/^week[0-9]+\/[\w/]+\.py$/.test(resource.path))
      throw Error("Invalid course reference " + resource.id);
  }
  for (const topic of bank.topics) {
    if (
      !/^module-\d+-day-\d+$/.test(topic.deck) ||
      !topic.slides.length ||
      !bank.resources.some((r) => r.id === topic.resource)
    )
      throw Error("Invalid topic " + topic.id);
    const items = bank.questions.filter((q) => q.topicId === topic.id);
    if (
      !items.some((q) => q.stage === "diagnostic") ||
      items.filter((q) => q.stage === "retest").length !== 1
    )
      throw Error("Missing check for " + topic.id);
    if (topic.deck !== slug) continue;
    for (const id of topic.slides) {
      if (!slideIds.has(id) || mapped.has(id))
        throw Error("Invalid or ambiguous slide " + slug + "/" + id);
      mapped.add(id);
    }
  }
  for (const q of bank.questions) {
    if (
      !bank.topics.some(
        (t) => t.id === q.topicId && t.resource === q.resourceId,
      ) ||
      q.reviewStatus !== "practice" ||
      !["diagnostic", "retest"].includes(q.stage) ||
      !unique(q.options.map((o) => o.id)) ||
      !unique(q.options.map((o) => o.text.trim())) ||
      !q.options.some((o) => o.id === q.correctOptionId)
    )
      throw Error("Invalid practice question " + q.questionId);
  }
}

import type { TutorAskResponseDto } from "#dto/tutor/tutor-ask-response.dto";

// Public decks only. A plan is advice, not an attendance or deadline policy.
const tasks = [
  "**Python** · Module 1, Day 1. Make a list of three ticket titles. Print each one, then put that loop in a function. Can you add a fourth ticket without changing the loop?",
  "**Build a small app** · Module 1, Day 2. Run Streamlit Todo. Add two tasks and explain why the first one stays visible after the second click. Then try the FastAPI Ticket Lab.",
  "**Work with tables** · Module 2, Day 1. Open Food Delivery Orders Cleaner. Count orders before and after cleaning. Should a missing rating erase a real sale?",
  "**Connect the steps** · Module 2, Day 2. Run Store ETL twice and compare the order counts. Then open NextWatch and explain how movies and ratings connect by movie ID.",
  "**Make a prediction** · Module 3, Day 1. Open Leakage Detective. Which details about a delivery are already known at checkout?",
  "**Check the model** · Module 3, Day 2. Open Messy Loan Pipeline. Test a city missing from training and describe what happens.",
];
export function catchUp(
  q: string,
  context = "",
): TutorAskResponseDto | undefined {
  if (
    /\b(?:module|week)s?\s*(?:[4-9]|[1-9]\d+)|\b(?:why|what) (?:is|are|does)\b/i.test(
      q,
    )
  )
    return;
  const prior = context.match(/^Topic: .+$/gm)?.at(-1);
  const continuing =
    prior?.startsWith("Topic: Catch-up ") &&
    /\b(minutes?|hours?|what next|already know|know python|new to python|beginner|where (?:to|do i) start|plan|schedule|today|weekend)\b/i.test(
      q,
    );
  const missed =
    /\b(missed|skipped|catch[ -]?up|behind|late joiner|joined (?:the bootcamp )?late|starting late|just joined|new to (?:the |this )?bootcamp)\b/i.test(
      q,
    );
  if (
    !continuing &&
    !(
      missed &&
      /\b(modules?|weeks?|bootcamp|classes?|lessons?|sessions?|course|joined|joiner|catch[ -]?up|fell behind|falling behind)\b/i.test(
        q,
      )
    )
  )
    return;
  const nums = q
    .toLowerCase()
    .replace(/\bone\b/g, "1")
    .replace(/\btwo\b/g, "2")
    .replace(/\bthree\b/g, "3");
  const first = nums.match(/first ([123]) (?:modules?|weeks?)/)?.[1];
  const explicit = [
    ...nums.matchAll(
      /(?:modules?|weeks?)\s*0?([123])\b(?:\s*(?:and|&|,|-)\s*0?([123])\b)?/g,
    ),
  ].flatMap((m) => m.slice(1).filter(Boolean));
  const modules = first
    ? "123".slice(0, Number(first))
    : explicit.length
      ? [...new Set(explicit)].join("")
      : continuing
        ? prior!.split(" ")[2]!
        : "12";
  if (!/^[123]{1,3}$/.test(modules)) return;
  const indices = tasks
    .map((_, i) => i)
    .filter((i) => modules.includes(String(1 + Math.floor(i / 2))));
  let start = indices[0]!;
  if (
    /\b(know|comfortable with|already learned|finished|completed) (?:the )?(?:basic )?python\b/i.test(
      q,
    ) &&
    start === 0
  )
    start = 1;
  if (continuing && /\b(?:finished|done|completed|what next)\b/i.test(q)) {
    const previous = Number(prior?.split(" ")[3] ?? 0);
    start = indices.find((i) => i > previous) ?? start;
  }
  const short = continuing || /\b(only|minutes?|today)\b/i.test(q);
  const plan = short ? [start] : indices.filter((i) => i >= start);
  return {
    answer: [
      "**Suggested catch-up plan**",
      "Keep attending the current class. Try one task at a time and skip any check you can already do without notes.",
      ...plan.map((i) => tasks[i]!),
      short
        ? "Try this first. Tell me what you see or paste the first error, leaving out personal information."
        : "Start with the first check today. What can you already do in Python, and how much time do you have before class?",
    ].join("\n\n"),
    topic: "Catch-up " + modules + " " + start,
    studyDays: plan.map((i) => i + 1),
    model: "Course guide",
    provider: "course",
    intent: "concept",
    slideRelevant: false,
    routeTier: "easy",
    routerSource: "fast_path",
    sources: [],
    usedWebSearch: false,
    cached: false,
    queuedMs: 0,
    quota: null,
  };
}

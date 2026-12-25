import { tutorAction } from "../../../../src/tutor-actions";
import type { TutorAskResponseDto } from "#dto/tutor/tutor-ask-response.dto";

// Reviewed Module 2 example. Leave custom data and open questions to the model.
export function edaGuide(
  question: string,
  topic?: string,
): TutorAskResponseDto | undefined {
  const action = tutorAction(question);
  const intro =
    /^(?:please )?(?:what (?:is|does)|what['’]s|explain|define|teach me|tell me about)?\s*(?:eda|exploratory data analysis)(?: stand for| mean| in simple words| for (?:a )?(?:complete )?beginners?| with an example)?[?.! ]*$/i.test(
      question.trim(),
    );
  if (!intro && !(action && topic === "Exploratory Data Analysis (EDA)"))
    return;
  const times = [20, 25, 20, 30, 90];
  const sorted = times.toSorted((a, b) => a - b);
  const total = times.reduce((sum, n) => sum + n, 0);
  const mean = total / times.length;
  const median = sorted[2]!;
  const chart = [
    "Delivery time in minutes",
    "Each # means 5 minutes",
    ...times.map(
      (n, i) => i + 1 + "  " + "#".repeat(n / 5).padEnd(18) + " " + n,
    ),
  ].join("\n");
  const replies = {
    intro: [
      "**How long does a typical food delivery take?** Imagine five Karachi orders took 20, 25, 20, 30 and 90 minutes. Before calculating anything, would you tell a customer to expect 25 minutes or 90?",
      "**EDA means Exploratory Data Analysis.** You ask questions about data, check what is missing or unusual, and use summaries and charts to discover patterns.",
      "```text\n" + chart + "\n```",
      "Four orders took 20 to 30 minutes. The **median** (middle time after sorting) is " +
        median +
        " minutes. The **mean** (all times added and divided by five) is " +
        mean +
        " minutes. The long delivery raises the mean.",
      "The 90 minutes could be a real delay or a typing error. What would you check before changing that row?",
    ].join("\n\n"),
    Steps: [
      "**EDA, one step at a time**",
      "1. **Ask a question.** What wait should a typical customer expect?",
      "2. **Inspect the rows.** All five times are present and measured in minutes. Check the 90-minute order against its pickup and delivery times.",
      "3. **Find the median.** Sort the times: " +
        sorted.join(", ") +
        ". Two values lie on either side of the middle time, " +
        median +
        " minutes.",
      "4. **Find the mean.** " +
        times.join(" + ") +
        " = " +
        total +
        " minutes. Divide by 5 orders to get " +
        mean +
        " minutes per order.",
      "5. **Interpret.** Four of five orders took at most 30 minutes. The median describes the middle delivery. The mean includes the full cost in time of the delay.",
      "\n**Your turn:** If the last delivery took 120 minutes instead of 90, which of the two summaries would change?",
    ].join("\n"),
    Explain:
      "Imagine five friends comparing delivery times. Four waited 20 to 30 minutes. One waited 90. A single average hides that story. **EDA** means looking at the records, asking questions and checking patterns before drawing conclusions. What would you ask the friend who waited 90 minutes?",
    Pitfalls:
      "**A common EDA mistake is deleting a surprising value immediately.** Check the 90-minute order against its timestamps. If the delay was real, deleting it hides a customer’s experience. If it was a typo, correct it using the original record. What if the timestamps are missing?",
    Visualize:
      "**Which delivery stands apart?**\n\n```text\n" +
      chart +
      "\n```\n\nOrder 5 took three times as long as order 4. A chart helps us spot the gap. It cannot tell us why. Which two times would you check?",
    Python:
      "**Explore the same five deliveries in Python**\n\n```python\nfrom statistics import mean, median\n\n# Each number is one delivery time in minutes.\nminutes = [" +
      times.join(", ") +
      "]\nprint(sorted(minutes))  # Put the shortest wait first.\nprint(median(minutes))  # Middle wait after sorting.\nprint(mean(minutes))    # Total time divided by order count.\n```\n\n**Expected output**\n```text\n[" +
      sorted.join(", ") +
      "]\n" +
      median +
      "\n" +
      mean +
      "\n```\n\nChange 90 to 120. Predict the new mean before running the code.",
    DeepDive:
      "**Deeper intuition: why mean and median tell different stories**\n\nMean adds every wait time (`185 / 5 = 37 min`), so one 90-minute outlier drags it up. Median sorts the list and picks the middle value (`25 min`), ignoring how extreme the top value is. That is why real delivery dashboards report both percentiles (p50/p90) and averages.\n\n**Further reading:** [Pandas: 10 minutes to pandas](https://pandas.pydata.org/docs/user_guide/10min.html) for `.describe()` and quantile checks.",
  };
  return {
    answer: replies[action ?? "intro"],
    topic: "Exploratory Data Analysis (EDA)",
    model: "Course guide",
    provider: "course",
    intent: "concept",
    slideRelevant: false,
    routeTier: "easy",
    routerSource: "fast_path",
    sources: ["slides/module-02-day-1#questions-first-eda"],
    usedWebSearch: false,
    cached: false,
    queuedMs: 0,
    quota: null,
  };
}

import { miniProjects } from "../../../../src/mini-projects";
import { miniEntries } from "../../mini-index";
import type { TutorAskResponseDto } from "#dto/tutor/tutor-ask-response.dto";

type Mini = (typeof miniProjects)[number][0];
// A first experiment and a smaller hint for each public starter.
const steps: Record<Mini, [string, string]> = {
  "Ticket Effort Estimator": [
    "Estimate the cost of one ticket. Create `week1/my_labs/lab1_estimator.py` and ask for hours with `input()`. Enter 2.5. What does `type(raw_hours)` show if you save the reply as raw_hours?",
    "On paper, price two hours at PKR 100 per hour. Which two inputs must be numbers for Python to do that calculation?",
  ],
  "CLI Ticket Tracker": [
    "Copy `week1/day1/10_ticket_tracker_combined.py` to `week1/my_labs/lab2_cli_tracker.py`. Run your copy, add one high-priority ticket and list it. How does the priority appear?",
    "Imagine two tickets with different priorities. Trace which one should survive a high-priority filter. What happens if the user types extra spaces?",
  ],
  "Persistent Ticket Store": [
    "Copy `week1/day1/13_oop_and_persistence.py` to `week1/my_labs/lab3_persistent_store.py` and run the copy. Look for the name of the JSON file printed after loading. Which ticket came back from disk?",
    "Trace one ticket from save() to load(). How can you check that both use the same file after a restart?",
  ],
  "FastAPI Ticket Lab": [
    "Your goal is to count tickets by status. From the repository root, open `week1/day2/07_ticket_tracker_reference` in a terminal with the Day 2 environment active. Run `python -m pytest -q test_api.py`. Do all six existing tests pass?",
    "Draw four boxes for total, open, in progress and done. Put two open tickets in your example and finish one. Which counts should change?",
  ],
  "Streamlit Todo": [
    "Build a list that survives button clicks. From `week1/day2/02_streamlit`, run `python -m streamlit run 06_todo_step1_add_list.py`. Add one task. What happens to it when you add another?",
    "Trace a button click from the top of the file. Which line could replace your existing tasks with an empty list?",
  ],
  "Smart Phone Finder": [
    "Open `normalize_matrix` in the linked file. To compare phones fairly, each numeric column gets its own scale. Imagine prices of 50, 100 and 150. Which price is halfway between the extremes?",
    "For one column, mark the smallest and largest values on a number line. How far is the middle price from the smallest?",
  ],
  "Food Delivery Orders Cleaner": [
    "Find `profile_raw` in the linked file. Before deleting rows, imagine a delivered order with no customer rating. Which parts of that order are still useful?",
    "Compare a blank rating with a rating of 9 out of 5. How would you count each case separately?",
  ],
  "YouTube Trending EDA": [
    "Find the starter bar chart in `main`. Look at the lowest label on its vertical axis. Do the bar heights give a fair picture of the numbers in the category summary?",
    "Sketch bars for 121,000 and 122,000, first starting at 120,000 and then at zero. Which picture shows the true size difference?",
  ],
  "Store ETL": [
    "Find `load` in the linked file. It writes cleaned orders to a database. Imagine running the same two orders twice. How many rows should remain if the store counts each order once?",
    "Look for `if_exists` in the orders write. What would happen on a second run if the database kept the old rows and added the new ones?",
  ],
  "Leakage Detective": [
    "Imagine predicting delivery time as the customer checks out. In `run_audit`, find a piece of information that only becomes known later. When could the restaurant first measure it?",
    "Draw a timeline from checkout to delivery. Which side of checkout does the actual cooking time belong on?",
  ],
  "Student Exam Score Predictor": [
    "Find `train_and_compare`. We want to estimate a score from study hours. Pick one row and separate what you know before the exam from what you want to predict. Which value must stay hidden?",
    "Imagine a student whose score you have never seen. Which students should be allowed to influence the values you learn during training?",
  ],
  "Student Pass/Fail Predictor": [
    "Find `apply_cutoff`. The model estimates a chance of passing, and a cutoff is the minimum chance we accept for a Pass prediction. With a cutoff of 0.5, what would you predict for 0.6?",
    "Draw a number line from 0 to 1. Mark the chance and then the cutoff. Which one moves when you change the decision rule?",
  ],
  "Loan Approval Predictor": [
    "In the loan app, keep income and credit score fixed. Move just the approval cutoff, the minimum chance required for approval. Which changes first, the predicted chance or the decision?",
    "Draw three trees voting yes, yes and no. Which decision has more votes? Think about why one tree might disagree.",
  ],
  "Messy Loan Pipeline": [
    "Find `make_preprocessor` in the linked file. Imagine an application with a missing income and a known city. Which part of the function handles numbers and which handles text?",
    "Write down two city names seen during training and one new city. Which of the existing city columns would match the new name?",
  ],
  "Shopper Segmenter": [
    "Find `FEATURES`. Imagine a shopper spending PKR 13,000 a month with 14 orders in 90 days. Which number would dominate a distance calculation if you compared the raw values?",
    "Change spending by PKR 100 and orders by 2. Would switching from rupees to thousands of rupees change which gap looks bigger?",
  ],
  "Saved Pipeline and Fairness Audit": [
    "Find `train_save_and_audit`. Recall measures how many truly late orders we caught out of all truly late orders. If a zone had five late orders and we spotted four, what fraction did we catch?",
    "Make separate rows for North and South. In each, count actual late orders and those correctly flagged. Which zone misses a larger share?",
  ],
};
export function wantsSubmission(q: string) {
  if (
    /\b(?:without|avoid|don['’]?t|do not|no)\s+(?:(?:give|giving|show|showing|write|writing)\s+)?(?:me\s+)?(?:the |a )?(?:full|complete|finished|solution|answer)/i.test(
      q,
    )
  )
    return false;
  return /\b(?:ready[ -]to[ -]submit|copy[ -](?:and[ -])?paste|(?:full|complete|entire|finished|final|working)\s+(?:\w+\s+){0,2}(?:answers?|solutions?|code|files?|scripts?|implementation|submission)|(?:do|finish|solve|complete|write) (?:it|this|everything|the (?:project|lab|assignment)) for me|(?:give|send|show) me (?:the )?(?:solution|answer))\b/i.test(
    q,
  );
}
export function miniCoach(
  project: string | undefined,
  q: string,
  reason?: "offline" | "oversized",
): TutorAskResponseDto | undefined {
  const name = miniProjects.find(([title]) => title === project)?.[0];
  if (!name) return;
  const start =
    q === `Walk me through the ${name} mini-project. Where should I start?`;
  if (!reason && !start && !wantsSubmission(q)) return;
  const file = miniEntries.find((m) => m.title === name)!.path;
  const lead =
    reason === "offline"
      ? "Live AI is unavailable. Try this check while you wait."
      : reason
        ? "Let’s work through one check at a time."
        : start
          ? "Step 1"
          : "I can help you build your own submission. Try this small check and send me your attempt.";
  return {
    answer: `**${name}**\n\n${lead}\n\n${steps[name][start ? 0 : 1]}`,
    topic: name,
    projectFiles: [file],
    model: "Project coach",
    provider: "course",
    intent: start || reason ? "concept" : "homework_fishing",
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

// Count across separate blocks, including an unfinished final block.
export function largeImplementation(answer: string) {
  let fenced = false;
  let count = 0;
  for (const line of answer.split("\n")) {
    if (/^\s*(?:```|~~~)/.test(line)) {
      fenced = !fenced;
      continue;
    }
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (
      fenced ||
      /^\s*(?:def |class |import |from \w+ import |return |\w+\s*=|print\()/.test(
        line,
      )
    )
      count++;
  }
  return count > 5;
}

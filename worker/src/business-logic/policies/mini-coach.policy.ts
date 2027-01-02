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
    "The unchanged example writes sample_data/oop_tickets.json. The lab asks for my_labs/data/tickets.json. Trace one ticket from save() to load(). How can you check that both use the same file after a restart?",
  ],
  "FastAPI Ticket Lab": [
    "Your goal is to count tickets by status. From the repository root, open `week1/day2/07_ticket_tracker_reference` in a terminal with the Day 2 environment active. Run `python -m pytest -q test_api.py`. Do all six existing tests pass?",
    "Draw four boxes for total, open, in progress and done. Put two open tickets in your example and finish one. Which counts should change?",
  ],
  "Streamlit Todo": [
    "Build a list that survives button clicks. From `week1/day2/02_streamlit`, run `python -m streamlit run 06_todo_step1_add_list.py`. Add one task. What happens to it when you add another?",
    "Streamlit runs your file again on every click. Check where you first create the list in session state, the place that keeps values between clicks. Which line could replace your existing tasks with an empty list?",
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
    "A bar shows size by its length. Sketch bars for 121,000 and 122,000, first starting at 120,000 and then at zero. Which picture shows the true size difference?",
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
    "Imagine three trees giving approval chances of 20%, 60% and 70%. Add those percentages and divide by three. How does that average compare with the approval cutoff?",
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
  "Handwritten Digit Classifier": [
    "Find `DigitMLP` in the linked file. A 28 by 28 grayscale digit enters as 784 pixel values and leaves as 10 raw scores. Why do we pass those raw logits directly to `CrossEntropyLoss` instead of applying softmax first?",
    "Check the 5-line training step in `main`. What happens to the gradients if you forget `optimizer.zero_grad()` before `loss.backward()`?",
  ],
  "Controlled MNIST Experiments": [
    "Find `configurations` in `main`. We run baseline, dropout_only and weight_decay_only on the exact same train/validation split. Why do we reset `torch.manual_seed(42)` before each run?",
    "Compare training loss and validation loss across epochs. If training loss keeps dropping while validation loss starts rising, what is happening?",
  ],
  "CIFAR-10 Transfer Learning": [
    "Find where `resnet18(weights=weights)` is loaded in `main`. Why do we freeze the pretrained backbone (`requires_grad = False`) before training our new 10-class `model.fc` layer?",
    "Check `training_transform` vs `evaluation_transform`. Why do we apply `RandomHorizontalFlip` only to training images and never to validation or test images?",
  ],
  "Ghost-text Autocomplete": [
    "Run `train.py` and launch `app.py` to compare Prefix lookup, N-gram counts and Tiny GRU on the same phrase. Which engine handles a prompt it has not seen verbatim?",
    "Check how `temperature`, `top_k` and `top_p` change the next-token probabilities. Does raising temperature add new knowledge to the model or only change sampling variety?",
  ],
  "Reply Budget Simulator": [
    "Inspect how `max_tokens` caps output length without shortening the prompt. When a reply hits that cap, what `finish_reason` do you see compared to a normal ending?",
    'Compare a reply that ends with `"stop"` against one cut off with `"length"`. Which field tells you the model ran out of output budget?',
  ],
  "CLI Support Chatbot": [
    "Trace how the `messages` list grows with each turn. Why does the model forget earlier details if you omit previous messages on the next request?",
    "Check which index holds the system role message as turns are appended. Does it stay at index `0`?",
  ],
  "Prompt Comparison Runner": [
    "Keep `cases.json` fixed while comparing `v1.txt` against `v2.txt`. Why should you inspect individual case failures instead of looking only at one average score?",
    "Pick one failing row from the comparison. Which rule in `v2.txt` could clarify that case without breaking the rows that already pass?",
  ],
  "Structured Ticket Checker": [
    'Try passing an extra key or a quoted string boolean like `"true"` to the Pydantic model. Why should strict schema validation reject both before downstream code runs?',
    "Check where `requires_human_review` is assigned. Why should Python compute that flag deterministically instead of trusting the LLM to set it?",
  ],
  "Ticket Search CLI": [
    "Run `02_mini_ticket_search.py` and pick hint 1. Which tickets come back from `tickets.csv`, and why does cosine similarity score them higher than a 5-star praise review?",
    "Look at how `search_tickets()` and `draft_support_reply()` split the work. Why do we pass only the Top K matched tickets to Local Qwen instead of the whole CSV?",
  ],
  "Structured Ticket Chain": [
    'Compare Case B under `Vague_Instructions` vs `Fixed_Instructions`. Which phrase caused Local Qwen to invent a delay when the message only said `"My biryani was cold."`?',
    'Even when Pydantic accepts `order_id="4827"`, why does `verify_ticket()` still need to compare it directly against `#4821` in the customer message?',
  ],
  "Ticket API CLI": [
    "Run `python week5/day2/03_ticket_api_app/cli.py` and pick option 3. Which scenario triggers HTTP `422`, and why does that prevent a call to Local Qwen?",
    "Check `start_api_if_needed()` in `cli.py`. Why does `cli.py` call `GET /health` first before launching `uvicorn api:app`?",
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
  const example = wantsSubmission(q) ? undefined : workedExample(name, q);
  if (!reason && !start && !example && !wantsSubmission(q)) return;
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
    answer:
      example ?? `**${name}**\n\n${lead}\n\n${steps[name][start ? 0 : 1]}`,
    topic: name,
    projectFiles: [file],
    model: "Project coach",
    provider: "course",
    intent: start || example || reason ? "concept" : "homework_fishing",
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

// Keep common beginner confusions grounded in the published starter, even
// when the relevant details are split across several retrieval passages.
const coachingNotes: Partial<Record<Mini, string>> = {
  "Persistent Ticket Store":
    "The unmodified copy prints sample_data/oop_tickets.json. Step 4 asks for my_labs/data/tickets.json from week1. Distinguish both paths explicitly for save/load questions. A ticket includes id, title, priority and status.",
  "FastAPI Ticket Lab":
    "The six baseline tests do not implement stats. To test an empty store, use _make_client(tmp_path) in test_api.py without creating tickets. GET /tickets/stats should return 200 and four zero counts once implemented. The SQL groups by status.",
  "Streamlit Todo":
    "A click reruns the script. Check that session_state.todos is initialized only once. Give a plain-language diagnostic without a code block.",
  "YouTube Trending EDA":
    "Bar lengths encode magnitude. Check the zero baseline first. Explain with two values and no code.",
  "Store ETL":
    "The supplied load() already uses if_exists='replace' on both tables. A rerun should leave 10 clean orders. Check row counts before assuming an append bug.",
  "Food Delivery Orders Cleaner":
    "Use order_total_pkr and delivery_rating. Missing ratings are allowed. A row count difference alone cannot establish how many dropped rows were valid.",
  "Loan Approval Predictor":
    "The app uses predict_proba. The forest averages the trees’ probabilities, then applies the cutoff. Counting majority labels is a different rule. Use three numeric probabilities for the same applicant.",
  "Saved Pipeline and Fairness Audit":
    "A pooled recall can hide a subgroup gap. This alone is not Simpson's paradox or proof of unfairness. Compare caught late orders over actual late orders per zone. Use small counts.",
};
export function coachingNote(path: string) {
  const name = miniProjects.find(([, file]) =>
    path.startsWith(file + "#L"),
  )?.[0];
  return name ? (coachingNotes[name] ?? "") : undefined;
}

// Use checked arithmetic for common comparisons, leaving students' own
// numbers and debugging questions for the live tutor.
function workedExample(name: Mini, q: string) {
  if (/\d[.%]|[0-9]{2}|error|debug|traceback/i.test(q)) return;
  if (
    name === "Loan Approval Predictor" &&
    /\b(?:three|3) trees\b/i.test(q) &&
    /\b(?:show|example|explain|why)\b/i.test(q)
  )
    return "Trees can disagree because they learn from different samples and can use different features. Imagine three trees estimating approval for the **same applicant**.\n\n1. Their estimates are 90%, 45% and 30%.\n2. The forest averages those chances. (90 + 45 + 30) ÷ 3 = 55%.\n3. At a 50% cutoff, the app predicts approval even though only one tree reaches 50%. This is why counting yes votes gives a different result.\n\nKeep the applicant fixed. What would happen at a 60% cutoff?";
  if (
    name === "Saved Pipeline and Fairness Audit" &&
    /\brecall\b/i.test(q) &&
    /\b(?:overall|north|south|zones?)\b/i.test(q) &&
    /\b(?:why|compare|example)\b/i.test(q) &&
    !/\d/.test(q)
  )
    return "A large zone can hide missed deliveries in a smaller one. **Recall** asks what fraction of truly late orders we caught.\n\nImagine these counts.\n\n1. North caught 9 of 9 late orders.\n2. South caught 0 of 1.\n3. Together that is 9 of 10, or 90%, even though South missed its only late order.\n\nIn the starter, Orders counts every order. For each zone, first count rows where actual_late is 1. How many of those also have pred_late equal to 1? One late order is too little evidence to judge a whole zone.";
}

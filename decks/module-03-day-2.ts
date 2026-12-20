import type { Deck, Slide } from "../src/types.ts";
import { bootcampOutlineSlides } from "./bootcamp-outline.ts";

import { chapterFive } from "./day2-chapter-five.ts";

export const deck: Deck = {
  title: "Module 3 · Day 2: Pipelines, K-Means, Responsible ML & DeliveryIQ",
  brand: "NED AI Bootcamp",
  footer: "Module 3 · Day 2 (Sunday) · Classes 3, 4 & 5",
  parts: [
    { id: "kickoff", title: "Kickoff" },
    { id: "class-3a", title: "3A · Pipelines & Tuning" },
    { id: "class-3b", title: "3B · K-Means" },
    { id: "class-4", title: "4 · Inference & Responsible ML" },
    { id: "class-5", title: "5 · DeliveryIQ Sprint" },
  ],
  interactions: "day2-interactions.ts",
  overview: "day2-roadmap",
  outline: "bootcamp-outline",
};

// Chapter 6 monthly PKR and 90-day orders, in the script's row order.
const shoppers = [[2500,2],[3000,3],[2800,2],[3500,4],[2200,1],
  [12000,14],[13500,16],[11500,12],[14000,15],[12800,13],
  [28000,6],[31000,5],[26500,7],[29500,6],[33000,4]] as const;
// Demo 2 output on standardized features, random_state=42.
const memberships = ["111110000011111","222220000011111","222220000013113","242420000013113"];
const shopperPlot = `<svg width="680" height="310" viewBox="0 0 680 310" role="img" aria-label="Monthly spending versus order counts for 15 shoppers" style="fill:var(--ink);font-size:18px">
  <text x="50" y="17">Orders in 90 days</text>
  ${[0,4,8,12,16].map(n=>`<path d="M50 ${242-13*n}h600" stroke="var(--rule)"/><text x="18" y="${248-13*n}">${n}</text>`).join("")}
  ${[0,10,20,30].map(n=>`<text x="${50+17*n}" y="269" text-anchor="middle">${n}</text>`).join("")}
  <text x="340" y="300" text-anchor="middle">Monthly spend (thousands of PKR)</text>
  ${memberships.map((labels,index)=>`<g data-groups="${index+2}" style="display:${index===1?"inline":"none"}">
    ${shoppers.map(([pay,count],i)=>`<circle cx="${50+17*pay/1000}" cy="${242-13*count}" r="5.5"
      data-label="${labels[i]}" aria-label="PKR ${pay}, ${count} orders, group ${labels[i]}"
      fill="var(--${["cyan2","coral","ink","blue","muted"][Number(labels[i])]})" stroke="var(--paper)"/>`).join("")}
    ${[[320,69,293,59],[510,116,525,154],[45,180,81,213],[539,230,575,184],[153,180,118,193]].slice(0,index+2).map(([x,y,x2,y2],n)=>
      `<path d="M${x} ${y} L${x2} ${y2}" stroke="var(--muted)"/><text x="${x}" y="${y}" dy="-5" font-weight="bold">G${n}</text>`).join("")}
    ${index===0?'<text x="52" y="180" font-weight="bold">G1</text>':""}
    </g>`).join("")}</svg>
  <div style="max-width:410px">Choose the number of groups<br><br>
  ${[2,3,4,5].map(k=>`<button data-k="${k}" aria-pressed="${k===3}">k = ${k}</button>`).join(" ")}
  <p aria-live="polite" data-group-key>G0 · 5 / G1 · 5 / G2 · 5</p>Each group label shows its shopper count.</div>`;

export const slides: Slide[] = [
  {
    id: "cover",
    part: "kickoff",
    layout: "cover",
    eyebrow: "PSEB / NED University · AI Engineering Bootcamp",
    title: "From raw data to DeliveryIQ",
    subtitle: "Prepare messy rows, discover groups with K-Means and build a delivery warning app that handles new orders.",
    kicker: "Sunday, 9:00 AM to 5:00 PM · Classes 3, 4 & 5",
    motto: "Prepare -> Fit -> Validate -> Ship",
    notes: "Welcome back for Day 2! Keep slides brisk so students have 225 minutes of hands-on coding today (including the 150-minute DeliveryIQ sprint).",
  },
  {
    id: "day2-roadmap",
    part: "kickoff",
    layout: "table",
    eyebrow: "Sunday Timetable",
    title: "Day 2 schedule (9:00 AM to 5:00 PM)",
    definition: "The morning labs prepare you to build and test DeliveryIQ in the afternoon.",
    columns: ["Time", "Class & Folder", "Hands-On Focus"],
    rows: [
      ["9:00 AM – 10:15 AM", "**Class 3A** (`05_features_pipelines_and_tuning/`)", "Imputing, encoding, scaling, `Pipeline`, `GridSearchCV`"],
      ["10:30 AM – 11:25 AM", "**Class 3B** (`06_kmeans_clustering/`)", "K-Means groups, scaling and choosing k"],
      ["11:25 AM – 1:00 PM", "**Class 4** (`07_inference_and_responsible_ml/`)", "`joblib`, Pydantic schema check, fairness, PII, drift, Model Card"],
      ["2:00 PM – 4:45 PM", "**Class 5 Sprint** (`08_deliveryiq_starter/`)", "Build, test and demo **DeliveryIQ** (break 3:00 PM – 3:15 PM)"],
    ],
    takeaway: "Breaks: 10:15 AM – 10:30 AM, **1:00 PM to 2:00 PM (lunch & prayer)**, 3:00 PM – 3:15 PM.",
    notes: "Highlight that every morning folder has 1 to 2 small basics scripts plus a short 20-minute lab.",
  },
  ...chapterFive,
  // ---------------- CLASS 3B ----------------
  {
    id: "shopper-question", part: "class-3b", layout: "table", eyebrow: "10:30 AM · Customer groups",
    title: "Can we group shoppers without an answer column?",
    definition: "The shop recorded monthly spending and orders from the last 90 days. Here are three of its 15 shoppers. Nobody assigned a shopper type.",
    columns: ["Shopper", "Monthly spending", "Orders in 90 days"],
    rows: [["S01", "PKR 2,500", "2"], ["S02", "PKR 3,000", "3"], ["S03", "PKR 2,800", "2"]],
    takeaway: "We know what each shopper did. We want to discover which shoppers have similar habits.",
    notes: "10:30 AM. Open 06_kmeans_clustering/01_kmeans_basics.py. Ask which two rows look closest, then show all 15 in the demo.",
  },
  {
    id: "shopper-groups", part: "class-3b", layout: "compare", eyebrow: "Two ways to learn",
    title: "What changes when we remove the answers?",
    definition: "A label is a recorded answer for one example. Whether we have labels changes the question we can ask.",
    leftTitle: "Supervised learning",
    left: ["Each application has a recorded loan decision.", "The model learns from inputs and answers.", "It predicts a decision for another row."],
    rightTitle: "Unsupervised learning",
    right: ["Each shopper has spending and order counts.", "We look for patterns in the inputs alone.", "A cluster is a group of similar rows."],
    takeaway: "**K-Means** makes k groups. We choose how many. Each group’s centre is the mean of its members in each column.",
    notes: "Ask what k = 2 means. It asks for two groups. It does not prove two natural groups exist.",
  },
  {
    id: "means-trace", part: "class-3b", layout: "sequence", eyebrow: "K-Means · By hand",
    title: "Where should the two centres move?",
    definition: "Try four shoppers with 1, 3, 8 and 10 orders in 90 days. Use just this one column so distance is the gap between two numbers.",
    steps: [
      {label:"Start", text:"Choose k = 2 groups. Start the centres at 1 and 8 orders."},
      {label:"Assign", text:"1 and 3 are closer to 1. The other two, 8 and 10, are closer to 8."},
      {label:"Average", text:"(1 + 3) ÷ 2 = 2. The other centre moves to (8 + 10) ÷ 2 = 9."},
      {label:"Repeat", text:"Compare with 2 and 9. Nobody switches groups, so we can stop."},
    ],
    takeaway: "Each centre is a group average, called a **centroid**. With two features, K-Means uses straight-line distance to find the nearest centre.",
    notes: "Ask for the new centres before reading the averages. The demo uses two columns and three groups.",
  },
  {
    id:"kmeans-code", part:"class-3b", layout:"code", eyebrow:"Class 3B · Demo 1",
    title:"Group shoppers by spending and order count", lang:"python", window:"01_kmeans_basics.py",
    code:[
      "X = SHOPPERS[FEATURES]  # monthly spend and orders",
      "scaled = StandardScaler().fit_transform(X)  # comparable units",
      "groups = KMeans(n_clusters=3, random_state=42,",
      '                n_init="auto")',
      "print(groups.fit_predict(scaled))",
    ],
    callout:"The first five shoppers get [2 2 2 2 2]. Group 2 is a name. Scaling changes the distances but leaves these 15 shoppers in the same groups.",
    notes:"Run Demo 1. Compare raw and scaled groups. Spending already separates these rows. K-Means minimizes the sum of squared distances to the centres.",
  },
  {
    id:"kmeans-choose-k", part:"class-3b", layout:"workshop", eyebrow:"Class 3B · Explore the 15 shoppers",
    title:"How many groups describe these shoppers?",
    question:"Each dot is one shopper. The model used standardized inputs. The chart shows original units so we can read the habits behind each group.",
    panelHtml:shopperPlot,
    conclusion:"At **k = 3**, five shoppers spend about PKR 12,760 each per month and average 14 orders in 90 days. At k = 4, which group splits?",
    notes:"Switch between 2, 3, 4 and 5. At four the high-spend group splits. These are fixed outputs of Demo 2. Is the extra distinction useful?",
  },
  {
    id:"elbow", part:"class-3b", layout:"table", eyebrow:"Class 3B · Demo 2",
    title:"How do we choose k (number of groups)?",
    definition:"Because there is no answer column `y`, we try `k = 2`, `3`, and `4` and inspect the group averages in plain PKR and orders.",
    columns:["k (groups)","What K-Means produces","Does it make business sense?"],
    rows:[["k = 2","Merges medium & high spenders into one bucket","Too broad: hides two very different habits"],
          ["k = 3","Budget (~2.8k/2), Frequent (~12.8k/14), High-Ticket (~29.6k/6)","Clean, distinct segments (best choice!)"],
          ["k = 4","Splits one small group into two near-identical halves","Too granular: no real business difference"]],
    takeaway:"Pick the `k` whose groups are clearly different and useful to the team. Remember: group IDs (`0, 1, 2`) are just names, not rankings.",
    notes:"Matches Demo 2 of 01_kmeans_basics.py directly. No inertia or silhouette formulas needed for beginners!",
  },
  {
    id:"lab-6", part:"class-3b", layout:"table", eyebrow:"11:05 AM to 11:25 AM · Lab 6",
    title:"Describe each group in everyday language",
    definition:"Demo 1 reports group averages in original PKR and order units. What do these 15 shoppers actually do?",
    columns:["Group","Shoppers","Mean monthly spend","Mean orders in 90 days"],
    rows:[["0","5","PKR 12,760","14"],["1","5","PKR 29,600","6"],["2","5","PKR 2,800","2"]],
    takeaway:"In `06_kmeans_clustering/lab6_shopper_clusters.md`, add days since last order. Recheck k, then name each group using the new averages.",
    notes:"Protect 20 minutes. Ask why high spending alone cannot establish loyalty. Update FEATURES and compare k = 2 to 5.",
  },
  // ---------------- CLASS 4 ----------------
  {
    id: "sec-4",
    part: "class-4",
    layout: "section",
    title: "Class 4: Persistence, Validation & Responsible ML",
    subtitle: "Save a fitted pipeline, reject bad inputs before prediction, and audit importance, drift, fairness and privacy.",
    notes: "Start at 11:25 AM. Open `week3/day2/07_inference_and_responsible_ml/`.",
  },
  {
    id: "joblib-pydantic",
    part: "class-4",
    layout: "code",
    eyebrow: "Class 4 · Safe Inference",
    title: "Why save with joblib & check inputs before .predict()?",
    lang: "python",
    window: "01_train_save_and_predict.py",
    code: [
      '# 1. Train ONCE, save FULL Pipeline (scaler + model together!):',
      'joblib.dump(pipe, "artifacts/loan_pipeline.joblib")',
      '',
      '# 2. In your web app/API, reload instantly (zero retraining!):',
      'reloaded = joblib.load("artifacts/loan_pipeline.joblib")',
      '',
      '# 3. Reject impossible inputs BEFORE calling .predict_proba():',
      'if row["income_k"] > 0 and 300 <= row["credit_score"] <= 850:',
      '    prob = reloaded.predict_proba(pd.DataFrame([row]))[0][1]',
    ],
    callout: "Saving to `.joblib` stores a read-only snapshot for predictions (retrain for v2). In Deep Learning (Module 4+), you can freeze early layers (`requires_grad=False`) and retrain only the last layers.",
    notes: "Run `01_train_save_and_predict.py`. Emphasize: never retrain on a user click, validate inputs before `.predict_proba()`, and keep `artifacts/` out of Git.",
  },
  {
    id: "importance-drift",
    part: "class-4",
    layout: "compare",
    eyebrow: "Class 4 · Monitoring & Explainability",
    title: "Feature importance & two kinds of drift",
    leftTitle: "Permutation importance",
    left: [
      "Shuffle ONE validation column at a time and measure score drop.",
      "Bigger drop means the model relied more on that feature.",
      "**Caveat:** Shows reliance, NOT real-world causation.",
    ],
    rightTitle: "Input drift vs Performance drift",
    right: [
      "**Input drift:** Live inputs shift (e.g. monsoon rain spikes). Visible immediately.",
      "**Performance drift:** Real error rises over time. Needs **delayed labels**.",
      "Log seeds, versions, and split specs for reproducibility.",
    ],
    takeaway: "Monitor input shifts right away; measure performance drift once actual outcomes arrive.",
    notes: "Run Demo 1 and Demo 3 in `02_responsible_ml_audit.py`.",
  },
  {
    id: "fairness-privacy",
    part: "class-4",
    layout: "explain",
    eyebrow: "Class 4 · Responsible ML",
    title: "Fairness, Privacy, Model Cards & When NOT to Use ML",
    definition: "A good overall score can hide uneven group errors or privacy risks.",
    points: [
      { label: "Subgroup fairness", text: "Check Recall/MAE per area, not just overall.", example: "67% overall recall can hide 100% North vs 33% South." },
      { label: "Privacy (drop PII)", text: "Remove names, phones, CNICs, and raw IDs before training." },
      { label: "When NOT to use ML", text: "Use plain `if/else` when an exact policy exists.", example: "Delivery fee (`distance × PKR 50`) needs a rule, not ML." },
      { label: "Model Cards", text: "Document use, data, metric, and limits in tracked `MODEL_CARD.md`." },
    ],
    takeaway: "Complete **Lab 7** (`07_inference_and_responsible_ml/lab7_inference_and_card.md`) before lunch (1:00 PM to 2:00 PM).",
    notes: "Run Demo 2 in `02_responsible_ml_audit.py`. Lunch and prayer break: 1:00 PM to 2:00 PM.",
  },
  {
    id: "algo-pros-cons",
    part: "class-4",
    layout: "table",
    eyebrow: "Module 3 Recap · Algorithm Trade-Offs",
    title: "Pros & cons of every algorithm we covered",
    definition: "Every algorithm trades off simplicity, speed, accuracy, and explainability.",
    columns: ["Algorithm", "Pros", "Cons"],
    rows: [
      ["**Linear Regression**", "Fast, readable weights & bias", "Straight lines only; sensitive to outliers"],
      ["**Logistic Regression**", "Fast, 0%–100% probabilities, easy cutoff tuning", "One straight boundary (fails on middle bands)"],
      ["**Decision Tree**", "Readable if/else rules; no scaling needed", "Overfits without `max_depth`; unstable"],
      ["**Random Forest**", "Strong accuracy; lowers single-tree overfitting", "Harder to explain (50+ trees); larger file"],
      ["**K-Means**", "Finds groups with no target `y`", "Must pick `k`; MUST scale features first"],
    ],
    takeaway: "No single algorithm wins everywhere: compare a simple baseline against a stronger model on the **same validation split**.",
    notes: "Recap all 5 Module 3 algorithms before students choose models in the Class 5 DeliveryIQ sprint.",
  },
  // ---------------- CLASS 5 ----------------
  {
    id: "sec-5",
    part: "class-5",
    layout: "section",
    title: "Class 5 TA Sprint: Build DeliveryIQ",
    subtitle: "150 minutes to assemble, test, audit and demo QuickBite's late-delivery warning app.",
    notes: "Resume at 2:00 PM sharp. Open `week3/day2/08_deliveryiq_starter/`.",
  },
  {
    id: "deliveryiq-files",
    part: "class-5",
    layout: "table",
    eyebrow: "Class 5 · 4-File Starter",
    title: "DeliveryIQ starter map: what to edit vs run",
    definition: "Everything lives in four clean Python files plus a tracked Model Card and pytest suite.",
    columns: ["File", "Your Task", "What It Does"],
    rows: [
      ["`pipeline.py`", "**TODO 1**", "Add 1 checkout-safe domain feature + `ColumnTransformer` + `Pipeline`"],
      ["`train.py`", "**TODO 2**", "Stratified 60/20/20 split, compare 4 models, save `deliveryiq_v1.joblib`"],
      ["`predict.py`", "**TODO 3**", "Pydantic `OrderInput` validation + fresh-process batch CSV scoring"],
      ["`app.py`", "**TODO 4**", "Streamlit UI: single order, threshold slider, CSV upload & Model Card"],
      ["`MODEL_CARD.md`", "**Edit**", "Record validation scores, cutoff trade-off, limitations & when not to use ML"],
    ],
    takeaway: "Run `pytest -q week3/day2/08_deliveryiq_starter/tests` at every checkpoint.",
    notes: "Walk through `08_deliveryiq_starter/README.md` so every student knows where each TODO lives.",
  },
  {
    id: "ta-gates",
    part: "class-5",
    layout: "sequence",
    eyebrow: "Class 5 · 150-Minute Sprint",
    title: "Four TA checkpoints (2:00 PM to 4:45 PM)",
    definition: "Afternoon break is 3:00 PM to 3:15 PM; live student demos run 4:45 PM to 5:00 PM.",
    steps: [
      { label: "Gate 1 (Min 30)", text: "Confirm checkout-safe features, rejected leaky columns, and stratified split." },
      { label: "Gate 2 (Min 60)", text: "Run `train.py`: beat `DummyClassifier`, save `artifacts/deliveryiq_v1.joblib`." },
      { label: "Gate 3 (Min 110)", text: "Run `predict.py` on `new_orders.csv`, verify Pydantic rejects bad rows, pass `pytest`." },
      { label: "Gate 4 (Min 150)", text: "Demo `streamlit run app.py`, show your cutoff trade-off & completed `MODEL_CARD.md`." },
    ],
    takeaway: "Keep `artifacts/*.joblib` out of Git; push clean code, tests and `MODEL_CARD.md`.",
    notes: "TAs check each gate without writing solutions for students.",
  },
  {
    id: "wrap-up",
    part: "class-5",
    layout: "checklist",
    eyebrow: "Module 3 Wrap-Up",
    title: "Can you explain your DeliveryIQ prediction?",
    items: [
      "Show one order. Which facts were available at checkout?",
      "Trace a missing value through the saved pipeline.",
      "Explain the warning threshold and one mistake it can produce.",
      "Name one limitation from your model card.",
    ],
    takeaway: "Next weekend we explore neural networks. Press **A** for the bootcamp outline or **O** for Sunday’s schedule.",
    notes: "Run 3 to 4 quick 2-minute student demos from 4:45 PM to 5:00 PM, then close Module 3!",
  },
  ...bootcampOutlineSlides,
];

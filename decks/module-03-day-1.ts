import type {Deck,Slide} from "../src/types.ts";
import {bootcampOutlineSlides} from "./bootcamp-outline.ts";

const route = [
  ["start","9:05 AM","AI landscape & project kickoff"],
  ["line","9:25 AM","Ch 1 · Foundations, parameters & splits"],
  ["cars","11:45 AM","Ch 2 · Linear regression & student scores"],
  ["warnings","2:00 PM","Ch 3 · Logistic Regression & Classification"],
  ["trees","3:15 PM","Ch 4 · Decision Trees & Random Forests"],
  ["exit","4:25 PM","Independent challenge"],
] as const;

export const deck:Deck={
  title:"Machine learning from first principles",brand:"NED AI Bootcamp",
  footer:"Module 3  ·  Saturday  /  O for chapters  ·  N for notes",
  parts:route.map(([id,time,title])=>({id,title:time+" · "+title})),
  overview:"chapters",outline:"bootcamp-outline",interactions:"day1/interactions.ts",
};

export const slides:Slide[]=[];
let part="start";

function page(id:string,title:string,question:string,panelHtml:string,conclusion:string,notes:string){
  slides.push({id,part,layout:"workshop",title,question,panelHtml,conclusion,notes,
    eyebrow:id==="chapters"?"Chapter index":"Module 03   /   Day 01     •     "+route.find(r=>r[0]===part)![2]});
}
function section(index:number,title:string,subtitle:string,notes:string){
  const [id,time,name]=route[index]!;
  part=id;
  slides.push({id,part,layout:"section",eyebrow:time+"   /   "+name,title,subtitle,notes});
}
const escape=(s:string)=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const table=(...rows:string[])=>"<table>"+rows.map((row,i)=>{
  const tag=i?"td":"th";
  return "<tr>"+row.split("|").map(c=>`<${tag}>${escape(c)}</${tag}>`).join("")+"</tr>";
}).join("")+"</table>";
const formula=(s:string,caption:string)=>`<div class="formula">${s}<small>${caption}</small></div>`;
const flow=(...steps:string[])=>'<div class="flow">'+steps.map(s=>{
  const [label,detail]=s.split("|");return `<div><b>${label}</b>${detail}</div>`;
}).join("")+'</div>';
const code=(s:string,result:string)=>`<pre>${escape(s)}</pre><div class="result"><b>OUTPUT</b>${escape(result)}</div>`;
const plot=(mode:string)=>`<svg data-plot="${mode}" viewBox="0 0 620 300" role="img" aria-label="Distance in kilometres across, minutes up"></svg>`;
const knobs=(mode:string)=>{
  const step=mode==="noisy"?"0.01":"0.5";
  return plot(mode)+`<div class="controls"><label>Weight · min/km <b data-w></b><input aria-label="Weight" type="range" min="0" max="5" step="${step}" value="1"></label><label>Bias · minutes <b data-b></b><input aria-label="Bias" type="range" min="0" max="14" step="${step}" value="6"></label><output></output><div><button data-fit>Fit line</button> <button data-reset>Reset</button></div></div>`;
};
function lab(id:string,time:string,name:string,intro:string,steps:string[],done:string,note:string){
  slides.push({id,part,layout:"demo",eyebrow:time+"   •   Your turn",title:name,subtitle:intro,
    steps:steps.map((text,i)=>({label:["Start","Try","Explain"][i]!,text})),rule:done,notes:note});
}
function orientation(id:string,title:string,question:string,panelHtml:string,conclusion:string,notes:string){
  slides.push({id,layout:"workshop",eyebrow:"Module 03   /   Machine learning",title,question,panelHtml,conclusion,notes});
}
type Schedule = [string,string][];
function agenda(id:string,day:string,morning:Schedule,afternoon:Schedule,notes:string){
  const block=(name:string,rows:Schedule)=>'<div><b>'+name+'</b>'+rows.map(([time,label])=>`<div><span>${time}</span>${label}</div>`).join("")+'</div>';
  orientation(id,day+" timetable","9:00 AM to 5:00 PM   ·   Includes guided demos, basics scripts and mini-projects.",
    '<div class="day-plan">'+block("Morning",morning)+block("Afternoon",afternoon)+'</div>',
    "**1:00 PM to 2:00 PM**   ·   Lunch and prayer break on both days.",notes);
}

const course="https://github.com/ZafarAli110/ned-ai-bootcamp";
const materials=course+"-slides";
const repoLinks=`<a href="${course}" target="_blank" rel="noopener">Bootcamp repository ↗</a><a href="${materials}" target="_blank" rel="noopener">Slides and Saturday labs ↗</a>`;

// ============================================================================
// OPENING & PROJECT KICKOFF (Slides 1 to 10)
// ============================================================================
slides.push({
  id:"module-intro",layout:"cover",eyebrow:"Module 03   /   Day 1 of 2   •   Saturday   ·   9:00 AM to 5:00 PM",
  title:"Machine learning",
  subtitle:"Machine learning is a branch of artificial intelligence in which computers learn patterns from data and use those patterns to make predictions or decisions about new cases.",
  kicker:"**Weekend project:** QuickBite, a Karachi food-delivery app (like Foodpanda), uses completed orders to estimate wait times and warn customers when an order may arrive late.",
  notes:"Read the definition first. Point out the data in the example, then the prediction. Keep the opening brisk so we reach Python early."
});

orientation("module-outline","What you’ll build this weekend","Every class builds one piece of **DeliveryIQ**, from your first 2-parameter model to a working app.",
  table("Day|Class|Focus|Mini-project",
    "Sat|1 · Foundations|Parameters, 80/20 & 60/20/20 splits, leakage|Leakage Detective",
    "Sat|2A · Regression|Multi-feature line, MAE/MSE/RMSE/R²|Student Score Predictor",
    "Sat|2B · Classification|Probabilities, confusion matrix, cutoffs|Pass/Fail & Spam Filter",
    "Sat|2C · Trees & Forests|If/else flowcharts, depth, Random Forest|Loan Approval",
    "Sun|3 to 5 · Production|Pipelines, K-Means, Joblib, Model Card|DeliveryIQ App"),
  "Saturday covers core ML and 4 algorithms; Sunday turns them into a production app.",
  "Point out how every chapter follows the Week 2 rhythm: concept -> small basics script -> mini-project.");

agenda("saturday-plan","Saturday",[
  ["9:00 AM – 9:25 AM","Overview, AI map & DeliveryIQ preview"],
  ["9:25 AM – 11:00 AM","Ch 1 · Parameters, .fit(), splits & leakage"],
  ["11:00 AM – 11:15 AM","Morning break"],
  ["11:15 AM – 11:45 AM","Mini-project 1 · Leakage Detective"],
  ["11:45 AM – 1:00 PM","Ch 2 · Student scores & regression metrics"]
],[
  ["2:00 PM – 3:00 PM","Ch 3 · Logistic Regression & Classification"],
  ["3:00 PM – 3:15 PM","Afternoon break"],
  ["3:15 PM – 4:25 PM","Ch 4 · Decision Trees & Random Forests"],
  ["4:25 PM – 4:55 PM","Review & blank-file challenge"],
  ["4:55 PM – 5:00 PM","Wrap-up and questions"]
],"Highlight the three breaks and protected coding time. Press O anytime to revisit this timetable.");

agenda("sunday-plan","Sunday",[
  ["9:00 AM – 10:15 AM","Ch 5 · Preprocessing, Pipelines & tuning"],
  ["10:15 AM – 10:30 AM","Morning break"],
  ["10:30 AM – 11:25 AM","Ch 6 · K-Means clustering"],
  ["11:25 AM – 1:00 PM","Ch 7 · Joblib, validation, drift & fairness"]
],[
  ["2:00 PM – 3:00 PM","DeliveryIQ · Build & compare models"],
  ["3:00 PM – 3:15 PM","Afternoon break"],
  ["3:15 PM – 4:45 PM","DeliveryIQ · Test, Model Card & Streamlit UI"],
  ["4:45 PM – 5:00 PM","Student demos and wrap-up"]
],"Explain that Sunday afternoon gives 150 minutes of protected build time for DeliveryIQ.");

orientation("project-brief","Our weekend project: QuickBite DeliveryIQ","About 22% of QuickBite orders arrive over 30 minutes late. Fixed if/else rules break when distance, rain, and kitchen load interact.",
  table("Requirement|What DeliveryIQ must do",
    "1 · Checkout risk|Predict late risk (> 30 min) at checkout using safe order clues",
    "2 · Ops control|Let support slide the warning cutoff to balance vouchers vs misses",
    "3 · Safe inference|Score one order or a CSV batch, rejecting invalid rows cleanly",
    "4 · Honest audit|Beat a baseline, check area errors and publish a Model Card"),
  "Fixed policy rules (`distance × PKR 50`) work for fees; **ML models** learn patterns from past orders when conditions vary.",
  "Contrast deterministic pricing (use if/else) with noisy late-delivery prediction (use ML).");

const c4Svg=`<svg viewBox="0 0 1080 300" style="width:1080px;height:300px" role="img" aria-label="C4 container diagram showing offline training producing a saved joblib pipeline and the live DeliveryIQ app loading it to score orders">
  <defs><marker id="c4a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1L10 5L0 9Z" fill="var(--cyan)"/></marker></defs>
  <rect x="8" y="8" width="1064" height="132" rx="12" fill="none" stroke="var(--rule)" stroke-dasharray="7 5" stroke-width="2"/>
  <text x="24" y="32" style="font:700 15px var(--mono);fill:var(--cyan2)">OFFLINE TRAINING (RUN ONCE TO LEARN PARAMETERS)</text>
  <rect x="24" y="48" width="270" height="76" rx="10" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2.5"/>
  <text x="159" y="80" text-anchor="middle" style="font:700 19px var(--sans);fill:var(--ink)">Historical Orders CSV</text>
  <text x="159" y="106" text-anchor="middle" style="font:400 15px var(--sans);fill:var(--muted)">Labeled orders · drop PII/leaks</text>
  <line x1="294" y1="86" x2="366" y2="86" stroke="var(--cyan)" stroke-width="3" marker-end="url(#c4a)"/>
  <rect x="372" y="48" width="330" height="76" rx="10" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2.5"/>
  <text x="537" y="80" text-anchor="middle" style="font:700 19px var(--sans);fill:var(--ink)">Training Pipeline (train.py)</text>
  <text x="537" y="106" text-anchor="middle" style="font:400 15px var(--sans);fill:var(--muted)">ColumnTransformer + Compare 4 Models</text>
  <line x1="702" y1="86" x2="774" y2="86" stroke="var(--cyan)" stroke-width="3" marker-end="url(#c4a)"/>
  <rect x="780" y="48" width="276" height="76" rx="10" fill="var(--panel)" stroke="var(--coral)" stroke-width="3"/>
  <text x="918" y="80" text-anchor="middle" style="font:700 19px var(--sans);fill:var(--ink)">deliveryiq.joblib</text>
  <text x="918" y="106" text-anchor="middle" style="font:400 15px var(--sans);fill:var(--muted)">Saved prep stats + model parameters</text>
  <rect x="8" y="158" width="1064" height="134" rx="12" fill="none" stroke="var(--rule)" stroke-dasharray="7 5" stroke-width="2"/>
  <text x="24" y="182" style="font:700 15px var(--mono);fill:var(--coral)">LIVE &amp; BATCH INFERENCE (REUSES FROZEN PARAMETERS)</text>
  <rect x="24" y="198" width="270" height="76" rx="10" fill="var(--panel)" stroke="var(--coral)" stroke-width="2.5"/>
  <text x="159" y="230" text-anchor="middle" style="font:700 19px var(--sans);fill:var(--ink)">QuickBite Ops / User</text>
  <text x="159" y="256" text-anchor="middle" style="font:400 15px var(--sans);fill:var(--muted)">Single checkout order or batch CSV</text>
  <line x1="294" y1="236" x2="366" y2="236" stroke="var(--cyan)" stroke-width="3" marker-end="url(#c4a)"/>
  <rect x="372" y="198" width="330" height="76" rx="10" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2.5"/>
  <text x="537" y="230" text-anchor="middle" style="font:700 19px var(--sans);fill:var(--ink)">DeliveryIQ App (app.py)</text>
  <text x="537" y="256" text-anchor="middle" style="font:400 15px var(--sans);fill:var(--muted)">Streamlit UI + Schema Validation</text>
  <line x1="702" y1="236" x2="774" y2="236" stroke="var(--cyan)" stroke-width="3" marker-end="url(#c4a)"/>
  <rect x="780" y="198" width="276" height="76" rx="10" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2.5"/>
  <text x="918" y="230" text-anchor="middle" style="font:700 19px var(--sans);fill:var(--ink)">Risk Score &amp; Audit</text>
  <text x="918" y="256" text-anchor="middle" style="font:400 15px var(--sans);fill:var(--muted)">Late %, warnings, errors, Model Card</text>
  <path d="M918 124V149H537V192" fill="none" stroke="var(--coral)" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#c4a)"/>
</svg>`;
orientation("project-c4","DeliveryIQ architecture (C4 container view)","Offline training learns parameters once and saves `deliveryiq.joblib`. The live app validates new orders and reloads that saved pipeline.",
  c4Svg,
  "You will build this entire workflow in **four clean Python files**: `pipeline.py`, `train.py`, `predict.py` and `app.py`.",
  "Walk the top lane (offline training) first, then the dashed arrow into live inference.");

slides.push({
  id:"demo-deliveryiq",part:"start",layout:"demo",eyebrow:"5-Minute Preview",
  title:"Live preview: DeliveryIQ (Sunday’s finish line)",
  subtitle:"Here is the working QuickBite late-delivery warning app you will assemble and demo in Sunday’s Class 5 sprint.",
  steps:[
    {label:"1. Score One Order",text:"Enter checkout clues (distance, items, prep estimate, rain, peak) to see the live late probability."},
    {label:"2. Tune Threshold",text:"Slide the cutoff from 0.50 to 0.35 and watch caught late orders vs false alarms update live."},
    {label:"3. Batch & Audit",text:"Upload new orders, watch an invalid row get rejected cleanly, and inspect the Model Card."},
  ],
  rule:"Now let’s take 5 minutes to map AI, Classical ML and famous algorithms before writing our first model.",
  notes:"Demo the 3 tabs in under 5 minutes, then move straight into the concise AI landscape."
});

page("landscape","AI, Machine Learning, Deep Learning & GenAI","Machine learning is a branch of AI that learns patterns from data. Deep learning stacks many neural layers and powers Generative AI and LLMs.",
  `<div class="ai-tree"><svg viewBox="0 0 1110 276" role="img" aria-label="AI includes rule-based systems and machine learning. Machine learning includes classical models and deep learning. Deep learning includes image networks and large language models.">
    <path d="M172 127H192V46H214 M192 127V188H214 M440 188H459V109H481 M459 188V230H481 M704 230H727V166H750 M727 230V242H750"/>
    ${[[4,95,168,"AI"],[214,14,226,"Rule-based AI"],[214,156,226,"Machine learning"],[481,77,223,"Classical ML"],[481,198,223,"Deep learning"],[750,134,352,"Image recognition networks"],[750,210,352,"Large language models"]].map(([x,y,w,t],i)=>`<g class="node-${i}"><rect x="${x}" y="${y}" width="${w}" height="64" rx="10"/><text x="${Number(x)+Number(w)/2}" y="${Number(y)+39}" text-anchor="middle">${t}</text></g>`).join("")}
  </svg></div>`,
  "**Classical ML** shines on tabular business data (smaller datasets, fast, inspectable). **Deep Learning / LLMs** come in Modules 4+.",
  "Keep this brisk (2 minutes). Contrast Rule-based AI (written rules), Classical ML (tabular features we choose), and Deep Learning (automatic feature learning from raw pixels/text).");

page("ml-algos","Classical ML types & famous algorithms","Classical ML has three learning styles: **Supervised** (labeled answers), **Unsupervised** (no answer column) and **Reinforcement** (rewards).",
  table("Category|Task|Algorithms we code in Module 3|Other famous algorithms",
    "Supervised|Regression (predict a number)|Linear Regression (Pizza, Student Scores)|Ridge / Lasso, XGBoost",
    "Supervised|Classification (predict a class)|Logistic Regression, Decision Trees, Random Forests|Naive Bayes, KNN, SVM",
    "Unsupervised|Clustering (discover groups)|K-Means (Sunday)|PCA, DBSCAN"),
  "Once you master scikit-learn’s `.fit()` and `.predict()` pattern on our core five algorithms, trying others is a one-line swap.",
  "Point out that Day 1 covers the four supervised algorithms and Day 2 adds pipelines, tuning, K-Means, Joblib and DeliveryIQ.");

page("hook-4b","One opening question: what does 4B mean?","You often see labels like 4B, 70B or 1T parameters next to AI models. Hold your guess for now: we will unlock it with a tiny model we build ourselves.",
  formula("4B   ·   8B   ·   70B   ·   1T","Is a parameter a line of code, a word, a fact or a number?"),
  "Plan: build a pizza-delivery model with just **two parameters** in Chapter 1, inspect both numbers in Python, and explain 4B.",
  "Take 15 seconds for quick guesses without confirming yet. Jump straight into Chapter 1.");

// ============================================================================
// CHAPTER 1 · ML FOUNDATIONS, PARAMETERS, SPLITS & LEAKAGE (Slides 11 to 26)
// ============================================================================
section(1,"Chapter 1 · Foundations, parameters & splits","Start with one QuickBite pizza shop, learn your first two parameters in Python, then scale to splits, baselines and leakage.","Keep momentum high: spend ~15 minutes on the pizza model before opening Python.");

page("fee","Written rule vs learned prediction","A pizza shop charges **PKR 50 per km** (4 km → PKR 200). That is a written rule. Predicting how long delivery takes is different.",
  table("4 km Order|Delivery charge (rule)|Conditions|Wait time",
    "D|PKR 200|Quiet afternoon|? minutes",
    "E|PKR 200|Busy kitchen|? minutes",
    "F|PKR 200|Heavy rain|? minutes"),
  "The shop sets the fee by policy. It cannot set traffic or kitchen queues, so we learn wait patterns from completed orders.",
  "Ask which order will take longest. Then move straight to predicting Order D from 3 earlier completed orders.");

page("first-prediction","Your turn · Predict the wait for Order D (4 km)","Assume quiet roads and a steady kitchen. Use three completed orders (A, B, C) to predict how long Order D (4 km) will wait.",
  '<div class="prediction-records">'+table("Order|Distance|Total wait from checkout","A|1 km|12 minutes","B|3 km|16 minutes","C|5 km|20 minutes","New order D|4 km|? minutes")+'</div>'+
  `<form class="prediction-form">
    <label for="wait-guess">Your prediction in minutes</label>
    <div><input id="wait-guess" type="number" min="0" step="any" required autocomplete="off"><button type="submit">Check answer</button></div>
    <output aria-live="polite">Say your answer aloud or type it here.</output>
    <button type="button" data-go="prediction-reveal">Reveal the reasoning →</button>
  </form>`,
  "Take 20 seconds. What pattern connects distance to wait time?",
  "Pause for students to commit to 18 before pressing right arrow. If someone says 8, remind them of kitchen preparation time.");

page("prediction-reveal","Did you predict 18 minutes?","If you did, **congratulations! You spotted a pattern in completed orders and used it to predict a new one.**",
  flow("Compare two orders|3 km took 16 min. 5 km took 20 min.","Find the pattern|+2 km added +4 min → 2 minutes per kilometre.","Predict 4 km|4 km is 1 km past 3 km: 16 + 2 = 18 minutes."),
  "A **model** is a representation of a pattern learned from data that we use to make predictions on new cases.",
  "Accept midpoint reasoning (halfway between 16 and 20) too. Now recover both numbers straight from the data.");

page("history","Recover both numbers from the data alone","Using only distances (`1, 3, 5` → avg `3 km`) and waits (`12, 16, 20` → avg `16 min`), we find both numbers straight from data:",
  table("Step|Calculation",
    "1 · Travel rate|rate = (16 − 12) ÷ (3 − 1) = 2 min/km",
    "2 · Starting wait (at 0 km)|avg(wait) − rate × avg(distance) = 16 − (2 × 3) = 10 min",
    "3 · Check 5 km|10 + (5 × 2) = 20 min (exact!)"),
  "Both numbers (**2** and **10**) came straight from data. Once you know the rate, `avg(wait) − rate × avg(distance)` shifts the line to match the data.",
  "Keep it in plain English here before introducing symbols w, b, x, y two slides later.");

page("parameters","What is a parameter?","A **parameter** is a number inside a model that is learned from data and kept inside the model to make predictions.",
  table("Number in our pizza shop|Value|Learned from data?|Role",
    "Travel rate|2 min/km|Yes · Parameter 1|Multiplies each kilometre",
    "Fixed wait|10 min|Yes · Parameter 2|Added to every order",
    "Order distance|4 km|No · Order input|Changes for each customer",
    "Delivery fee rate|PKR 50/km|No · Written rule|Set by shop policy"),
  "Our pizza model has **two parameters** (2 and 10). Inputs change per customer; parameters stay fixed inside the model.",
  "Read the definition aloud first. Ask why 4 km and PKR 50/km are NOT parameters.");

page("roles","The formula & ML vocabulary: ŷ = wx + b","Write `2 × distance + 10` as `ŷ = wx + b` (“y-hat equals w times x plus b”). Each symbol has one clear job.",
  table("Symbol|ML term|Maths name|In our 4 km order",
    "x|Input (feature value)|Variable|4 km (this order’s distance)",
    "w|Weight (Param 1)|Slope|2 min/km (rate per km)",
    "b|Bias (Param 2)|Intercept|10 min (starting wait at 0 km)",
    "ŷ|Prediction|Predicted y|18 min (checkout estimate)",
    "y|Target value|Actual y|Observed wait at arrival"),
  "In our pizza model, **bias** (`b = 10 min`) is the starting wait before travel. We call it bias because it shifts every prediction up from zero (a math offset, not unfairness).",
  "Walk row by row. Emphasize why it is called bias: it biases (shifts) the starting prediction away from 0 before any distance is added. Societal/fairness bias is a separate topic on Sunday.");

page("tune","Loss, fitting & training: drive the miss to zero","A **loss** measures how wrong predictions are. Drag weight (w) and bias (b) to shrink the total miss, then click **Fit line**.",
  knobs("tune"),
  "**Training** learns from examples. **Fitting** tunes parameters to lower loss. **Inference** reuses fixed parameters on new inputs. (Esc leaves slider.)",
  "Start at w=1, b=6. Ask which slider tilts the line (weight) and which shifts it up (bias). Watch Total miss hit 0.00 at w=2, b=10.");

page("billions","Payoff: from 2 parameters to a 4B LLM","A **feature** is a column (`distance_km`); an **input** is one order’s value (`4 km`). A linear model learns one weight per feature plus one bias.",
  table("Model|Features (columns)|Weights + bias|Parameters",
    "Pizza delivery (distance only)|1|1 + 1|2",
    "Student Score (3 study clues)|3|3 + 1|4",
    "DeliveryCheck (5 checkout clues)|5|5 + 1|6",
    "4B large language model|Millions of connections|Layered weights + biases|≈ 4,000,000,000"),
  "Our opening question is answered: **B stands for billion** (~4 billion learned parameters). Adding more orders changes inputs, not feature count.",
  "Point out feature (column) vs input (one order's value). Ask if adding 1,000 more pizza orders adds 1,000 parameters. No, a 1-feature line still has only 2 parameters.");

page("first-fit","Your first .fit() in Python","Scikit-learn expects a **2D table X** (rows × columns) and a **1D target y**. Trailing underscores (`coef_`, `intercept_`) mark learned parameters.",
  code(`from sklearn.linear_model import LinearRegression

X = [[1], [3], [5]]  # 2D: 3 orders x 1 feature (km)
y = [12, 16, 20]     # 1D: 3 recorded waits (minutes)
model = LinearRegression()
model.fit(X, y)      # learn w and b from data
# coef_ = learned coefficients (weights); [0] = 1st feature
print(model.coef_[0].round(2), model.intercept_.round(2))
print(model.predict([[4], [6], [8]]))`,"2.0  10.0\n[18. 22. 26.]"),
  "Run `01_first_model_and_parameters.py` (press O for repo links). Note: 6 km and 8 km are **extrapolation**.",
  "Point out double brackets [[4]] for a single new order. Have students run Demo 1 & Demo 2 right now (5–10 min).");

page("noisy","When real-world noise breaks the perfect line","Add two noisy orders: 3 km took 19 min (rain) and 5 km took 18 min. **MSE** (Mean Squared Error) averages squared misses; **lower is better** (0 = perfect).",
  knobs("noisy"),
  "Original rule MSE = 2.60; fitted line MSE = 2.21 (lower = better fit, 4 km → 17.96 min). Distance alone misses rain and kitchen load, so we add more clues.",
  "Have students try w=2, b=10 first (MSE 2.60), then click Fit line (MSE 2.21). Transition to our 5-clue checkout table.");

page("checkout","What is data leakage? (Don’t peek at the future)","**Data leakage** means giving a model information during training that you won’t have when making a real prediction (like peeking at the answer).",
  table("Column|When do we know it?|Use in X?",
    "distance_km, item_count, estimated_prep_mins|At checkout (before delivery)|Yes (safe)",
    "is_rainy, is_peak_hour|At checkout (before delivery)|Yes (safe)",
    "actual_prep_mins, is_late|Only AFTER food is ready / delivered|No (leakage!)",
    "order_id|At checkout, but just an ID|No (not a pattern)"),
  "Simple rule: only put columns in X that already exist at the moment you predict. Otherwise your model cheats in practice and fails on live orders.",
  "Ask students when actual_prep_mins becomes known (only after cooking finishes). Keep delivery_mins strictly in y.");

page("split-rules","Common splitting rules & training techniques","Safe columns aren’t enough: never grade a model on rows it practiced on. Splitting protects your rows before fitting.",
  table("Technique|Ratio|When to use",
    "Train / Test|80 / 20 or 70 / 30|Single model, no tuning",
    "Train / Val / Test|60 / 20 / 20|Compare models, tune depth or cutoffs",
    "Stratified|stratify=y|Imbalanced classes (keep rare ratio)",
    "Time-based|Past → Future|Dates / forecasting (never shuffle future)",
    "K-Fold CV|e.g. 5 folds|Small data: rotate validation slices (Sun)"),
  "Train = practice, Validation = mock exam (picks winner), Test = sealed final exam (opened **once**).",
  "Highlight the 80/20 rule students see everywhere, then explain why we add a validation slice (60/20/20) whenever we compare models.");

page("split-code","3-way split in Python (60 / 20 / 20)","Take 20% for sealed test, then 25% of the remaining 80% (= 20% overall) for validation. `random_state=42` keeps the shuffle repeatable.",
  code(`from sklearn.model_selection import train_test_split

# Reserve 20% (60 rows) for sealed final test.
X_pool, X_test, y_pool, y_test = train_test_split(
    X, y, test_size=0.20, random_state=42)
# Take 25% of remaining 240 rows (60 rows) for validation.
X_train, X_val, y_train, y_val = train_test_split(
    X_pool, y_pool, test_size=0.25, random_state=42)
print(len(X_train), len(X_val), len(X_test))`,"180  60  60"),
  "Keep `X` (2D features) and `y` (1D target) paired. Always split **before** fitting scalers, imputers, encoders or models.",
  "Check that students see why 0.25 of 0.80 equals 0.20. Remind them never to tune on X_test.");

page("dummy","Meaningful baseline & preprocessing preview","A **baseline** (`DummyRegressor`) gives a simple benchmark to beat. Always compare candidate models on the exact same validation rows.",
  code(`from sklearn.dummy import DummyRegressor
from sklearn.metrics import mean_absolute_error

baseline = DummyRegressor(strategy="median").fit(X_train, y_train)
guess = baseline.predict(X_val)  # always guesses 23.0 min
print("Baseline MAE:", round(mean_absolute_error(y_val, guess), 2))
# 5-feature LinearRegression on same split -> 3.67 min MAE`,"Baseline MAE: 5.37"),
  "**Day 2 preview:** When columns have blanks or text, **Transformers** (impute, encode, scale) and **Pipeline** fit on training rows only.",
  "Note the Universal 5-Step Template: 1) Inspect & frame 2) Split 3) Baseline + candidates 4) Fit on train 5) Compare on val.");

lab("practice-three","11:15 AM to 11:45 AM","Mini-Project 1: Leakage Detective","Run `week3/day1/01_ml_foundations/` to audit checkout columns and beat the median baseline.",
  ["Run `02_splits_baselines_and_leakage.py` demos one at a time, then `03_mini_leakage_detective.py --demo`.","List two rejected columns (`actual_prep_mins`, `is_late` / `order_id`) and compare validation MAE (5.37 vs 3.67 min).","Inspect the single largest validation miss (`Order 109`) and explain why the honest model missed."],
  "Submit your prediction moment, rejected fields, validation MAEs and worst miss. Leave test sealed.",
  "Give 30 minutes (including 11:00 AM–11:15 AM break before lab). Verify everyone sees the difference between honest and leaky MAE.");

// ============================================================================
// CHAPTER 2 · LINEAR REGRESSION & METRICS: STUDENT SCORES (Slides 27 to 34)
// ============================================================================
section(2,"Chapter 2 · Linear regression & student scores","Clean a messy 20-row student CSV (Week 2 skills), scale to 3 features, and measure numeric errors honestly.","Start at 11:45 AM. Ask which clues best predict a student's exam score out of 100.");

page("why-many","Why 1 feature is not enough","Suppose we only give our model `study_hours`. Consider two students who both studied **5 hours**:",
  table("Student|Study hours|Attendance|Previous score|Should they get the same prediction?",
    "Ali|5 hrs|95%|85 / 100|Likely high score",
    "Sara|5 hrs|55%|42 / 100|Likely much lower score"),
  "A 1-feature model (`study_hours` only) **cannot tell Ali and Sara apart**. We need **multiple features**, each with its own weight.",
  "Pause and ask the class whether Ali and Sara should receive the same predicted score before revealing multiple linear regression.");

page("many","From 1 feature to many: ŷ = w · x + b","A **feature** is a column we give the model; a **parameter** is a number `.fit()` learns. Here **3 features** need **3 weights + 1 bias = 4 parameters**.",
  table("Feature (column)|Student input|Example learned parameter|Contribution",
    "Study hours / day|6 hrs|w₁ = +4.0 marks / hr|+24 marks",
    "Attendance %|90%|w₂ = +0.3 marks / %|+27 marks",
    "Previous score|75|w₃ = +0.3 marks / pt|+22.5 marks",
    "Bias (not a feature)|—|b = +8.5 marks (learned offset)|+8.5 marks"),
  "Predicted score: `24 + 27 + 22.5 + 8.5 = 82 / 100`. You don’t calculate `w` or `b` by hand: `.fit()` finds all 4 parameters automatically.",
  "Clarify feature (column we supply) vs parameter (number .fit() learns). Next we define MAE and MSE so students see what .fit() minimizes.");

page("mae","MAE: average miss in plain units","Three students scored `60, 70, 80`. Our model predicted `62, 70, 78` (errors `+2, 0, −2`). Plain average error is `0` because `+2` and `−2` cancel!",
  table("Student|Actual|Predicted|Error (pred − actual)|Absolute error",
    "A|60|62|+2 marks|2 marks",
    "B|70|70|0 marks|0 marks",
    "C|80|78|−2 marks|2 marks"),
  "**MAE (Mean Absolute Error)** drops the minus signs first: `(2 + 0 + 2) ÷ 3 = 1.33 marks`. Easiest metric to explain to a business. Lower is better (`0` = perfect).",
  "Ask students why plain average error (+2 + 0 - 2 = 0) would be misleading. MAE fixes that by measuring error size only.");

page("mse-rmse","MSE & RMSE: why square the errors?","Imagine two delivery apps tested on 3 orders. Both have the **exact same MAE (`2 min`)**, but App B leaves one angry 1-star customer!",
  table("App misses|MAE (min)|Squared misses|MSE (min²)|RMSE = √MSE",
    "App A: 2, 2, 2 min|2.00|4, 4, 4|4.00|2.00 min",
    "App B: 0, 0, 6 min|2.00|0, 0, 36|12.00|3.46 min"),
  "**MSE** is MAE with squared errors so one big mistake hurts much more (App B is **3× worse**!). **RMSE** takes the square root back to minutes. Lower is better.",
  "Use this real-world story: App A annoys nobody (2 min each); App B ruins one dinner (6 min late). Squaring catches the big miss.");

page("least-squares","How does .fit() find the best weights?","`.fit()` searches for weights `w` and bias `b` with the **lowest loss** (how wrong predictions are). Computers do this in one of two ways:",
  table("Method|Plain-English idea|Where it’s used",
    "Direct formula (OLS)|Plug data into one math formula to jump straight to lowest MSE in 1 step|LinearRegression in scikit-learn",
    "Gradient descent|Like walking downhill blindfolded: check which way lowers loss, take a step, repeat|Logistic Regression, neural networks, LLMs"),
  "Different tasks use different loss functions (MSE for Linear Regression; **log loss** for Logistic Regression & LLMs). `.fit()` runs the optimizer for you.",
  "Use the blindfolded-on-a-hill analogy: height = loss, bottom of the valley = best weights. LinearRegression minimizes MSE with a direct formula; classifiers & LLMs minimize log loss.");

page("r2","R²: how much better than guessing the average?","Actual scores: `60, 70, 80` (average `70`). Compare our model’s squared error against always guessing `70`:",
  table("Strategy|Guesses|Misses|Squared error|R² = 1 − (err ÷ 200)",
    "Dumb average|70, 70, 70|−10, 0, +10|100 + 0 + 100 = 200|1 − 200/200 = 0.00",
    "Our model|62, 70, 78|+2, 0, −2|4 + 0 + 4 = 8|1 − 8/200 = 0.96",
    "Perfect model|60, 70, 80|0, 0, 0|0|1 − 0/200 = 1.00",
    "Bad model|50, 60, 90|−10, −10, +10|100 + 100 + 100 = 300|1 − 300/200 = −0.50"),
  "**R² = 0.96** means our model eliminated **96%** of the dumb-average error (`1.0` = perfect, `0.0` = average, `< 0` = worse than average).",
  "Trace rows 1 and 2 step by step: 200 drops to 8 (only 4% left), so 1 - 0.04 = 0.96 (96% eliminated).");

page("car-fit","End-to-end: clean 20 messy rows → LinearRegression","Load `student_performance_messy.csv` (20 rows): drop 1 duplicate, fix `'hrs'`/`'%'`/`'/100'`/`'eighty'`, drop invalid rows → **16 clean rows**.",
  table("Model (80/20 split: 12 train / 4 test)|Test MAE|Test RMSE|Test R²",
    "DummyRegressor (median)|18.00 marks|18.45 marks|0.00",
    "LinearRegression (3 features)|0.51 marks|0.58 marks|0.999 (rounds to 1.00)"),
  "Zero leakage: split **80/20 first**, then fill the 2 missing inputs using **training medians only** (`X_train.median()`).",
  "Highlight the direct Week 2 -> Week 3 bridge: cleaning messy strings/ranges happens BEFORE modeling, while imputation happens AFTER splitting.");

page("car-misses","Inspect predictions & signed errors","Always check individual predictions (`prediction − actual`) and test a brand-new student before trusting summary metrics.",
  code(`new_student = pd.DataFrame([{
    "study_hours": 6.0, "attendance": 90.0, "previous_score": 75.0,
}])
print("Predicted score:", round(model.predict(new_student)[0], 1))`,"Predicted score: 82.1"),
  "Positive error (`pred − actual > 0`) means overestimated; negative means underestimated. Always sanity-check predictions in plain units.",
  "Have students test changing `study_hours` or `attendance` in the Streamlit app.");

lab("practice-four","12:40 PM to 1:00 PM","Mini-Project 2: Student Score Predictor","Run `week3/day1/02_linear_regression/` and launch the Streamlit upload app.",
  ["Run `01_linear_regression_basics.py` and `02_regression_metrics_and_errors.py` (one demo at a time).","Run `03_mini_student_score.py --demo` and verify 20 raw rows clean to 16 valid rows.","Launch `streamlit run week3/day1/02_linear_regression/web/app.py`, upload `student_performance_messy.csv`, and test sliders."],
  "Verify Dummy vs Linear MAE/R² and try removing `previous_score`. Lunch and prayer break: 1:00 PM to 2:00 PM.",
  "Allow 20 minutes before the 1:00 PM lunch and prayer break.");

// ============================================================================
// CHAPTER 3 · LOGISTIC REGRESSION & CLASSIFICATION (Slides 35 to 45)
// ============================================================================
section(3,"Chapter 3 · Logistic Regression & Classification","Switch from predicting a number to predicting a Yes/No outcome (Pass/Fail, or Spam vs Normal email).","Resume at 2:00 PM. Ask what happens when a spam filter sends too many false alarms vs lets spam slip through.");

page("linear-limit","Where Linear Regression breaks on Yes/No","In Chapter 2, a straight line predicted exam scores (`0` to `100`). Now suppose we only want to predict **Pass (`1`) or Fail (`0`)** from `study_hours`.",
  table("Study hours|Linear Regression line|What happens?",
    "0 hours|−0.20 (−20% chance)|Impossible: a chance cannot be below 0%",
    "3 hours|0.30 (30% chance)|Looks like a probability",
    "6 hours|0.75 (75% chance)|Looks like a probability",
    "10 hours|1.35 (135% chance)|Impossible: a chance cannot be above 100%"),
  "A straight line keeps going forever below `0` and above `1`. For Yes/No questions, we need an answer that always stays between **0% and 100%**.",
  "Start directly from Chapter 2 Linear Regression so students see why a new model is needed before hearing any new jargon.");

const sigmoid=Array.from({length:121},(_,i)=>[60+4*i,260-220/(1+Math.exp(6-i/10))].join(",")).join(" ");
page("sigmoid","What is Logistic Regression?","**Logistic Regression** is a classification model that predicts the **chance of Yes (`0%` to `100%`)**. It takes the linear score `wx + b` and bends it into an **S-curve** (called a **sigmoid**) that flattens at `0` and `1`.",
  `<svg viewBox="0 0 620 300" role="img" aria-label="S-shaped sigmoid curve flattening at 0% and 100%"><path d="M60 40V260H540 M60 150H540 M300 40V260" stroke="var(--rule)" fill="none"/><polyline points="${sigmoid}" fill="none" stroke="var(--cyan)" stroke-width="5"/><circle cx="300" cy="150" r="7" fill="var(--coral)"/><text x="5" y="45">100%</text><text x="10" y="155">50%</text><text x="18" y="260">0%</text><text x="50" y="285">−6</text><text x="295" y="285">0</text><text x="530" y="285">6</text><text x="65" y="24">Chance of Yes (Pass / Spam)</text><text x="380" y="285">Score (wx + b)</text></svg>`+formula("Score 0 → 50%","Negative score moves toward 0%. Positive score moves toward 100%."),
  "Despite the word \"Regression\" in its name, Logistic Regression is a **classification** model that always outputs a valid probability.",
  "Point at the two flat ends (never below 0%, never above 100%) and the middle dot (score 0 = 50/50). Explain why a probability is more useful than a bare Yes/No: teams can pick their own cutoff.");

page("linear-vs-logistic","Linear Regression vs Logistic Regression","Both learn weights and a bias (`wx + b`), but one predicts a **number** and the other predicts a **Yes/No class**.",
  table("Difference|Linear Regression|Logistic Regression",
    "Problem|Regression (predict a number)|Classification (predict a class)",
    "Example|Exam score (78 marks)|Pass/Fail (1/0) or Spam filter",
    "Output|Any number (can be < 0 or > 100)|Probability 0% to 100% (S-curve)",
    "Decision|Output is the final prediction|Compare probability to a cutoff (e.g. 0.50)",
    "Metrics|MAE, MSE, RMSE, R^2|Confusion matrix, Precision, Recall, F1"),
  "Same core math (`wx + b`), different job: Linear predicts **how much**, Logistic predicts **how likely (Yes or No)**.",
  "Recap the contrast now that students have seen both models. Reinforce that Logistic Regression is for classification.");

page("stratify","Stratified splitting on 16 students","In `01_logistic_and_metrics.py`, we split 16 students (`hours`, `attendance` → `passed`). Pass `stratify=y` so train and validation keep the same Pass/Fail ratio.",
  code(`X = STUDENTS[["hours", "attendance"]]
y = STUDENTS["passed"]  # 1 = passed, 0 = failed

X_train, X_val, y_train, y_val = train_test_split(
    X, y, test_size=0.25, random_state=42, stratify=y
)
print(len(X_train), "train /", len(X_val), "validation")`,"12 train / 4 validation"),
  "`stratify=y` is an experiment setting that prevents a lucky split with all Pass rows in train and all Fail rows in validation.",
  "Matches Demo 1 of 01_logistic_and_metrics.py directly.");

page("probability","Always check model.classes_ before predict_proba","`predict_proba(X_val)` returns plain pairs like `[0.79, 0.21]` with **no column names**. `model.classes_` is the header telling you what `row[0]` and `row[1]` mean.",
  code(`model = LogisticRegression(max_iter=1000)
model.fit(X_train, y_train)
print("classes_:", model.classes_.tolist())

all_probs = model.predict_proba(X_val)
# row[0] = P(fail), row[1] = P(pass)
pass_probs = [round(float(row[1]), 2) for row in all_probs]
print("pass_probs:", pass_probs)`,"classes_: [0, 1]\npass_probs: [0.0, 1.0, 0.21, 1.0]"),
  "Why check `classes_`? Labels are sorted alphabetically: `[\"late\", \"on_time\"]` puts `late` at `row[0]`, not `row[1]`!",
  "Show students that each row adds up to 1.00 (e.g. Student 3 is [0.79, 0.21]: 79% fail, 21% pass). Mention `[:, 1]` is the NumPy shorthand.");

page("cut-code","Compare cutoffs in Python (without retraining)","Each cutoff is ONE rule: `prob >= cutoff` → `1` (Yes), else `0` (No). Loop over `[0.50, 0.20]` to see how `0.21` flips.",
  code(`# Two separate cutoff rules (NOT [Yes, No]):
for cutoff in [0.50, 0.20]:
    preds = [1 if p >= cutoff else 0 for p in pass_probs]
    print(f"{cutoff:.2f} -> {preds}")
print("actual:", y_val.tolist())`,"0.50 -> [0, 1, 0, 1]\n0.20 -> [0, 1, 1, 1]\nactual: [0, 1, 0, 1]"),
  "Same fitted model, different bar: lowering the cutoff from `0.50` to `0.20` flips `0.21` from `0` to `1` without retraining.",
  "Emphasize that [0.50, 0.20] is a list of two rules to compare, NOT [Yes, No].");

page("accuracy","The accuracy trap on imbalanced classes","Our student dataset is balanced, so accuracy looks fine. Now switch to **10 emails** (8 normal, 2 spam) to see how accuracy fools us: always predicting **Normal (`0`)** still scores **80%**!",
  formula("8 ÷ 10 = 80% accuracy","Normal: 8/8 right  ·  Spam caught: 0 out of 2 (Recall = 0.00)!"),
  "High accuracy hides total failure on the rare class. We need a **confusion matrix**, **Precision**, **Recall** and **F1**.",
  "Matches Demo 2 of 01_logistic_and_metrics.py. Ask if anyone would install an 80% accurate spam filter that catches zero spam.");

page("confusion-intro","Think of an alarm: only 4 things can happen","A **confusion matrix** is just 4 counters for a Yes/No alarm (like a spam filter or server outage alert).",
  table("Outcome|What happened?|Plain name",
    "TN (True Negative)|Normal email, stayed in inbox|Good (stayed quiet)",
    "FP (False Positive)|Normal email, sent to Spam|False alarm (blocked a real email!)",
    "FN (False Negative)|Spam email, stayed in inbox|Missed spam (slipped through!)",
    "TP (True Positive)|Spam email, sent to Spam|Good catch (blocked spam)"),
  "Memory trick: **2nd word** (`Positive`/`Negative`) = what the model predicted; **1st word** (`True`/`False`) = was it right or wrong?",
  "Use the spam filter / fire-alarm analogy: FP = false alarm; FN = missed real threat.");

const matrix=`<table class="matrix"><tr><th>Actual ↓</th><th>Inbox (0)</th><th>Spam (1)</th></tr><tr><td>Normal</td><td><strong>7</strong> TN</td><td><strong>1</strong> FP</td></tr><tr><td>Spam</td><td><strong>1</strong> FN</td><td><strong>1</strong> TP</td></tr></table>`;
page("confusion","Precision, Recall & F1 (from those 4 counts)","Ask two plain questions on our **10 emails** from Demo 2 (cutoff `0.50`):",
  matrix+table("Metric|Plain question|Demo 2 result",
    "Precision|Of the 2 flagged as spam, how many were real? TP ÷ (TP + FP)|1 ÷ 2 = 0.50",
    "Recall|Of the 2 real spam emails, how many did we catch? TP ÷ (TP + FN)|1 ÷ 2 = 0.50",
    "F1 score|Combined score: 2 × (P × R) ÷ (P + R)|0.50 (mediocre)"),
  "Low **Precision** = too many false alarms. Low **Recall** = spam slips through. **F1** is only high when **both** are high.",
  "Explain why F1 beats a plain average: flagging every email as spam gives Recall 1.00 and Precision 0.20 (avg 0.60, but F1 crashes to 0.33).");

page("live-cut","Interactive: slide the spam cutoff","Slide the cutoff on those same **10 emails**. Compare **0.50** (`7/1/1/1`) with **0.35** (`7/1/0/2`) and watch Precision, Recall and F1 update live.",
  matrix+'<div class="controls"><label>Spam cutoff　<b></b><input aria-label="Spam cutoff" data-cut type="range" min="0" max="1" step="0.01" value="0.50"></label><output aria-live="polite"></output></div>',
  "Lowering the cutoff from `0.50` to `0.35` catches the missed spam (`FN: 1 → 0`, `Recall: 0.50 → 1.00`) with zero extra false alarms!",
  "Have students test 0.35, 0.50 and 1.00. Remind them: always tune cutoffs on validation, never on test.");

lab("practice-five","2:40 PM to 3:00 PM","Practice 3: Logistic Regression & Metrics","Run `week3/day1/03_logistic_regression/01_logistic_and_metrics.py` one demo at a time.",
  ["Run Demo 1 (`16 students`): verify `model.classes_`, read `pass_probs`, and watch `0.21` flip between cutoff `0.50` and `0.20`.","Uncomment Demo 2 (`10 emails`): compare the lazy 80% model against the real filter (`TN=7, FP=1, FN=1, TP=1`).","Try changing `filter_preds` to catch the 2nd spam email and check how Precision, Recall and F1 change."],
  "Verify both demos run cleanly. Afternoon break: 3:00 PM to 3:15 PM.",
  "Allow 20 minutes before the 3:00 PM break. Optional stretch: students can also run 02_mini_delivery_check.py.");

// ============================================================================
// CHAPTER 4 · DECISION TREES & RANDOM FORESTS (Slides 44 to 51)
// ============================================================================
section(4,"Chapter 4 · Decision Trees & Random Forests","Can a computer write its own if/else loan flowchart, and what happens when 50 trees vote together?","Resume at 3:15 PM. Keep the exact same stratified split so every model is compared fairly.");

page("logistic-limit","Where Logistic Regression breaks (why we need trees)","Logistic Regression only draws **one straight dividing line** (higher = more Yes, or lower = more Yes). Now try a **server room temperature alert**:",
  table("Room temp|Status|Can ONE straight line separate Alert from Normal?",
    "10°C (too cold)|Alert (1)|One straight line can only cut above OR below a single number",
    "22°C (safe zone)|Normal (0)|Normal sits in the MIDDLE between two Alert zones!",
    "38°C (too hot)|Alert (1)|Logistic Regression fails (~50%); 2 if/else rules get 100%"),
  "When the real pattern has **middle bands or sharp if/else corners**, we switch from one straight line to a **Decision Tree**.",
  "Mirror the Chapter 3 '135% impossible probability' hook: give students a concrete reason to learn Decision Trees before naming how they work.");

page("decision","How a Decision Tree learns if/else rules","Unlike Linear/Logistic Regression (weights + bias), a **Decision Tree** learns an automatic **if/else flowchart** from training rows.",
  code(`from sklearn.tree import DecisionTreeClassifier, export_text

tree = DecisionTreeClassifier(max_depth=2, random_state=42)
tree.fit(X_train, y_train)
print(export_text(tree, feature_names=["income_k", "credit_score"],
                  class_names=["REJECTED (0)", "APPROVED (1)"]))`,"if credit_score <= 635:\n  -> REJECTED (0)\nelse (credit_score > 635):\n  if income_k <= 57.5:\n    -> REJECTED (0)\n  else:\n    -> APPROVED (1)"),
  "`.fit()` discovered the exact cutoffs (`635` and `57.5`) on its own! `max_depth=2` caps it at 2 nested `if` levels.",
  "Matches Demo 1 of 01_trees_and_forests.py directly. Remind students: in ML, `class` means predicted category/label, not an OOP class.");

page("hyper","Hyperparameters vs learned parameters","Keep three kinds of ML settings crystal clear before tuning models.",
  table("Example|Category|Who sets it?",
    "max_depth=2, n_estimators=50|Model hyperparameter|We choose BEFORE .fit()",
    "credit_score <= 635, coef_, intercept_|Learned parameter|Found BY .fit() from training rows",
    "test_size=0.25, random_state=42, stratify=y|Experiment setting|Controls how we split & evaluate"),
  "Tomorrow (Sunday) we also add **fitted preprocessing statistics** (`scaler.mean_`, `imputer.statistics_`), learned on training rows only.",
  "Ask which value changes if you re-run .fit() on new data: only the learned parameters.");

page("underfit-overfit","Underfitting vs Overfitting (and what is a good F1?)","F1 runs from **0.00** (worst) to **1.00** (perfect). A **good** model beats the Dummy baseline AND keeps **Validation F1** close to **Training F1**.",
  table("Problem|Why it happens (exam analogy)|Train vs Val F1|What to do",
    "Underfitting (depth=1)|Too few questions: like barely studying|Both low (0.00 / 0.00)|Allow more depth or better features",
    "Good fit (depth=3)|Learns the real pattern, ignores noise|Highest Val F1 (0.65 / 0.46)|Keep this! Best on unseen rows",
    "Overfitting (None)|Memorizes every training row + noise|Train 1.00, Val drops (0.42)|Cap max_depth or use RandomForest"),
  "There is no single magic F1 for every task, but **Training F1 = 1.00** with a **dropping Validation F1** is always an overfitting red flag.",
  "Teach the exam analogy before clicking the interactive depth slider on the next slide: memorizing past exam answers gets 100% on practice but fails new questions.");

const depthBars=`<div class="bars">${["Training","Validation"].map((label,i)=>`<div><b style="width:120px">${label}</b><span style="background:var(--panel)"><i style="width:${i?46:65}%"></i></span><strong>${i?"0.46":"0.65"}</strong></div>`).join("")}</div>`;
page("depth","Interactive: depth experiment (illustrative noisy data)","On a larger, noisy dataset (unlike our clean 16-row loan table), click `max_depth = 1`, `3`, and `None` to see **Train vs Validation F1** diverge.",
  depthBars+'<div class="controls"><output>Selected depth · 3</output><div><button data-depth="0,0">1</button> <button data-depth="0.65,0.46">3</button> <button data-depth="1,0.42">None</button></div></div>',
  "**Depth 1** (`0.00 / 0.00`) = underfitting. **Depth 3** (`0.65 / 0.46`) = best val F1. **Depth None** (`1.00 / 0.42`) = overfitting!",
  "Have students predict what happens at None before clicking. Perfect training score (1.00) with lower validation score is classic overfitting.");

page("forest","Where 1 tree breaks: why we need a Random Forest","One Decision Tree is fragile: it **overfits** noisy outliers (previous slide) and **flips rules** if 1 or 2 training rows change (like trusting 1 bank officer).",
  table("How RandomForestClassifier works|Why it helps",
    "Bootstrap sampling (bagging)|Each tree trains on a different random sample of training rows",
    "Random feature subset at each split|Prevents all 50 trees from asking the exact same first question",
    "Probability averaging|Averages P(approved) across all 50 trees (e.g. 84% Approve -> APPROVED)"),
  "Individual tree mistakes cancel out. Trade-off: usually stronger than 1 tree, but harder to read than one flowchart.",
  "Matches Demo 2 of 01_trees_and_forests.py (new applicant 85k / 710 -> 84% Approve). Emphasize that validation rows never enter training.");

page("arena","Why compare 4 models in one loop?","You never know in advance which algorithm fits a new dataset best. Every scikit-learn classifier shares `.fit()` and `.predict()`, so we test all 4 fairly on the exact same split.",
  table("Model|How it thinks|Why include it?",
    "DummyClassifier|Always guesses majority class|Sanity baseline (proves ML actually helps)",
    "LogisticRegression|Math formula (weights + S-curve)|Fast, simple, great on smooth patterns",
    "DecisionTree (1 tree)|Single if/else flowchart|Easy to explain to managers",
    "RandomForest (50 trees)|Committee of 50 voting trees|Reduces single-tree overfitting"),
  "Never assume a fancier model wins automatically: always test simple vs complex on the **same validation split** and check Train vs Val F1.",
  "Bridge to software engineering: all 4 models implement the same `.fit(X_train, y_train)` / `.predict(X_val)` interface.");

page("algo-guide","Cheat sheet: when to use which algorithm?","Once you know `.fit()` and `.predict()`, choosing an algorithm starts with the kind of answer you need.",
  table("What you want|Start with|Strengths & watch-outs",
    "Predict a number|LinearRegression|Fast, readable weights; assumes straight-line patterns",
    "Predict Yes / No|LogisticRegression|Fast, clean probabilities; easy threshold tuning",
    "Readable flowchart|DecisionTree|Easy to explain (export_text); overfits without max_depth",
    "Complex tables|RandomForest|Strong default, lowers tree variance; harder to explain",
    "Find groups (no y)|K-Means (Sunday)|Discovers unlabeled clusters; MUST scale features first"),
  "Rule of thumb: always start with a **Dummy baseline** and a simple linear/logistic model before trying complex ensembles.",
  "Use this slide as a quick decision guide students can reference on Monday morning.");

page("algo-pros-cons","Pros & cons of each algorithm","Every algorithm trades off **simplicity, speed, accuracy and explainability**.",
  table("Algorithm|Pros|Cons",
    "Linear Regression|Fast, readable weights & bias|Straight lines only; sensitive to outliers",
    "Logistic Regression|Fast, 0%–100% probabilities, cutoff tuning|One straight boundary (fails on middle bands)",
    "Decision Tree|Readable if/else rules; no scaling needed|Overfits without max_depth; unstable",
    "Random Forest|Strong accuracy; lowers overfitting|Harder to explain (50+ trees); larger file",
    "K-Means (Sunday)|Finds groups with no target y|Must pick k; MUST scale features first"),
  "No single algorithm wins everywhere: compare simple vs complex on the **same validation split**.",
  "Wrap up the algorithms tour by highlighting the recurring trade-off: simpler models are easier to explain, while ensembles trade readability for accuracy.");

lab("practice-six","4:05 PM to 4:25 PM","Practice 4: Decision Trees & Random Forests","Run `week3/day1/04_trees_and_random_forest/` to inspect the loan flowchart, compare all 4 models, and test the web app.",
  ["Run `01_trees_and_forests.py` Demo 1 (loan flowchart + `max_depth`) and Demo 2 (4-model loop + 50-tree vote).","Launch `streamlit run week3/day1/04_trees_and_random_forest/web/app.py` and upload `loan_applicants.csv`.","Test a borderline applicant (`income=60k, credit=640`) to compare 1 tree vs 50 voting trees."],
  "Submit your depth takeaway and explain one difference between DecisionTree and RandomForest.",
  "Give 20 minutes. Check that everyone records both train and validation F1.");

// ============================================================================
// WRAP-UP & INDEPENDENT BLANK-FILE EXIT CHECK (Slides 52 to 57)
// ============================================================================
section(5,"Independent blank-file challenge","Open a fresh Python file on a brand-new dataset (`print_jobs.csv`) and apply the 5-step workflow on your own.","Start at 4:25 PM: 20 minutes to review notes/notebooks with a partner, then 10 quiet minutes for the blank-file challenge.");

page("blank","Blank-file challenge · 4:45 PM to 4:55 PM","A print shop wants to estimate `wait_mins` at **submission time** using `print_jobs.csv`. Start from an empty Python file.",
  table("Column|When recorded|Your decision",
    "job_id|At submission|Reject (record key)",
    "pages, jobs_ahead|At submission|Keep in X (safe features)",
    "elapsed_seconds|When job finishes|Reject (future leakage!)",
    "wait_mins|When job finishes|Target y (minutes)"),
  "Split once (`random_state=42`), compare `DummyRegressor(median)`, `LinearRegression` and `DecisionTreeRegressor` on validation MAE, and inspect 1 miss.",
  "Protect 10 quiet minutes. Leave test rows sealed. Debrief at 4:55 PM.");

page("tomorrow","Saturday wrap-up → Sunday preview","Today you went from a 2-parameter pizza model to comparing four real ML algorithms honestly on validation data.",
  flow("Today (Saturday)|Parameters, 80/20 & 60/20/20 splits, leakage, Linear & Logistic Regression, Trees, Forests.","Tomorrow (Sunday)|Messy data Pipelines, K-Means clustering, CV tuning, Joblib, drift, fairness & DeliveryIQ."),
  "Press **O** for the chapter index and repository links, or **A** for the full bootcamp outline.",
  "Close at 5:00 PM. Ask the room for one definition of a parameter and one example of data leakage.");

const chapters=[
  ["landscape","AI landscape & famous algorithms"],
  ["line","Ch 1 · Foundations, parameters & splits"],
  ["parameters","What is a parameter?"],
  ["split-rules","Splitting rules (80/20 & 60/20/20)"],
  ["practice-three","Mini-Project 1 · Leakage Detective"],
  ["cars","Ch 2 · Linear regression & student scores"],
  ["warnings","Ch 3 · Logistic Regression & Classification"],
  ["trees","Ch 4 · Decision Trees & Random Forests"],
  ["exit","Blank-file challenge"],
];
part="start";
page("chapters","Module 3  /  Day 1","",
  '<div class="plan-menu"><div class="plan-links"><button data-go="module-outline">Module outline</button><button data-go="saturday-plan">Saturday timetable</button><button data-go="sunday-plan">Sunday timetable</button></div>'+
  '<div class="menu chapter-list">'+chapters.map(([id,title],i)=>`<button data-go="${id}">${String(i).padStart(2,"0")}　${title}</button>`).join("")+repoLinks+'</div></div>',
  "Saturday code: **week3/day1/** (bootcamp repo)",
  "Use the repository links to locate the examples. Press A for the bootcamp outline.");

slides.push(...bootcampOutlineSlides);

import type {Deck,Slide} from "../src/types.ts";
import {bootcampOutlineSlides} from "./bootcamp-outline.ts";

const route = [
  ["start","9:05 AM","Understanding the AI landscape"],
  ["line","9:30 AM","Build a two-parameter model"],
  ["workflow","10:00 AM","Choose safe inputs"],
  ["detective","11:15 AM","Leakage Detective"],
  ["cars","11:45 AM","CarPrice and regression"],
  ["warnings","2:00 PM","DeliveryCheck and warnings"],
  ["trees","3:15 PM","DecisionLab and forests"],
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
    eyebrow:id==="chapters"?"Chapter index":id==="start"?"Module 03   /   Day 01     •     Machine learning":id==="parameters"||id==="history"||id==="kitchen"?"Chapter 01    /    Models and parameters":"Module 03   /   Day 01     •     "+route.find(r=>r[0]===part)![2]});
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
// Keep the evidence visible while the learner tries a decision.
type Option = [label:string, feedback:string];
function decide(id:string,title:string,question:string,evidence:string,options:Option[],prompt:string,notes:string){
  const controls=options.map(([label,feedback])=>
    `<button type="button" aria-pressed="false" data-reason="${escape(feedback)}">${escape(label)}</button>`
  ).join("");
  page(id,title,question,
    `<div class="decision"><div class="evidence">${evidence}</div><div class="answers">${controls}</div><output aria-live="polite">Choose an answer to check your reasoning.</output></div>`,
    prompt,notes);
}

const course="https://github.com/ZafarAli110/ned-ai-bootcamp";
const materials=course+"-slides";
const repoLinks=`<a href="${course}" target="_blank" rel="noopener">Bootcamp repository ↗</a><a href="${materials}" target="_blank" rel="noopener">Slides and Saturday labs ↗</a>`;
slides.push({
  id:"module-intro",layout:"cover",eyebrow:"Module 03   /   Day 1 of 2   •   Saturday   ·   9:00 AM to 5:00 PM",
  title:"Machine learning",
  subtitle:"Machine learning is a branch of artificial intelligence in which computers learn patterns from data and use those patterns to make predictions or decisions about new cases.",
  kicker:"**Example** QuickBite, a Karachi food-delivery app (like Foodpanda), uses completed orders to estimate wait times at checkout and warn customers when an order may arrive late.",
  notes:"Read the definition first. Point out the data in the example, then the prediction. Ask which information is missing when a new customer places an order."
});
function orientation(id:string,title:string,question:string,panelHtml:string,conclusion:string,notes:string){
  slides.push({id,layout:"workshop",eyebrow:"Module 03   /   Machine learning",title,question,panelHtml,conclusion,notes});
}
orientation("module-outline","What you’ll build this weekend","QuickBite wants realistic delivery estimates at checkout and early warnings for late orders. These five classes take you from your first prediction to a working app.",
  table("Day|Class|What you’ll learn to do",
    "Saturday|1 · Prepare the data|Choose information available when the customer orders.",
    "Saturday|2 · Make predictions|Predict a time, flag delays and measure mistakes.",
    "Sunday|3 · Improve the model|Prepare messy data, group similar customers and compare settings.",
    "Sunday|4 · Use a saved model|Check new orders and look for uneven errors across areas.",
    "Sunday|5 · Build DeliveryIQ|Build and demonstrate a late delivery warning app."),
  "By Sunday afternoon, you’ll bring these skills together in **DeliveryIQ**, an app that flags orders at risk of arriving late.",
  "Point to each class in order. Explain that Saturday is about deciding whether a prediction is useful and Sunday is about making it work for new orders.");
type Schedule = [string,string][];
function agenda(id:string,day:string,morning:Schedule,afternoon:Schedule,notes:string){
  const block=(name:string,rows:Schedule)=>'<div><b>'+name+'</b>'+rows.map(([time,label])=>`<div><span>${time}</span>${label}</div>`).join("")+'</div>';
  orientation(id,day+" timetable","9:00 AM to 5:00 PM   ·   The times below include guided examples and practice.",
    '<div class="day-plan">'+block("Morning",morning)+block("Afternoon",afternoon)+'</div>',
    "**1:00 PM to 2:00 PM**   ·   Lunch and prayer break on both days.",notes);
}
agenda("saturday-plan","Saturday",[
  ["9:00 AM – 9:05 AM","Module introduction"],
  ["9:05 AM – 9:30 AM","AI and delivery estimates"],
  ["9:30 AM – 10:00 AM","First model in Python"],
  ["10:00 AM – 11:00 AM","Training and evaluation"],
  ["11:00 AM – 11:15 AM","Morning break"],
  ["11:15 AM – 11:45 AM","Leakage Detective"],
  ["11:45 AM – 1:00 PM","Predict prices in CarPrice"]
],[
  ["2:00 PM – 3:00 PM","Late warnings in DeliveryCheck"],
  ["3:00 PM – 3:15 PM","Afternoon break"],
  ["3:15 PM – 4:25 PM","Compare models in DecisionLab"],
  ["4:25 PM – 4:45 PM","Notebook review"],
  ["4:45 PM – 4:55 PM","Independent coding challenge"],
  ["4:55 PM – 5:00 PM","Review and questions"]
],"Point out the three breaks and the independent challenge. Press O to revisit this timetable.");
agenda("sunday-plan","Sunday",[
  ["9:00 AM – 10:15 AM","Prepare data in ModelLab"],
  ["10:15 AM – 10:30 AM","Morning break"],
  ["10:30 AM – 11:25 AM","Group shoppers in ShopperIQ"],
  ["11:25 AM – 1:00 PM","Save, reuse and check a model"]
],[
  ["2:00 PM – 3:00 PM","DeliveryIQ · Build the model"],
  ["3:00 PM – 3:15 PM","Afternoon break"],
  ["3:15 PM – 4:45 PM","DeliveryIQ · Test and build the app"],
  ["4:45 PM – 5:00 PM","Student demos and wrap-up"]
],"Explain that the Sunday project has 150 minutes of working time. Next, introduce the real-world company problem and DeliveryIQ architecture.");
orientation("project-brief","Our weekend project: QuickBite DeliveryIQ","QuickBite is a Karachi food-delivery app (like Foodpanda). About 22% of orders arrive over 30 minutes late, causing cold food and angry reviews.",
  table("Requirement|What DeliveryIQ must do",
    "1 · Checkout risk|Predict late risk (> 30 min) at checkout using 7 order clues",
    "2 · Ops control|Let support tune the warning cutoff to balance vouchers vs misses",
    "3 · Safe inference|Score one order or a CSV batch, rejecting broken rows cleanly",
    "4 · Honest audit|Compare against a baseline, check area errors and write a Model Card"),
  "Every class this weekend builds one real piece of **DeliveryIQ**, from your first model to a working app.",
  "Frame this like a real engineering kickoff. Emphasize the business cost of both mistakes: false alarms waste vouchers; misses leave angry customers waiting.");
orientation("why-ml-not-rules","Why traditional if / else rules cannot solve this","A fixed rule (distance × PKR 50) works for delivery charges. Predicting late orders is different.",
  table("Why written rules fail|What happens in QuickBite",
    "Interacting clues|6 km in clear weather is on time; 4 km in peak rain is late",
    "Same distance, different waits|Two 4 km orders take 20 min and 34 min due to kitchen load",
    "Fragile cutoffs|Hardcoded rain and area rules break when monsoon or demand shifts",
    "No risk score|Rigid if / else gives yes or no; ops needs a probability for cutoffs"),
  "An **ML model** learns weights and rules from past orders and updates cleanly when retrained.",
  "Contrast deterministic pricing (use if/else) with noisy late-delivery prediction (use ML). Remind students we revisit when NOT to use ML on Sunday.");
const c4Svg=`<svg viewBox="0 0 1080 300" style="width:1080px;height:300px" role="img" aria-label="C4 container diagram showing offline training producing a saved joblib pipeline and the live DeliveryIQ app loading it to score orders">
  <defs><marker id="c4a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1L10 5L0 9Z" fill="var(--cyan)"/></marker></defs>
  <rect x="8" y="8" width="1064" height="132" rx="12" fill="none" stroke="var(--rule)" stroke-dasharray="7 5" stroke-width="2"/>
  <text x="24" y="32" style="font:700 15px var(--mono);fill:var(--cyan2)">OFFLINE TRAINING (RUN ONCE TO LEARN PARAMETERS)</text>
  <rect x="24" y="48" width="270" height="76" rx="10" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2.5"/>
  <text x="159" y="80" text-anchor="middle" style="font:700 19px var(--sans);fill:var(--ink)">Historical Orders CSV</text>
  <text x="159" y="106" text-anchor="middle" style="font:400 15px var(--sans);fill:var(--muted)">1,200 labeled orders · drop PII/leaks</text>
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
  <text x="537" y="256" text-anchor="middle" style="font:400 15px var(--sans);fill:var(--muted)">Streamlit UI + Pydantic schema check</text>
  <line x1="702" y1="236" x2="774" y2="236" stroke="var(--cyan)" stroke-width="3" marker-end="url(#c4a)"/>
  <rect x="780" y="198" width="276" height="76" rx="10" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2.5"/>
  <text x="918" y="230" text-anchor="middle" style="font:700 19px var(--sans);fill:var(--ink)">Risk Score &amp; Audit</text>
  <text x="918" y="256" text-anchor="middle" style="font:400 15px var(--sans);fill:var(--muted)">Late %, warnings, errors, Model Card</text>
  <path d="M918 124V149H537V192" fill="none" stroke="var(--coral)" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#c4a)"/>
</svg>`;
orientation("project-c4","DeliveryIQ architecture (C4 container view)","Our model takes 7 checkout inputs and learns its parameters offline. The live app validates new orders and reloads the saved pipeline without retraining.",
  c4Svg,
  "You will build this entire architecture in **four readable Python files**: `pipeline.py`, `train.py`, `predict.py` and `app.py`.",
  "Walk the top lane (offline training) first, then the dashed reload arrow into the bottom lane (live inference). Point out that Pydantic rejects bad rows before predict.");
orientation("project-algos-concepts","Algorithms we pick (and what you will learn)","DeliveryIQ compares four classifiers on the exact same split so every algorithm earns its place.",
  table("Algorithm|Role|Why we pick it",
    "DummyClassifier|Baseline|Always predicts on time (~78% accuracy, 0% caught) to expose the accuracy trap",
    "Logistic Regression|Linear|Fast, readable model that outputs clean late probabilities",
    "Decision Tree|Rules|Learns readable dispatch splits and makes overfitting visible",
    "Random Forest|Ensemble|Averages many trees to lower variance on noisy delivery orders"),
  "**Concepts unlocked:** splits, leakage, parameters, precision/recall/F1, pipelines, Joblib, drift, fairness and Model Cards.",
  "Also note we learn Linear Regression (pizza time, CarPrice) and K-Means clustering (ShopperIQ) along the way. Every model is judged honestly against a baseline.");
slides.push({
  id:"demo-deliveryiq",part:"start",layout:"demo",eyebrow:"5-Minute Preview",
  title:"Live preview: DeliveryIQ (Sunday’s finish line)",
  subtitle:"Here is the working QuickBite late-delivery warning app you will build and test in Sunday’s 150-minute Class 5 sprint.",
  steps:[
    {label:"1. Score One Order",text:"Enter 7 checkout clues (distance, items, prep estimate, rain, area) to see the live late probability and warning."},
    {label:"2. Tune Threshold",text:"Slide the cutoff from 0.50 to 0.35 and watch caught late orders vs false alarms update on the confusion matrix."},
    {label:"3. Batch & Audit",text:"Upload new orders, watch an invalid row get rejected before prediction, and inspect errors plus the Model Card."},
  ],
  rule:"Saturday builds the ML foundations and core algorithms; Sunday adds pipelines, clustering, validation and DeliveryIQ.",
  notes:"Do: Run streamlit run instructor-solutions/week3/deliveryiq_reference/app.py and demo the 3 tabs in under 5 minutes. Then jump straight into the AI overview."
});
const apps=[
  ["Gmail","Sort an email","Likely spam",'<rect x="10" y="17" width="60" height="45" rx="6"/><path d="M11 20L40 44 69 20"/>'],
  ["Google Maps","Estimate a trip","22 minutes",'<path d="M40 72Q-9 12 40 8Q89 12 40 72Z"/><circle cx="40" cy="30" r="8"/>'],
  ["YouTube","Recommend a video","Up next",'<rect x="6" y="16" width="68" height="48" rx="12"/><path d="M33 29L51 40 33 51Z"/>'],
  ["ChatGPT","Draft a reply","“Thanks for…”",'<path d="M10 12H70V55H36L19 69V55H10Z M22 26H57 M22 39H46"/>'],
] as const;
page("start","You’re already using AI","Artificial intelligence (AI) is part of everyday software. Think about the last time an app helped you make a decision.",
  '<div class="everyday">'+apps.map(([app,task,result,icon])=>`<div><svg viewBox="0 0 80 80" aria-hidden="true">${icon}</svg><b>${app}</b>${task}<span>${result}</span></div>`).join("")+'</div>',
  "Before we write any code, let’s get a clear high-level map of AI, Machine Learning, Deep Learning and Generative AI.",
  "Let students recognize the apps before asking anything. Invite them to name the output of each feature. These are examples of tasks, not claims about specific internal systems.");
page("ai","What is Artificial Intelligence (AI)?","Artificial intelligence is the broad field of building computer systems that perform tasks such as recognizing objects, reasoning, predicting outcomes and using language.",
  table("Human ability|Example in a delivery app","Recognize an object|Identify a pizza in a menu photo","Reason through choices|Find a route around a closed road","Predict an outcome|Estimate when the rider will arrive","Use language|Draft a message for the customer"),
  "An AI system can follow **written rules** (rule-based AI) or **learn patterns from data** (machine learning).",
  "Ask which task returns a number and which writes a sentence. Keep this high level; we zoom into Machine Learning in a few slides.");
page("ml-classical","What is Machine Learning (ML) and Classical ML?","Machine learning is a branch of AI where computers learn patterns from examples instead of following fixed human-written rules.",
  table("Branch of ML|How it gets features|Where it shines",
    "Classical ML|Humans choose or extract features (works on tables, and on text or images once turned into numeric features like word counts)|Tabular CSVs, smaller datasets, fast training and easier inspection",
    "Deep learning|Multi-layer neural networks learn features automatically from raw inputs|Large datasets of raw pixels, audio waveforms and language"),
  "Classical ML is not limited to tables, though tabular business data is where it shines. That is our focus this weekend.",
  "Clarify that Classical ML can also work on unstructured text or images once humans convert them into features like word counts. Deep learning automates feature extraction when data is huge.");
page("ml-types","Three main types of machine learning","Machine learning is grouped into three main approaches based on the kind of feedback the computer receives while learning.",
  table("Type|What the computer learns from|Everyday example",
    "Supervised learning|Labeled examples with known answers|Past deliveries with actual times, or emails marked spam / not spam",
    "Unsupervised learning|Unlabeled data with no answer column|Discovering groups of shoppers with similar spending habits",
    "Reinforcement learning|Trial and error using actions and reward or penalty scores|Teaching a robot to balance or an agent to play chess"),
  "In Module 3 we build **supervised** and **unsupervised** models. Reinforcement learning is a separate paradigm to know for the bigger AI map.",
  "Ask students which type has an answer key (supervised), which has no answer key (unsupervised), and which learns from rewards (reinforcement).");
page("ml-algos","Common algorithms we will cover in Module 3","Here is our Classical ML roadmap for Saturday and Sunday, grouped into supervised and unsupervised learning.",
  table("Category|Task|Algorithms we cover|Projects",
    "Supervised|Regression (predict a number)|Linear Regression|Pizza wait, CarPrice",
    "Supervised|Classification (predict a category)|Logistic Regression, Decision Trees, Random Forests|DeliveryCheck, DecisionLab, DeliveryIQ",
    "Unsupervised|Clustering (discover groups)|K-Means|ShopperIQ"),
  "You will code every algorithm on this table in Python and compare them honestly against simple baselines.",
  "Point out that Day 1 covers the four supervised algorithms and Day 2 adds pipelines, tuning, K-Means clustering, inference and DeliveryIQ.");
page("ml-other-algos","Other famous algorithms (not covered this weekend)","You will also hear these Classical ML names later. We skip coding them here so you master our core five first.",
  table("Algorithm|Category|Common use case",
    "Naive Bayes|Supervised|Fast spam filtering and basic text sorting",
    "K-Nearest Neighbors (KNN)|Supervised|Predicting from the closest matching cases",
    "Support Vector Machines|Supervised|Finding a clean boundary on small datasets",
    "Gradient Boosting (XGBoost)|Supervised|Top accuracy on large tabular datasets",
    "PCA|Unsupervised|Compressing many numeric columns into fewer"),
  "Once you know scikit-learn’s fit and predict pattern, trying these later is often a one-line swap.",
  "Keep this slide brisk (under 1 minute). Reassure beginners they do not need to memorize these today; the slide is a reference map for names they will hear later.");
page("deep","What is Deep Learning?","Deep learning is a branch of machine learning built from **neural networks** with many layers. It excels at raw signals like pixels, where each layer builds richer patterns.",
  '<div class="vision">'+[
    [Array.from({length:49},(_,i)=>`<rect x="${5+i%7*16}" y="${5+Math.floor(i/7)*16}" width="13" height="13" style="stroke:none;fill:var(--${i%3?"cyan":"coral"});opacity:${0.35+(i*7%13)/20}"/>`).join(""),"Pixels","Tiny dots of colour"],
    ['<path d="M20 45Q60 4 100 45L60 104Z"/>',"Edges","Lines and curves"],
    ['<path d="M20 45Q60 4 100 45L60 104Z M26 53Q60 22 94 53"/><circle cx="48" cy="52" r="7"/><circle cx="65" cy="72" r="7"/>',"Shapes","Crust and toppings"],
    ['<circle cx="60" cy="60" r="51" fill="var(--panel)"/><circle cx="60" cy="60" r="42"/><path d="M60 60L20 29M60 60L100 29M60 60V109"/><circle cx="42" cy="66" r="8"/><circle cx="60" cy="34" r="8"/><circle cx="80" cy="72" r="8"/>',"Prediction","Pizza"]
  ].map(([icon,label,detail])=>`<div><svg viewBox="0 0 120 120" aria-hidden="true">${icon}</svg><b>${label}</b>${detail}</div>`).join("")+'</div>',
  "A **neural network** connects many small learned calculations in layers. **Deep learning** stacks many layers together, which we’ll explore in Module 4.",
  "Trace the illustration from left to right. These are simplified stages, not fixed jobs assigned to individual layers.");
page("generate","What is Generative AI?","Generative AI uses learned patterns to create new content such as text, images or audio. Compare prediction with generation in a delivery app.",
  table("Task|What we supply|What we get back","Predict a time (Classical ML)|Details of a new order|An estimate of 22 minutes","Write a message (Generative AI)|The estimate and a friendly tone|“Your pizza should arrive in about 22 minutes.”","Create an image (Generative AI)|A description of the meal|An illustration for the menu"),
  "Classical ML predicts the number; Generative AI can turn that number into a customer message.",
  "Ask whether fluent wording proves the rider will arrive on time. Point back to the source of the estimate.");
page("llm","What is a Large Language Model (LLM)?","An LLM is a deep-learning neural network trained on huge amounts of text to learn patterns in language and predict what comes next.",
  table("Word|What it tells us","Large|The model stores billions of numbers learned during training.","Language|It works with text, including questions, conversations and code.","Model|It uses learned patterns to make predictions."),
  "Training is the process of learning from examples. When an LLM writes a reply, it makes many small predictions one step at a time.",
  "Invite someone to expand LLM without looking. Move directly to a sentence the class can finish together.");
page("tokens","What might a language model write next?","Try finishing this sentence. Choose a city to compare your answer with an imaginary language model’s guesses.",
  `<div class="token-demo"><div class="formula">The capital of Pakistan is <span>_____</span>.</div><div>${["Islamabad","Karachi","Lahore"].map(city=>`<button data-city>${city}</button>`).join(" ")}</div><output aria-live="polite">Choose a city to reveal the example scores.</output></div>`,
  "A **token** is a piece of text, sometimes part of a word. An LLM estimates how likely each next token is, chooses one and repeats. Here we use invented scores.",
  "Let students complete the sentence before clicking. The illustrative scores are Islamabad 94%, Karachi 3%, Lahore 2%, other 1%. High confidence alone cannot verify a fact.");
page("landscape","How all the AI terms fit together","Now every box on this map has a clear meaning. Follow the tree from broad AI down to Classical ML and Large Language Models.",
  `<div class="ai-tree"><svg viewBox="0 0 1110 276" role="img" aria-label="AI includes rule-based systems and machine learning. Machine learning includes classical models and deep learning. Deep learning includes image networks and large language models.">
    <path d="M172 127H192V46H214 M192 127V188H214 M440 188H459V109H481 M459 188V230H481 M704 230H727V166H750 M727 230V242H750"/>
    ${[[4,95,168,"AI"],[214,14,226,"Rule-based AI"],[214,156,226,"Machine learning"],[481,77,223,"Classical ML"],[481,198,223,"Deep learning"],[750,134,352,"Image recognition networks"],[750,210,352,"Large language models"]].map(([x,y,w,t],i)=>`<g class="node-${i}"><rect x="${x}" y="${y}" width="${w}" height="64" rx="10"/><text x="${Number(x)+Number(w)/2}" y="${Number(y)+39}" text-anchor="middle">${t}</text></g>`).join("")}
  </svg></div>`,
  "Not every AI feature needs an LLM. This weekend we focus on **Classical ML** so you master how models learn from tables before scaling to deep learning.",
  "Trace both branches: Classical ML for tabular predictions and Deep Learning for images and LLMs. Confirm everyone can distinguish Classical ML from Deep Learning.");
page("app","One delivery app, several different jobs","Inside QuickBite (our Foodpanda-style app), we pick the right tool by asking what output each feature needs.",
  table("Job|Useful output|Approach","Calculate delivery charge|PKR 200|Written Python rule (4 km × PKR 50)","Estimate the wait|22 minutes|Classical ML (regression)","Flag a late order|Yes or no|Classical ML (classification)","Find similar customers|Customer groups|Classical ML (clustering)","Explain a delay|A polite message|LLM (Generative AI)"),
  "Now let’s zoom in 100% on **Machine Learning**. First, one mystery that connects our simple models to giant LLMs.",
  "Call these design choices for an imaginary app. Ask students to identify the two jobs they will code today.");
page("hook-4b","What does 4B, 70B or 1T actually mean?","You often see labels like 4B, 70B or 1T parameters next to LLMs. Hold your guess for now: we will unlock this using a tiny model we build ourselves.",
  formula("4B   ·   8B   ·   70B   ·   1T","Hold your guess: is a parameter a line of code, a word, a fact or a number?"),
  "Plan: build a pizza-delivery model with just **two parameters** first, define what a parameter is, and then come back to explain 4B.",
  "Take 20 seconds for quick guesses from the room without confirming yet. Tell students to park their guess until we build and train our two-parameter pizza model.");
page("path","Where we are in the bootcamp","You’ve written Python and cleaned messy data. Now we focus strictly on Machine Learning with a model small enough to understand every number it learns.",
  flow("Week 1 · Python|Write rules and programs.","Week 2 · Data|Clean and inspect tables.","Week 3 · Classical ML|Learn patterns, predict and check errors.","Modules 4+ · DL & GenAI|Scale to neural layers and LLMs."),
  "To keep the math crystal clear, we start with **one partner pizza shop on QuickBite**, then scale up to full QuickBite orders.",
  "Show the clean progression across weeks. From the next slide onward, everything stays focused on Machine Learning.");
page("journey","From Python to predicting delivery times","Start with one partner pizza shop on QuickBite. Each completed order records the delivery distance and how long the customer waited from checkout to arrival.",
  table("Week|Skill|How QuickBite uses it",
    "1 · Python|Apply a written rule|Calculate the delivery charge using the shop’s rate per kilometre.",
    "2 · Data analysis|Clean order records|Check each distance and wait time, such as 3 km and 16 minutes.",
    "3 · Machine learning|Learn from completed orders|Use recorded distances and wait times to estimate the wait for a new 4 km order."),
  "At checkout, we know the distance. We can calculate the charge immediately, but we can only estimate the wait.",
  "Ask which number is missing for the new order. The distance is known, but the wait has yet to happen. Point back to the completed order for contrast.");
page("fee","How an online shop calculates the delivery charge","Imagine an online pizza shop charges customers PKR 50 per kilometre for delivery. A customer orders a pizza from 4 km away.",
  code(`distance_km = 4
delivery_rate_pkr_per_km = 50

# Calculate the delivery charge in Pakistani rupees.
charge_pkr = distance_km * delivery_rate_pkr_per_km
print("Delivery charge is PKR", charge_pkr)`,"Delivery charge is PKR 200"),
  "The customer pays **PKR 200 for delivery** on top of the pizza price. Can the shop also tell the customer how long they’ll wait?",
  "Ask what happens if the online shop doubles the delivery rate. The delivery charge doubles. Does the trip now take twice as long? Advance immediately.");
page("same-trip","Can a price rule tell us how long delivery takes?","An online pizza shop charged three customers PKR 200 each for delivery. Each customer lived 4 km away. We’ll keep their actual wait times hidden for now.",
  table("Order|Conditions|Delivery distance|Delivery charge","D|Quiet afternoon|4 km|PKR 200","E|Busy kitchen|4 km|PKR 200","F|Heavy rain|4 km|PKR 200"),
  "The shop sets the price. It can’t set the traffic or the kitchen queue. Let’s use three earlier completed orders to predict the wait for D, then check all three.",
  "Ask which order students expect to take longest. Accept different reasons. Keep the actual times hidden until the class has made a prediction.");
page("first-prediction","Your turn · How long will the customer wait?","Order D is 4 km from the online pizza shop. Assume all four pizzas take 10 minutes to prepare, the rider leaves immediately and the roads are clear.",
  '<div class="prediction-records">'+table("Order|Distance|Total wait from checkout","A|1 km|12 minutes","B|3 km|16 minutes","C|5 km|20 minutes","New order D|4 km|? minutes")+'</div>'+
  `<form class="prediction-form">
    <label for="wait-guess">Your prediction in minutes</label>
    <div><input id="wait-guess" type="number" min="0" step="any" required autocomplete="off"><button type="submit">Check answer</button></div>
    <output aria-live="polite">Say your answer aloud or type it here.</output>
    <button type="button" data-go="prediction-reveal">Reveal the reasoning →</button>
  </form>`,
  "Take 20 seconds. What pattern do you notice? Explain to a partner how you used the completed orders to predict the new one.",
  "Pause here. Give everyone time to commit to a number before inviting answers. Ask how they got it. If they say eight, ask when the customer started waiting. Press the right arrow to reveal the reasoning.");
page("prediction-reveal","Did you predict 18 minutes?","If you did, **congratulations! You spotted a pattern in completed orders and used it to predict a new one.**",
  flow("Look at two orders|The 3 km order took 16 minutes. The 5 km order took 20 minutes.","Find the pattern|An extra 2 km added 4 minutes. That’s 2 more minutes for each kilometre.","Use it on a new order|4 km is 1 km farther than 3 km. Add 2 minutes to 16 and you get 18 minutes."),
  "You just did by hand what a machine learning model does with data. It learns a pattern from examples and applies it to a new case.",
  "Ask whether anyone used the midpoint between 16 and 20. Accept that reasoning too. We have a prediction. We still need the actual delivery time to check it.");
page("ml","Where did the 18 minutes come from?","Assume the online pizza shop takes **10 minutes in the kitchen** and the rider leaves immediately. Separate kitchen time from travel time on all three orders.",
  table("Order|Distance|Total wait|Travel = total − 10|Rate = travel ÷ distance",
    "A|1 km|12 min|2 min|2 ÷ 1 = 2 min/km",
    "B|3 km|16 min|6 min|6 ÷ 3 = 2 min/km",
    "C|5 km|20 min|10 min|10 ÷ 5 = 2 min/km"),
  "The kitchen wait stays fixed at 10 minutes while travel grows by **2 minutes per kilometre**. Let’s put both pieces together for a 4 km order.",
  "Point out that total wait includes preparation. Ask students to check each subtraction and division aloud. In real orders a busy kitchen or wait for a rider can change the total.");
page("model","Can we get 18 minutes a second way?","We assumed 10 minutes of preparation. The three completed orders suggest 2 minutes per kilometre. Try putting those two pieces together for order D.",
  flow("Prepare the pizza|The kitchen takes 10 minutes, regardless of distance.","Travel 4 km|At 2 minutes per kilometre, the rider takes 4 × 2 = 8 minutes.","Predict the total wait|The customer waits through both steps. That gives 10 + 8 = 18 minutes."),
  "We used a pattern from completed orders to predict a new wait. A **model** is a representation of a pattern we can use to make predictions. How well did ours do?",
  "Ask which part would change for a 5 km order. Keep the assumed kitchen time fixed and calculate 10 + 5 × 2 = 20 minutes.");
page("check-orders","How did our 18-minute estimate hold up?","Our online pizza shop’s model assumes 10 minutes of preparation and 2 minutes of travel per kilometre. For every 4 km order, it predicts 10 + 8 = 18 minutes.",
  table("Original 4 km order|Kitchen + travel|Actual wait|How close were we?","D · Quiet afternoon|10 + 8 min|18 min|Exactly right","E · Busy kitchen|17 + 8 min|25 min|7 min too low","F · Heavy rain|10 + 16 min|26 min|8 min too low"),
  "For E, the extra 7 minutes came from the kitchen. For F, the extra 8 came from travel. A model that sees only distance has no way to tell these orders apart.",
  "Ask students which assumption broke on each order. Ask which clues might be available at checkout, such as a kitchen queue or rain. Keep these ideas for the leakage exercise.");
page("two-routes","Programmed rule vs learned model","An online pizza shop needs two answers for a 4 km order. It sets the delivery charge by policy and learns the delivery estimate from completed orders.",
  '<div class="paired">'+flow("Delivery rate|PKR 50 per km","Apply the rule|4 km × PKR 50 per km","Delivery charge|PKR 200")+flow("Completed orders|Distances and wait times","Learn a model|10 minutes + 2 min/km","Estimate the wait|18 minutes for 4 km")+'</div>',
  "The top row uses a human-written rule (PKR 50/km). Earlier we assumed the 10-minute kitchen wait. Can we recover **both** numbers (2 and 10) from completed orders alone?",
  "Contrast the written policy rule with the learned delivery model. Then challenge the class: earlier we assumed 10 minutes of preparation. Next, hide that assumption and recover both numbers from the data.");
page("history","Can the model learn both numbers?","Hide the 10-minute kitchen assumption and give the model only distances and total waits from our three completed orders.",
  table("Delivery records|Calculation",
    "1 km took 12 min. 3 km took 16 min.|Travel rate = 4 extra minutes ÷ 2 extra km = 2 min/km",
    "1 km took 12 min.|Fixed wait = 12 min − (1 × 2 min travel) = 10 min",
    "5 km took 20 min.|Check the prediction: 10 + (5 × 2) = 20 min"),
  "Both numbers (**2 min/km** and **10 min**) came straight from the data. Records alone can’t prove all 10 minutes were cooking; they show a 10-minute fixed wait.",
  "Ask if 8 minutes of cooking and 2 minutes waiting for a rider would produce the same 10-minute fixed wait. Yes. Transition directly to naming these two learned numbers.");
page("parameters","What is a parameter?","A **parameter** is a number inside a model that is learned from data and kept inside the model to make predictions.",
  table("Number in our pizza shop|Value|Learned from data?|Role",
    "Travel rate|2 min/km|Yes · Parameter 1|Multiplies each kilometre",
    "Fixed wait|10 min|Yes · Parameter 2|Added to every order",
    "Order distance|4 km|No · Order input|Changes for each customer",
    "Delivery charge rate|PKR 50/km|No · Written rule|Set by shop policy"),
  "Our pizza model has **two parameters** (2 and 10). Once we draw this rule and let Python learn it from data, we’ll return to see how 2 scales up to 4B.",
  "Read the definition aloud first, then check each row in the table. Ask why 4 km and PKR 50/km are NOT parameters: 4 km is an input that changes per order, and PKR 50/km was written by a human.");
const bars=(rows:number[])=>'<div class="bars">'+rows.map(x=>`<div><b>${x} km</b><span><i style="width:50%">10 min in kitchen</i>${x?`<i style="width:${x*10}%">${x*2}</i>`:""}</span>${10+x*2} min</div>`).join("")+'</div>';
page("kitchen","How kitchen time and travel time add up","Our two parameters combine a 10-minute kitchen wait with 2 minutes of travel per kilometre. Each bar shows the customer’s total wait.",
  bars([0,1,4,5]),"At 4 km the rider needs 4 × 2 = 8 minutes. Add 10 in the kitchen and the customer waits **18 minutes**.",
  "Cover the totals and rebuild them aloud. At zero kilometres the customer still waits for the food. These are deliberately idealized orders.");
section(1,"Can we draw the rule?","Our pizza shop predicts 10 minutes plus 2 minutes per kilometre. Can we write that rule once and use it for any customer?","Use the board first. Have someone say ten minutes plus two for each kilometre. Then name the changing number.");
page("variable","What changes when Sara places a new order?","In Week 1, you gave a value a name in Python. Sara first orders from home, 4 km from the shop. Tomorrow she orders from work, 7 km away. What will Python print?",
  code(`# Keep the same shop and rider.
distance_km = 4
print(distance_km)

# Sara now orders from work.
distance_km = 7
print(distance_km)`,"4\n7"),
  "A **variable** is a quantity that can take different values. Distance changes here. A **constant** stays fixed in this rule, like the 10 minutes of preparation.",
  "Cover the output. Ask why changing the customer’s address need not change preparation time.");
page("short-name","Why did distance become x?","The pizza shop adds 10 minutes of preparation to the ride. Each kilometre takes 2 minutes. For Sara’s 4 km order, all three rows describe the same calculation.",
  table("How we write it|Prediction in minutes","In words|2 × distance in kilometres + 10","With Sara’s distance|2 × 4 + 10 = 18","Using x as a short name for distance|2 × x + 10"),
  "The letter **x** stands for the distance supplied for one order. Try replacing x with 7. How long would Sara wait at work?",
  "Ask for the calculation before naming its parts. Students should get 14 minutes on the road and 10 in the kitchen.");
page("coefficient","What does the 2 in 2x do?","Sara’s workplace is 7 km away. Every kilometre adds 2 minutes of travel. In maths, we can leave out the multiplication sign between a number and a letter.",
  formula("2x = 2 × 7 = 14 minutes","Add the 10 minutes of preparation and Sara waits 24 minutes."),
  "A **coefficient** is a number that multiplies a variable. In 2x it’s 2. What would 5x mean for a rider who takes 5 minutes per kilometre?",
  "Ask for 35 minutes of travel. In Python multiplication still needs the * sign. Ask which part of the wait we have left out.");
page("equation","How do we write the whole prediction?","Sara waits 24 minutes at work. Let’s put her home address back into the same rule. Home is 4 km away. Which part changes?",
  table("Step|What we write|What it means",
    "Expression|2x + 10|A calculation for travel plus kitchen time",
    "Equation|Predicted minutes = 2x + 10|The equals sign says both sides have the same value",
    "Substitute 4 for x|Predicted minutes = 2 × 4 + 10|18 minutes"),
  "An **expression** describes a calculation. An **equation** says two expressions are equal. Can we draw the same rule so we can see how the wait changes?",
  "Ask someone to read the middle row aloud. Check that nobody multiplies the kitchen time by four.");
const plot=(mode:string)=>`<svg data-plot="${mode}" viewBox="0 0 620 300" role="img" aria-label="Distance in kilometres across, minutes up"></svg>`;
page("axes","Can we see our 18-minute prediction on a graph?","Start with pizza order A. The customer lived 1 km away and waited 12 minutes. We can show both numbers with one dot.",
  plot("dot")+formula("(1, 12)","Start at zero. Move right to 1 km, then up to 12 minutes. Mark the spot with a dot."),
  "The bottom scale is the **x-axis**. The upright scale is the **y-axis**. The two numbers that locate a dot are its **coordinates**, distance first and time second.",
  "Follow the dashed guides. Ask what the 12 includes. It includes the 10 minutes of preparation and the ride.");
page("plot-orders","Where do the other two orders go?","The first dot shows 1 km and 12 minutes. For each remaining order, point to the distance along the bottom, then move up to the customer’s total wait.",
  plot("orders")+ `<div class="controls"><b>Completed pizza orders</b>
    <button data-order="1">Plot B · 3 km, 16 minutes</button>
    <button data-order="2">Plot C · 5 km, 20 minutes</button>
    <output aria-live="polite">Start with order B. Where should its dot go?</output>
    <button data-clear-orders>Start again</button></div>`,
  "Compare A to B, then B to C. Each time you move 2 km to the right, how many minutes do you move up?",
  "Wait until students point, then plot each order. Each 2 km adds 4 minutes. If the controls are unavailable, sketch (1, 12), (3, 16) and (5, 20) on the board.");
page("place-prediction","Where would you put the 4 km prediction?","The three solid dots show completed deliveries. Earlier you estimated the wait for order D, 4 km away. This time, use the dots to find the answer.",
  plot("guess")+ `<div class="controls"><b>Choose a height above 4 km</b>
    <div><button data-minutes="16">16 min</button> <button data-minutes="18">18 min</button> <button data-minutes="20">20 min</button></div>
    <output aria-live="polite">Look at the waits for 3 km and 5 km. Where would 4 km sit between them?</output>
    <button data-retry>Try again</button></div>`,
  "Point to the spot before choosing. Could you lay a ruler across all three recorded orders and your prediction?",
  "Give students time to choose. If they remember 18, ask why the mark should be halfway up. Use the next slide to check even when teaching without a mouse.");
page("join-orders","A ruler through the dots finds the same answer","Imagine laying a ruler across the three completed orders. Its edge goes through all three dots. At 4 km it passes halfway between 16 and 20 minutes.",
  plot("clean")+formula("4 km → 18 min","The solid dots are recorded orders. The hollow ring is your prediction. The line shows the rule for every distance."),
  "You found the same 18 minutes two ways. You calculated it from the delivery records, then you read it from the graph. What makes the line straight?",
  "Trace the dashed guide from 4 up to the ring, then left to 18. Ask students to describe the shape in their own words before introducing a term.");
page("equal-steps","Move the customer one kilometre farther away","Keep pizza preparation fixed at 10 minutes. Start at 3 km. Predict what will happen to the total wait at 4 km and 5 km, then move the slider.",
  plot("travel")+ `<div class="controls"><label>Distance to the customer · <b data-distance-label>3 km</b><input aria-label="Delivery distance in kilometres" data-distance type="range" min="0" max="6" value="3" step="1"></label>
  <output aria-live="polite"></output><button data-home-distance>Back to 3 km</button></div>`,
  "What stays fixed? What changes by the same amount at every step? Press Esc to leave the slider.",
  "Collect the three totals before naming the pattern. At 3, 4 and 5 km, the waits are 16, 18 and 20 minutes. Try moving backwards as well.");
page("linear","What makes the points line up?","At 3 km the wait is 16 minutes. Move 1 km farther and it becomes 18. Move another 1 km and it becomes 20. Each extra kilometre adds exactly 2 minutes.",
  plot("clean")+formula("16 → 18 → 20","The kitchen still takes 10 minutes. Only the ride gets longer, at the same rate each time."),
  "A **linear relationship** means equal changes in one quantity produce equal changes in the other. Here every extra kilometre adds 2 minutes, so the points form a straight line.",
  "Ask whether the real rider has to travel in a straight line. The graph relates distance to predicted time. Ask if a rainy order must land on the line.");
decide("six-km","A new customer lives 6 km away","Our three completed orders only went as far as 5 km. Suppose the kitchen still needs 10 minutes and each kilometre still adds 2 minutes. What would you display for 6 km?",
  table("Distance|3 km|4 km|5 km|6 km","Predicted wait|16 min|18 min|20 min|?"),
  [["12 minutes","That covers the ride. What about the kitchen?"],["22 minutes","Yes. Extend the pattern one step beyond 5 km. Add 2 minutes to 20."],["30 minutes","Starting at 5 km, the new customer lives just one kilometre farther away."]],
  "What assumption are you making when you extend a pattern beyond the longest delivery you’ve seen?",
  "Ask students to vote before clicking. Check that they mention unchanged travel conditions.");
page("linear-model","You used a straight line to make a prediction","For 6 km you added 12 minutes of travel to 10 minutes of preparation. We can now put two familiar ideas together.",
  plot("six")+formula("2 × 6 + 10 = 22","Linear describes the straight line. A model uses a pattern to predict a new answer."),
  "A **linear model** with one input uses a straight line to make predictions. The ring at 6 km is an estimate. We still need a real delivery to check it. What does the other end of the line mean?",
  "Point out that only the three solid dots are recorded deliveries. Trace the line back to zero kilometres.");
page("pickup","What if you collect the pizza yourself?","Imagine ordering online while you’re at the pizza shop. You’ll collect the pizza at the counter. The rider travels 0 km. Does that mean you wait 0 minutes?",
  plot("pickup")+formula("0 km → ?","Follow the line back to the left edge. What was the kitchen doing before the rider set off?"),
  "Give your answer in minutes. Which part of the delivery time disappears, and which part remains?",
  "Wait for an answer before advancing. If someone says zero, have them separate preparing the pizza from carrying it.");
page("intercept","You found the starting point","At 0 km there is no ride. The kitchen still needs the 10 minutes we assumed for every pizza. That’s why the line starts above zero.",
  plot("intercept")+formula("10 + 2 × 0 = 10","The ring marks (0, 10). The first number is the distance. The second is the predicted wait."),
  "You found the **intercept**. It’s the predicted value where the line crosses the vertical axis at x = 0. What controls how steeply the line climbs from here?",
  "Ask whether a ten-minute intercept alone proves ten minutes of cooking. That interpretation depends on the assumption that the rider leaves immediately.");
page("slope","How quickly does the wait grow?","Compare two completed pizza orders. The first customer lives 1 km away and waits 12 minutes. The second lives 3 km away and waits 16 minutes.",
  plot("slope")+formula("4 ÷ 2 = 2 min/km","Move right by 3 − 1 = 2 km. Move up by 16 − 12 = 4 minutes. Divide the extra minutes by the extra kilometres."),
  "That rate is the **slope**. It tells us how much the prediction changes for each one-unit step along the x-axis. Which rider would give us a steeper line?",
  "Use the two dashed steps to explain the division. Invite a prediction before comparing riders on identical trips.");
decide("riders","Which rider needs more time for one extra kilometre?","Two shops prepare the same pizza in 10 minutes. Both customers live 4 km away. Only the riders’ travel rates differ. Now move both customers to 5 km.",
  table("At 4 km|Rider A|Rider B","Time per kilometre|2 minutes|5 minutes","Travel time|4 × 2 = 8 min|4 × 5 = 20 min","Total with preparation|10 + 8 = 18 min|10 + 20 = 30 min"),
  [["Rider A","A needs 2 extra minutes. How long does B take for that same kilometre?"],["Rider B","Yes. B needs 5 extra minutes. A needs only 2."],["Same increase","They travel the same extra distance. Compare the minutes per kilometre."]],
  "Predict both new totals. Keep preparation fixed and change just the distance.",
  "Ask why comparing A at 4 km with B at 5 km would be misleading. Reveal the totals next.");
page("weight","Why did the same extra kilometre add different times?","Both riders start with the same 10-minute kitchen wait. Give each rider the same 4 km trip, then the same 5 km trip.",
  table("Rider|Travel rate|Total at 4 km|Total at 5 km|Change in time",
    "A|2 min/km|10 + 8 = 18|10 + 10 = 20|+2 min",
    "B|5 min/km|10 + 20 = 30|10 + 25 = 35|+5 min"),
  "A **weight** controls how strongly a value contributes to the prediction. The distance weight is 2 min/km for A and 5 min/km for B. B’s wait increases more for the same change in distance.",
  "Keep preparation fixed. Ask which numbers to subtract within each row. Comparing 18 and 35 would change two things at once.");
decide("bias-guess","What if the kitchen takes 3 minutes longer?","Keep Rider A at 2 minutes per kilometre. Kitchen preparation rises from 10 minutes to 13 minutes. Who waits more extra time?",
  table("Customer|Distance|Wait with 10-min kitchen|Wait with 13-min kitchen",
    "Closer home|4 km|10 + 8 = 18 min|?",
    "Farther home|5 km|10 + 10 = 20 min|?"),
  [["Closer home","Both pizzas spend 3 extra minutes in the kitchen. Does distance change kitchen time?"],["Farther home","Distance stayed at 5 km and travel speed stayed at 2 min/km. Only kitchen time changed."],["Both wait 3 extra minutes","Yes. Preparation time is added once to every order, regardless of distance."]],
  "Predict both new totals before clicking. Keep the rider’s speed fixed and change only preparation time.",
  "Pause for students to compute 21 and 23 minutes before clicking. Confirm that the travel rate stayed at 2 minutes per kilometre.");
page("bias","Preparation time shifts every order equally","With Rider A fixed at 2 minutes per kilometre, adding 3 minutes in the kitchen raises every customer’s total wait by 3 minutes.",
  table("Kitchen wait|At 0 km|At 4 km|At 5 km",
    "10 minutes|10|18|20",
    "13 minutes|13|21|23",
    "Change|+3|+3|+3"),
  "Every customer waits 3 extra minutes. The **bias** is the fixed number added after multiplying by the weight. It sets the intercept on our graph.",
  "Ask whether the slope changed. This use of bias describes an added term. Fairness in predictions is a separate topic.");
page("roles","Why do the same two numbers have several names?","Different questions about the same example lead to different terms.",
  table("Question|Term|In this delivery rule",
    "What multiplies x?|Coefficient|2 in the expression 2x",
    "How steep is the line?|Slope|2 minutes per extra km",
    "What scales the distance input?|Weight|The model uses 2",
    "What number do we add?|Bias|10 minutes",
    "Where does the line cross at x = 0?|Intercept|At 10 minutes"),
  "These roles line up in a straight line with one input. A model with several inputs can have many weights.",
  "Ask which words describe the graph, then which describe how the model calculates a prediction.");
page("features","What does the shop know about one order?","Distance alone missed the rainy delay. Imagine a new model that also uses the number of items and the weather. Read the headings, then read one row.",
  table("Distance|Item count|Weather","4 km|2|Rainy"),
  "A **feature** is a property chosen to help predict the answer. Here we chose three. The **input** for this order is the set of values we supply together, 4 km, 2 items and rainy weather.",
  "Ask which feature has the value 2. A feature is the property. Its value belongs to one specific order. Our original model still takes only distance.");
page("target","What do we have to wait to find out?","Return to our distance-only model. On a new 4 km order the shop predicts 18 minutes. This customer actually waits 21 minutes.",
  flow("Before training|Choose what to predict. The target is total time from checkout to arrival.","At checkout|Use 4 km to estimate 18 minutes. This estimate is the prediction.","After delivery|Record the actual wait, 21 minutes. This is the target value for this order."),
  "We missed by 3 minutes. How could we write the estimate and the recorded answer without mixing them up?",
  "Ask what the model sees at checkout. Only the distance. A new order can have a different observed time from D, E or F.");
page("hat","Why does one y wear a hat?","Write y for the recorded wait. Put a little hat on it when you mean the model’s best estimate. Read ŷ aloud as “y-hat”.",
  formula("ŷ = 18 minutes　　 y = 21 minutes","The app displays 18 at checkout. We learn the actual 21 only when the pizza arrives."),
  "A hat marks a **prediction**. If the rider had arrived in 17 minutes, which value would change?",
  "Only y would change. Keep the checkout prediction fixed. Now rebuild that prediction in symbols.");
page("write-rule","Build the formula one piece at a time","Replace the numbers in our 4 km estimate with letters one at a time.",
  table("Step|Same calculation","Start with numbers|18 = 2 × 4 + 10","Distance 4 km → x|Predicted minutes = 2 × x + 10","Rate 2 min/km → weight w|Predicted minutes = w × x + 10","Fixed 10 min → bias b|Predicted minutes = w × x + b","Prediction → y-hat|ŷ = w × x + b"),
  "Read it aloud: y-hat equals w times x plus b. Which two numbers stay fixed for the next order?",
  "Ask for 2 and 10 and their units. Remind students only the distance changes when the same model receives another order.");
page("symbols","Read the formula one symbol at a time","The shorter spelling ŷ = wx + b hides a multiplication sign between w and x. Here w and b are our model’s **two parameters**.",
  table("Symbol|Say it|Role in our model|Here",
    "x|ex|Input value (distance for this order)|4 km",
    "w|double-u|Weight · Parameter 1 (learned)|2 min/km",
    "b|bee|Bias · Parameter 2 (learned)|10 min",
    "ŷ|y-hat|Model output (prediction at checkout)|18 min",
    "y|why|Actual target value (observed later)|21 min"),
  "The customer’s order supplies the **input** x. The model returns the **output** ŷ using its two stored **parameters**, w and b.",
  "Cover the right column. Ask for each value with its unit. Emphasize that w and b are the exact two parameters promised in our 4B opening question.");
page("term-map","One map for every ML word so far","Check how these core terms fit together on the same 4 km pizza order.",
  table("Term|Plain meaning|In our 4 km order",
    "Feature|A measurable property we choose|Delivery distance",
    "Input (x)|The value supplied for one specific case|4 km for this order",
    "Parameter (w, b)|A number inside the model learned from data|Weight 2 min/km and bias 10 min",
    "Output / Prediction (ŷ)|The estimate the model returns|18 minutes at checkout",
    "Target value (y)|The true answer observed afterward|21 minutes at arrival"),
  "Keep these roles separate: **inputs** change with every new customer, while learned **parameters** stay fixed inside the model when making predictions.",
  "Pause for 30 seconds and point to input vs parameter vs output. Ask what changes when Sara orders from 7 km instead of 4 km: only x and ŷ.");
const knobs=(mode:string)=>{
  const step=mode==="noisy"?"0.01":"0.5";
  return plot(mode)+`<div class="controls"><label>Weight · min/km <b data-w></b><input aria-label="Weight" type="range" min="0" max="5" step="${step}" value="1"></label><label>Bias · minutes <b data-b></b><input aria-label="Bias" type="range" min="0" max="14" step="${step}" value="6"></label><output></output><div><button data-fit>Fit line</button> <button data-reset>Reset</button></div></div>`;
};
page("loss","Which line would you keep?","A customer 3 km away waited 16 minutes. Another customer 5 km away waited 20. Try two rules on these orders. A smaller total miss is better.",
  table("Rule|At 3 km|At 5 km|Total minutes missed","1 min/km + 10 min|13 instead of 16|15 instead of 20|3 + 5 = 8","2 min/km + 10 min|16 instead of 16|20 instead of 20|0 + 0 = 0"),
  "A **loss** is a number that measures how wrong predictions are. Here we added the sizes of the mistakes. We’ll soon see why Python uses squared mistakes.",
  "Ask which rule to keep. The second. What if neither rule were perfect? This gives fitting a clear goal before students move the sliders.");
page("tune","Can you drive the total miss to zero?","Suppose the shop lost its rule and kept only three completed orders. Drag both sliders to shrink the total miss, then try Fit line.",
  knobs("tune"),"Each dashed gap is a prediction error. Which slider tilts the line, and which shifts it up? Press Esc to leave a slider.",
  "Start from weight 1 and bias 6. Ask which control changes steepness. Watch Total miss hit 0.00 at weight 2 and bias 10. Reset and invite a second attempt.");
page("training","What did you do when you moved the sliders?","You changed two numbers until the line matched the three orders. When you pressed Fit line, the computer found those numbers using the same distances and waits.",
  flow("Training|Learning from examples. Here we use three completed pizza orders.","Fitting|Choosing values that reduce prediction errors. Here the weight is 2 and the bias is 10.","Inference|Using the learned rule for a new order. At 4 km we predict 18 minutes."),
  "During training the parameters can change. During inference the model keeps them fixed and receives a new input.",
  "Ask if the model needs to train again for a 6 km order. Have students identify which value changes.");
page("billions","How does our model compare with a 4B LLM?","Every linear model learns one weight per feature plus one bias. Watch how parameter counts grow across today’s real examples.",
  table("Model example|Features|Weights + bias|Parameters",
    "Pizza delivery (distance only)|1|1 + 1|2",
    "CarPrice (year, km, engine)|3|3 + 1|4",
    "DeliveryCheck (5 checkout clues)|5|5 + 1|6",
    "4B large language model|Millions of connections|Layered weights + biases|≈ 4,000,000,000"),
  "Now our opening question has an answer: **B stands for billion**, so a 4B model stores about 4,000,000,000 learned parameters across layers. Count alone never guarantees accuracy.",
  "Return to the opening 4B hook slide. Ask if adding 1,000 more orders adds 1,000 parameters to the pizza line. No, it still has two.");

page("lab-repo","Your first Python lab","Use the slides repository for today’s notebook and practice data. The bootcamp repository contains the wider course examples.",
  '<div class="menu">'+repoLinks+'</div>',
  "Open **decks/day1/lab/saturday.ipynb** in Jupyter. Each block of code is called a cell. Press Shift + Enter to run the selected cell.",
  "Use a Python environment with pandas and scikit-learn. Keep the three fictional CSVs beside the notebook. Press O to find both links again.");
page("shape","Why does Python need double brackets?","Scikit-learn is a Python library for machine learning. It expects an input table X with one row per example and one column per feature.",
  table("Python value|Shape|How to read it",
    "[1, 3, 5]|One list|No separate row and column structure",
    "[[1], [3], [5]]|3 rows × 1 column|Three orders, distance only",
    "[[1, 2], [3, 4], [5, 1]]|3 rows × 2 columns|Distance and item count",
    "[[4]]|1 row × 1 column|One new 4 km order"),
  "For one answer per order, y can be a simple list like [12, 16, 20]. Keep the rows in matching order.",
  "Ask whether [[4, 6, 8]] represents three orders. It describes one order with three features.");
page("first-fit","Can Python recover the same two numbers?","We want to predict a number, the wait in minutes. Learning a straight line for that task is called **linear regression**. Give Python only distances and total waits.",
  code(`from sklearn.linear_model import LinearRegression

X = [[1], [3], [5]]  # km
y = [12, 16, 20]     # minutes
line = LinearRegression()
line.fit(X, y)       # learn from paired rows
print(line.coef_[0].round(2))
print(line.intercept_.round(2))`,"2.0   min/km\n10.0   minutes"),
  "The trailing underscore marks a learned value. coef_[0] gives the first weight (2 min/km). intercept_ gives the fixed wait (10 minutes).",
  "Ask what happens if you read the attributes before fit. Rounding hides tiny differences in computer arithmetic.");
page("predict","Use the fitted rule on three new orders","The predict method takes the new rows in order. It returns one estimate for each row.",
  code(`# Keep one distance per row.
trips = [[4], [6], [8]]
minutes = line.predict(trips)
print(minutes)`,"[18. 22. 26.]"),
  "The longest training trip was 5 km. Predicting beyond that range is called **extrapolation**. We have less evidence there.",
  "Ask students to work out 6 km by hand. The output decimals indicate numeric values. The library has no idea these represent minutes.");
function lab(id:string,time:string,name:string,intro:string,steps:string[],done:string,note:string){
  slides.push({id,part,layout:"demo",eyebrow:time+"   •   Your turn",title:name,subtitle:intro,
    steps:steps.map((text,i)=>({label:["Start","Try","Explain"][i]!,text})),rule:done,notes:note});
}
lab("practice-one","9:50 AM to 10:00 AM","Your first fit","Notebook 1  •  Rebuild the three-order model in a fresh cell.",
  ["Enter X and y. Check the shape of each row.","Fit the model. Predict 0 km and 4 km.","Name both learned numbers and their units."],
  "Check your work against 10 and 18 minutes. Which answer is the intercept?",
  "Allow ten minutes. Ask one pair to explain why predict needs [[4]]. If setup stalls, have pairs trace each line on paper.");
section(2,"When the perfect line breaks","Our 4 km estimate was 18 minutes. The busy kitchen took the total to 25 minutes and rain took it to 26 on another trip. How do we choose a line when timings vary?","Return to the three orders first. Ask if a single 3 km input could yield both 16 and 19 from one rule.");
page("conflict","Can one line hit all five orders?","Return to the three quiet deliveries used to train our line. Add two new trips, one at 3 km and one at 5 km. Each now has a different time from the original trip.",
  table("Distance|Original time|New observation|Possible explanation",
    "1 km|12 min|No new trip|Same data as before",
    "3 km|16 min|19 min|Rain",
    "5 km|20 min|18 min|Quiet road"),
  "At 3 km a line has just one height. It cannot pass through both 16 and 19. We need a way to compare imperfect lines.",
  "Pause for a proof using only the 3 km row. Point out that weather is a hypothesis. We have not established a cause.");
page("square","How can we measure a miss?","For this exercise, subtract the observed time from the prediction. A positive difference means we guessed too high.",
  table("Prediction|Observed|Difference|Difference × itself",
    "18|15|+3 minutes|3 × 3 = 9",
    "18|21|−3 minutes|(−3) × (−3) = 9"),
  "The differences cancel when added. Squaring each one first gives 9 + 9 = 18. Their mean, the sum divided by two, is 9.",
  "Show that the original errors add to zero even though both customers got a wrong estimate. Ask what a perfect score would be.");
page("five-errors","How do we compare two imperfect lines?","Use our original rule, 10 minutes plus 2 per kilometre. The three quiet orders match exactly. Only the two new deliveries contribute to the score.",
  table("Distance|Prediction|Actual|Prediction − actual|Squared error","3 km|16 min|19 min|−3 min|9","5 km|20 min|18 min|+2 min|4"),
  "The **mean squared error (MSE)** averages all five squared errors, including the three zeros. We get (0 + 0 + 0 + 9 + 4) ÷ 5 = 2.60 minutes squared.",
  "Ask why dividing by two would give the wrong answer. All five orders count, even the ones we got right.");
page("noisy","Find a compromise for all five dots","On the three quiet orders you could erase every gap. With five orders, try a weight of 2 and a bias of 10. Then choose Fit line. Which rule leaves smaller mistakes overall?",
  knobs("noisy"),"The original line scores 2.60. The new line reaches about 2.21. Both still miss some orders. What other information could help distinguish two deliveries at 3 km?",
  "Try 2 and 10 first. MSE is 2.60. The fitted line gives about 2.21. Ask why the original kitchen time moved. Esc releases the slider.");
decide("which-answer","What should the app learn next?","The shop has 300 completed orders. The team wants to predict a wait, send late warnings and discover similar kinds of orders. Which task has no recorded answer to learn from?",
  table("Order|Distance|Items|Actual wait","1|5.5 km|1|18 min","2|7.2 km|1|31 min"),
  [["Predict minutes","Both rows have an actual wait. We can check predictions against it."],["Flag waits over 30 min","We can work out both answers from the recorded times. Only order 2 was late."],["Group similar orders","Exactly. We have measurements, but nobody supplied group names."]],
  "Which two tasks can we check directly against the times recorded at delivery?",
  "Use the first two rows of delivery_late.csv. Keep the task separate from the data. The same table supports different questions.");
page("supervised","Do we know the answers in the examples?","We can check a predicted wait against the actual minutes. We can also turn those minutes into a yes or no. We have no answer column for the groups.",
  table("Question|Answer in the training data|Learning task",
    "How many minutes?|Duration, e.g. 31|Regression predicts a number",
    "Will it be late?|Late, e.g. yes|Classification chooses a category",
    "Which orders look alike?|No group labels supplied|Clustering finds similar groups"),
  "Recall our morning map: **supervised learning** uses examples with known answers, while **unsupervised learning** finds structure without supplied answers. Let’s start by predicting minutes.",
  "Ask whether using numbers for labels changes the task. A yes/no encoded as 1/0 remains a category.");
decide("time-check","Which clue would you trust at checkout?","A customer has just paid. The app must show a delivery estimate now. The completed order record will eventually contain both of these numbers.",
  table("Field|Value|When it was recorded","Estimated preparation|11 min|When the customer paid","Actual preparation|14 min|When the pizza left the kitchen"),
  [["Use the estimate","Yes. The app already has 11 minutes when the customer pays."],["Use the actual time","14 is more precise, but we only learn it after the pizza is ready."],["Use both","Using both still requires a number from the future."]],
  "Why might a model that used the actual preparation time look impressive in a notebook but fail in the live app?",
  "Ask students to act out checkout and pickup. If the prediction were made at pickup instead, both fields would be known.");
page("checkout","Freeze the clock at checkout","A prediction moment is the instant the app must give its answer. We can only use clues that exist by that moment.",
  flow("Checkout|6.8 km, 3 items, 11 minutes estimated prep.","Food ready|We can now measure actual prep time.","Doorstep|We finally know total delivery time."),
  "Data leakage means the model gets information it would lack when making a real prediction. Using actual prep at checkout leaks future information.",
  "Ask which clues become usable if we move the prediction moment to pickup. Distinguish estimated prep from final prep.");
page("safe","Choose the columns before training","Open the fictional delivery_late.csv in notebook 2. Each of its 300 rows is a completed order. We want to predict total minutes at checkout. The column is called delivery_mins.",
  table("Columns|Role|Reason",
    "distance_km, item_count|Use|Known from the basket and address",
    "estimated_prep_mins|Use|Kitchen estimate at checkout",
    "is_rainy, is_peak_hour|Use|1 means yes, 0 means no",
    "actual_prep_mins, is_late|Exclude|Only known later",
    "order_id|Exclude|A record key with no travel meaning"),
  "Keep delivery_mins in y. Putting the answer inside X would let the model copy it.",
  "Ask why the ID and actual prep are excluded for different reasons. A unique ID can also accidentally reflect ordering.");
page("build-table","How do we keep the answers separate?","In our first fit, X contained one distance per order. We can now supply five clues per row. Keep one matching delivery time in y for each row.",
  code(`import pandas as pd
orders = pd.read_csv("delivery_late.csv")
features = ["distance_km", "item_count",
            "estimated_prep_mins", "is_rainy",
            "is_peak_hour"]
X = orders[features]         # five clues
y = orders["delivery_mins"]  # one answer
print(X.shape, y.shape)`,"(300, 5)  (300,)"),
  "The first number counts rows. X has five columns. The comma in (300,) means y is a single list of 300 values. Which orders should we use to check the model?",
  "Point to the exact column names. Ask why delivery_mins appears only in y. The order of rows must match.");
decide("unseen","What would convince you the model works?","A model remembers every training order and repeats its recorded time perfectly. Tomorrow a new order arrives. How could we have checked whether the model was ready?",
  formula("300 orders · 0 minutes missed","The model has already seen all 300 answers."),
  [["Repeat the same orders","That checks memory again. We still haven’t seen a new case."],["Hold back some orders","Yes. Hide their answers during training, then compare predictions with the recorded waits."]],
  "If we keep trying new models on those hidden orders, are they still a fair final exam?",
  "Ask for the school analogy. Use separate practice, mock and final exams. Explain that a final exam can influence decisions if reused.");
page("split","Why keep some orders hidden?","Split our 300 orders into three groups that never overlap. Keep each order’s inputs and answer together. The model sees only the training answers while learning.",
  '<div style="width:100%"><div style="display:flex;height:76px;text-align:center;font-size:22px;line-height:76px"><b style="width:60%;background:var(--cyan2);color:var(--paper)">180 training</b><b style="width:20%;background:var(--panel)">60 validation</b><b style="width:20%;border:2px dashed var(--coral)">60 test</b></div>'+table("Practice|Mock exam|Final exam",
    "Training teaches the model.|Validation helps us choose a model.|Test checks the final choice once.")+'</div>',
  "We choose using validation results. Only after we stop making changes do we open the test set. Repeatedly choosing from test results spoils the final exam.",
  "Ask which group may influence a decision to change the model. The final group stays sealed until choices are frozen.");
page("split-code","How do we get 180, 60 and 60 orders?","Keep 20% of 300 for the test. From the 240 remaining orders, take one quarter for validation. Python’s train_test_split keeps the clues and answers paired.",
  code(`from sklearn.model_selection import train_test_split
# Reserve 60 orders for the final check.
X_pool, X_test, y_pool, y_test = train_test_split(
    X, y, test_size=0.20, random_state=42)
# Reserve 60 of the remaining 240 for validation.
X_train, X_val, y_train, y_val = train_test_split(
    X_pool, y_pool, test_size=0.25, random_state=42)
print(len(X_train), len(X_val), len(X_test))`,"180  60  60"),
  "The random seed, random_state=42, repeats the shuffle for the same data and setup. Keep it fixed so each model faces the same orders.",
  "Explain that the second call gives its held-out portion the role of validation. A time-based split may suit future weeks better.");
decide("one-guess","What if we could give everyone just one estimate?","Suppose five completed orders took 12, 16, 18, 20 and 41 minutes. Imagine the last time rises to 141 minutes. Which summary stays the same?",
  table("Wait times|Sum divided by five|Middle after sorting","12, 16, 18, 20, 41|107 ÷ 5 = 21.4|18","12, 16, 18, 20, 141|207 ÷ 5 = 41.4|?"),
  [["The average","The sum rose by 100. The average rises by 20 minutes."],["The middle value","Exactly. There are still two shorter waits and two longer waits."]],
  "Would our five-clue model be worth using if it couldn’t beat that simple middle guess?",
  "Ask for a baseline before introducing the word. Return to the 180 training orders after the example.");
page("baseline","What would a simple guess achieve?","The 141-minute delay changed the average. The middle value stayed at 18. This middle value is the **median**. Our first strategy gives every customer the training median.",
  formula("12　16　<b>18</b>　20　41","Five sorted practice trips. Two fall below 18 and two above."),
  "A **baseline** is a simple reference we try to beat. For our 180 training orders, we average the two middle values. How should we measure how far off the guesses are?",
  "Replace 41 with 141 and ask whether the middle value changed. The real training median in this lab is 23.");
page("mae-first","How many minutes off are we?","Take our 18-minute guess and try it on three other example orders. A guess 2 minutes too high still missed by 2 minutes. Count the size of each miss.",
  table("Actual time|Guess|Difference|Absolute error",
    "16|18|+2|2 min",
    "18|18|0|0 min",
    "22|18|−4|4 min"),
  "The size of a miss is its **absolute error**. Average those sizes to get **mean absolute error (MAE)**. Here (2 + 0 + 4) ÷ 3 = 2 minutes.",
  "Contrast these three check cases with the five training examples. Ask which number would make sense to a customer.");
page("dummy","Measure the baseline on new orders","Now use all 180 training orders. DummyRegressor learns one fixed guess from their answers. We’ll measure the miss on the other 60 validation orders.",
  code(`from sklearn.dummy import DummyRegressor
from sklearn.metrics import mean_absolute_error
baseline = DummyRegressor(strategy="median")
baseline.fit(X_train, y_train)
guess = baseline.predict(X_val)
print(guess[0])
print(round(mean_absolute_error(y_val, guess), 2))`,"23.0 minutes\n5.37 minutes MAE"),
  "23 is the guess for every order. 5.37 is the average miss across the 60 validation orders. These numbers answer different questions.",
  "Use the names from notebook 2. Ask students what a model with MAE 6 would tell us. It loses to this reference.");
page("preprocess","What if a clue is missing or written as text?","Our five clues are already numbers. Imagine that tomorrow one order has a blank distance and the delivery zone says East. What should we send to a model that needs numbers?",
  table("Problem|Learn from training rows|Apply to a new row",
    "Missing distance|Median of 2, 4, 9 is 4|Fill the blank with 4 km",
    "Zone is text|Seen zones are East and West|East becomes [1, 0]",
    "Large distance values|Change the units consistently|2,000 metres becomes 2 km"),
  "Preparing values is **preprocessing**. Filling a blank is **imputation**. One yes/no column per category is **one-hot encoding**. Resizing numbers is **scaling**.",
  "Ask why giving West a code of 2 might imply a misleading order. Keep the same zone column order on new rows.");
page("pipeline","Why save the whole recipe?","Yesterday, East meant [1, 0]. What if the app silently swaps the columns today? The model would read East as West. We need to reuse the same steps in the same order.",
  flow("Learn with fit|An estimator learns from examples, such as the training median of 4 km.","Prepare with transform|A transformer uses those learned values. A blank distance and East become [4, 1, 0].","Predict with predict|The predictor takes the prepared row and returns an estimate in minutes."),
  "ColumnTransformer applies different steps to different columns. Pipeline chains those steps with the model. Fit it on training rows only. Tomorrow we’ll build one.",
  "Ask which step learns the median. Tomorrow students will wire these objects together. Explain how learning on the full table leaks validation information.");
page("workflow-map","Five steps for an honest comparison","Record decisions in this order so another student can repeat the experiment.",
  table("Step|Delivery example",
    "1  Frame and inspect|Predict minutes at checkout. Check duplicates and missing values.",
    "2  Split|Reserve validation and test rows before learning anything.",
    "3  Choose|Define the median baseline and a candidate line.",
    "4  Fit|Learn both rules from training rows only.",
    "5  Compare|Score the same validation rows. Inspect misses. Save test for last."),
  "Checkpoint  •  If a new model uses different validation orders, how will you know whether it simply had easier cases?",
  "Expected answer is that we cannot tell. Require one shared split for each comparison.");
lab("practice-two","10:50 AM to 11:00 AM","Build the baseline","Notebook 2  •  Read delivery_late.csv and check for missing or duplicate records.",
  ["Select the five checkout clues. Set delivery_mins aside.","Make both splits. Print the three row counts.","Fit the median baseline and report validation MAE."],
  "Expect 180, 60 and 60 rows. Explain 23 versus 5.37 in words. Break until 11:15 AM.",
  "Allow ten minutes. Check that students used only training answers for the median. Leave the next chapter on screen through the break.");
section(3,"Leakage Detective","A colleague reports an almost perfect prediction. Which clues would you ask to see first?","Restart at 11:15 AM. Ask students to play the customer with an empty basket, then checkout, then pickup. Which fields exist at each point?");
page("audit","Inspect the order before you fit","A perfect-looking result can come from accidentally passing a future answer into the model.",
  code(`# Inspect the first completed order.
print(orders.loc[0, [
    "estimated_prep_mins",
    "actual_prep_mins",
    "delivery_mins",
    "is_late"
]])`,"estimated_prep_mins   8\nactual_prep_mins       8\ndelivery_mins            18\nis_late                         0"),
  "Both preparation values happen to be 8. Only the estimate was available at checkout. Explain why a column can still leak information when its value looks harmless.",
  "Ask a pair to defend each column by saying when it becomes known. Then ask them to remove future fields without dropping the rows.");
lab("practice-three","11:15 AM to 11:45 AM","Leakage Detective","Notebook 3  •  Work in pairs. One person builds the model. The other audits the information available at checkout.",
  ["Write the question and reject two unsafe fields.","Fit LinearRegression on the safe training rows. Compare validation MAE with 5.37.","Find the biggest absolute error and inspect that order."],
  "Submit a prediction moment, two rejection reasons, both scores in minutes and one miss.",
  "Allow 5 minutes for the column audit, 15 to code and 10 to swap roles and explain. Look for a shared split and no test scoring.");

page("delivery-review","Did the five clues earn their place?","Leakage Detective compared two rules on the same 60 validation orders. Both predicted total minutes using only information available at checkout.",
  table("Rule|Average miss|Order 109, actual wait 15 min","Training median|5.37 min|23 min, 8 min too high","Line using five clues|3.67 min|24.45 min, 9.45 min too high"),
  "The line cuts the average miss by 1.70 minutes. It still does worse for order 109. Could we use this same comparison to judge a used-car price?",
  "Reveal after students have written their own recommendation. Order 109 has row index 108. Ask whether an average guarantees every prediction improved.");
section(4,"How much is this car worth?","A price is a number. Can the same method that predicts minutes also predict a used car’s price?","Start at 11:45 AM. Ask which clues a buyer sees before agreeing a price. Record two guesses in lakh.");
page("car-data","Meet the 150 cars","A lakh is 100,000 rupees. Each row records the year, kilometres driven, engine size in cubic centimetres and a sale price.",
 table("Year|Kilometres|Engine size|Price in lakh","2020|89,700|800 cc|26.63","2015|144,600|1,800 cc|33.44"),
 "Regression estimates a numerical quantity. For these sales, price_lakh is the target. Which features might help?",
 "These are real rows from the fictional lab file. Ask why the older car might be more expensive. Avoid claiming that engine size caused the difference.");
page("many","How can one rule use several clues?","Give each feature its own weight. Multiply each value by its weight, add the products, then add the bias. Try this simplified car rule.",
 table("Input|Value|Example weight|Contribution","Age in years|5|−1 lakh per year|−5 lakh","Distance in 10,000 km units|6|−0.5 lakh per unit|−3 lakh","Engine size in litres|1.3|10 lakh per litre|+13 lakh"),
 "With a bias of 25 lakh, the prediction is −5 − 3 + 13 + 25 = **30 lakh**. These practice weights use different units from cars.csv.",
 "Ask which term would change if one extra year passed with no driving. Point out how the negative weight lowers the estimate.");
page("dot","The weighted sum is a dot product","Last week we put numbers in an ordered list called a vector. Pair the weight vector with the input vector in the same order.",
 formula("[−1, −0.5, 10] · [5, 6, 1.3] = 5","(−1 × 5) + (−0.5 × 6) + (10 × 1.3) = −5 − 3 + 13"),
 "The dot means multiply matching entries and add them. The model then adds its bias. We write this as **ŷ = w · x + b**.",
 "Have a student explain why 5 is not the final price. Ask what goes wrong if engine size and age trade positions.");
page("least-squares","How does the computer pick the weights?","Ordinary least squares (OLS) chooses weights and a bias that minimize the sum of squared training errors.",
 table("Try a rule|Three errors|Sum of squares","First attempt|3, 0, −3|9 + 0 + 9 = 18","Closer attempt|1, 0, −1|1 + 0 + 1 = 2","Perfect fit if possible|0, 0, 0|0"),
 "Dividing every sum by the same row count keeps the same winner. That is why the line playground used mean squared error.",
 "Call the score a loss, a number training tries to reduce. Ask why the smallest training loss might still lose on new cars.");
page("gradient","One way to search is to walk downhill","Gradient descent takes small steps that reduce a loss. A gradient tells us which way the loss increases most steeply. We step the other way.",
 flow("Try a value|Guess 4 for a target of 10. Squared error is 36.","Move closer|Guess 7. The squared error drops to 9.","Repeat|Guess 8.5. The squared error drops to 2.25."),
 "This example closes half the gap per step. Scikit-learn’s LinearRegression solves least squares directly for our data.",
 "Ask what a dangerously large step could do. Separate the goal of minimizing squared error from the method used to find the answer.");
page("cars-errors","Which mistakes would a seller notice?","Use three practice sales. We will score the same three predictions four ways. All prices are in lakh.",
 table("Car|Actual y|Predicted ŷ|Prediction − actual|Meaning","A|8|9|+1|Too high","B|10|10|0|Exact","C|12|11|−1|Too low"),
 "The average signed difference is zero. Two sellers still received incorrect estimates. What should our score count?",
 "Ask which customer might list too high. Some texts use residual for actual minus prediction. Keep this deck’s stated sign convention.");
page("car-mae","MAE gives the average miss in lakh","Take the size of each error before averaging. Each extra lakh of error adds the same amount to the total.",
 formula("(|+1| + |0| + |−1|) ÷ 3","Vertical bars mean absolute value. The three sizes are 1, 0 and 1."),
 "MAE = 2 ÷ 3 ≈ **0.67 lakh**. That is roughly PKR 67,000 per car. The symbol ≈ means approximately equal.",
 "Ask how to explain the score without saying MAE. It is an average, not a promise about every prediction.");
page("mse","MSE gives big misses extra weight","Square each miss, then take the mean. Two sets of errors can have identical MAE but very different squared error.",
 table("Miss sizes in lakh|MAE|Squared sizes|MSE","1, 0, 1|2 ÷ 3|1, 0, 1|2 ÷ 3 ≈ 0.67","2, 0, 0|2 ÷ 3|4, 0, 0|4 ÷ 3 ≈ 1.33"),
 "MSE is measured in **lakh squared**. The second set has one larger mistake, so it gets a higher penalty.",
 "Ask which rule to prefer if one badly overpriced car is especially damaging. Point to the units before moving on.");
page("rmse","How do we get back to lakh?","A square root asks which nonnegative number multiplied by itself gives the value inside the root. For example, √9 = 3 because 3 × 3 = 9.",
 formula("RMSE = √(2 ÷ 3) ≈ 0.82 lakh","Root mean squared error takes the square root after averaging the squares."),
 "RMSE is back in price units. It remains more sensitive to a large error than MAE.",
 "Ask why taking the square root of each square before averaging would instead produce MAE.");
page("variance","How spread out are the actual prices?","Before scoring R², measure how much the actual prices vary on their own. Our three car prices are 8, 10 and 12 lakh, so their average is 10 lakh.",
 table("Car|Actual price|Gap from average (10)|Squared gap",
  "A|8 lakh|−2 lakh|4",
  "B|10 lakh|0 lakh|0",
  "C|12 lakh|+2 lakh|4"),
 "**Variance** is the average squared spread around the average: (4 + 0 + 4) ÷ 3 ≈ **2.67 lakh²**. Bigger variance means the prices are more spread out.",
 "Compare [10, 10, 10] (variance 0) with [8, 10, 12] (variance 2.67) and [2, 10, 18] (variance 42.67). Note that total squared spread 8 becomes our R² reference on the next slide.");
page("r2-reference","Could we just guess the average price?","R², pronounced R-squared, compares our model’s squared errors against the natural spread (total variance error = 8) around the average price of 10.",
 table("Actual|Model guess|Model squared error|Mean guess|Mean squared error","8|9|1|10|4","10|10|0|10|0","12|11|1|10|4","Total| |2| |8"),
 "The model leaves 2 ÷ 8 = one quarter of the reference error. R² measures the share removed.",
 "Ask students to calculate the last column. This reference uses the scored answers only in the metric. A deployable baseline must learn from training rows.");
page("r2","Can R² go below zero?","Subtract the remaining share from one. Our answers vary in price, so the reference error is greater than zero.",
 table("Model error total|Calculation|R²|Reading","0|1 − 0/8|1|Perfect","2|1 − 2/8|0.75|75% less squared error","8|1 − 8/8|0|Ties the mean","12|1 − 12/8|−0.50|Worse than the mean"),
 "An R² of 0.75 describes error reduction. It does not mean 75% of prices were correct.",
 "Ask what would happen if all actual prices were identical. The reference error would be zero, so this fraction would be undefined.");
page("score-python","Check the three sales in Python","Each scoring function receives actual values first and predictions second. Round only the output.",
 code(`from sklearn.metrics import (
    mean_absolute_error, mean_squared_error, r2_score)
y = [8, 10, 12]
pred = [9, 10, 11]
mse = mean_squared_error(y, pred)
print(round(mean_absolute_error(y, pred), 2))
print(round(mse, 2), round(mse ** 0.5, 2))
print(r2_score(y, pred))`,"0.67\n0.67  0.82\n0.75"),
 "In Python, ** raises a number to a power. A power of 0.5 takes its square root. Which score can you explain directly in rupees?",
 "Ask students to change 11 to 8 before rerunning. MAE and RMSE are in price units. R² has no units.");
page("car-fit","Train on cars and compare with a median","Notebook 4 splits the 150 cars into 90 training, 30 validation and 30 test rows. Keep those same rows when adding a feature.",
 code(`columns = ["year", "km_driven"]
model = LinearRegression()
model.fit(train[columns], train["price_lakh"])
prices = model.predict(val[columns])
# Compare on the same validation cars.
mae = mean_absolute_error(val["price_lakh"], prices)
print(round(mae, 2))`,"3.52 lakh MAE\n\nMedian baseline\n5.89 lakh MAE"),
 "The line cuts average error by about 2.37 lakh on these validation cars. Where is it still going wrong?",
 "Ask whether this is the expected saving on every future car. Validation estimates can vary. The notebook fits both models.");
page("car-misses","Inspect both ends of the error list","Subtract actual price from predicted price. Sort from high to low for overestimates and low to high for underestimates.",
 table("Car|Predicted|Actual|Difference","2020, 800 cc|33.43|26.63|+6.80 lakh","2015, 1,800 cc|22.65|33.44|−10.79 lakh"),
 "These two misses suggest an experiment. Add engine_cc and check all 30 validation cars before deciding whether it helps.",
 "Use notebook 4 to show nlargest and nsmallest. Two cars suggest a question. They cannot establish the answer.");
lab("practice-four","12:40 PM to 1:00 PM","CarPrice","Notebook 4  •  Can engine size improve our two-feature model?",
 ["Record the median and two-feature scores.","Add engine_cc. Keep the same split and compare MAE and R².","Inspect the biggest overestimate and underestimate again."],
 "Write one recommendation in lakh and one limitation. Lunch and prayer break from 1:00 PM to 2:00 PM.",
 "Allow 20 minutes. Expect MAE to move from 3.52 to about 2.03. Ask why a smaller average error can still hide a bad individual miss.");
section(5,"Should we warn the customer?","Two minutes late matters when you promise delivery in half an hour. What does the app need to predict now?","Resume at 2:00 PM. Vote on 30 minutes before showing the boundary. Ask what harm a false alarm might cause.");
page("binary","Turn a time into a yes/no question","A class is a category. Binary classification has two possible classes. Here the positive class means the order took more than 30 minutes.",
 table("Actual time|Condition|Label|Meaning","29 min|29 > 30 is false|0|On time","30 min|30 > 30 is false|0|On time","31 min|31 > 30 is true|1|Late"),
 "We use past times to make training labels. At checkout we must leave delivery_mins out of the inputs.",
 "Ask why 0 does not mean zero minutes. A number used as a category carries a different meaning.");
page("why-logistic","Why change the model?","A line can estimate minutes. If we use a straight line directly for the chance of being late, it can go below zero or above one.",
 table("Example output|As a percentage|Valid probability?","−0.3|−30%|No","0.4|40%|Yes","1.4|140%|No"),
 "We could compare predicted minutes with 30. Logistic regression addresses a different question directly, the probability of the late class.",
 "Ask which is more useful to dispatch, a bare yes or an estimate of risk. A probability must stay between 0 and 1.");
const sigmoid=Array.from({length:121},(_,i)=>[60+4*i,260-220/(1+Math.exp(6-i/10))].join(",")).join(" ");
page("sigmoid","How does a score become a probability?","Logistic regression first calculates a weighted sum plus bias. The sigmoid is an S-shaped function that turns this score into a value between 0 and 1.",
 `<svg viewBox="0 0 620 300" role="img" aria-label="Sigmoid curve through score zero and probability one half"><path d="M60 40V260H540 M60 150H540 M300 40V260" stroke="var(--rule)" fill="none"/><polyline points="${sigmoid}" fill="none" stroke="var(--cyan)" stroke-width="5"/><circle cx="300" cy="150" r="7" fill="var(--coral)"/><text x="10" y="45">1</text><text x="10" y="155">0.5</text><text x="10" y="260">0</text><text x="50" y="285">−6</text><text x="295" y="285">0</text><text x="530" y="285">6</text><text x="65" y="24">Probability of late</text><text x="380" y="285">Score</text></svg>`+formula("0 → 0.50","Score −2 gives about 0.12. Score +2 gives about 0.88."),
 "Despite its name, logistic regression is used here for classification. We still need a rule for when to act.",
 "Trace the curve left to right. Ask where equally likely classes meet. The horizontal axis is the combined score, not distance.");
page("stratify","What if very few orders are late?","Class imbalance means one category occurs much more often. Just 37 of our 300 orders are late. Stratification keeps similar proportions in each split.",
 code(`# Keep the same late/on-time mix in every split.
y = orders["is_late"]
X_pool, X_test, y_pool, y_test = train_test_split(
    X, y, stratify=y, test_size=0.2, random_state=42)
X_train, X_val, y_train, y_val = train_test_split(
    X_pool, y_pool, stratify=y_pool, test_size=0.25,
    random_state=42)
print(y_val.value_counts())`,"is_late\n0     53\n1       7"),
 "Seven late orders give us very little evidence. Missing just one changes the share caught by about 14 percentage points.",
 "Ask why the second split uses y_pool instead of all 300 labels. X contains only the five checkout features.");
page("probability","Which column means late?","The classes_ attribute gives the order of categories. Each row from predict_proba holds an estimated probability for each class.",
 code(`from sklearn.linear_model import LogisticRegression
# Allow up to 1,000 learning steps so fitting finishes.
model = LogisticRegression(max_iter=1000)
model.fit(X_train, y_train)
print(model.classes_)
probs = model.predict_proba(X_val)
print(probs[0].round(3))
late = probs[:, 1]  # all rows, second column
print(round(late[0], 3))`,"[0 1]\n[0.591 0.409]\n0.409"),
 "Python counts from zero. Column 1 is the second column. Here it belongs to class 1, so the first order has about a 41% estimated chance of being late.",
 "Use notebook 5's stratified names. Ask what would happen if column zero were used instead of column one.");
page("threshold","When does a risk become a warning?","A threshold is a cutoff for taking action. Our policy warns when the late probability meets or exceeds that cutoff.",
 table("Same order|Threshold|Comparison|Action","0.409|0.50|0.409 < 0.50|No warning","0.409|0.35|0.409 ≥ 0.35|Warn"),
 "We changed the decision without retraining. A lower cutoff can catch more late orders and also create more false alarms.",
 "Ask students what happens at exactly 0.35 under this rule. Explain that predict gives a class under the model’s default decision rule.");
page("accuracy","Why can high accuracy be misleading?","Accuracy is the share of predictions that are correct. Imagine ten orders, eight on time and two late. Always predict on time.",
 formula("8 correct ÷ 10 orders = 80%","On time　✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓　　　 Late　× ×"),
 "This strategy misses **every late order**. If our goal is to warn customers, we need to see which kinds of mistakes it makes.",
 "Ask what accuracy the same strategy gets on 53 on-time orders out of 60. About 88%. It still catches none.");
const matrix=`<table class="matrix"><tr><th>Actual ↓</th><th>No warning</th><th>Warn</th></tr><tr><td>On time</td><td><strong>51</strong> TN</td><td><strong>2</strong> FP</td></tr><tr><td>Late</td><td><strong>4</strong> FN</td><td><strong>3</strong> TP</td></tr></table>`;
page("confusion","Where did the warnings go wrong?","A confusion matrix counts outcomes. Rows show what happened. Columns show the decision. Here are our 60 validation orders at a 0.50 cutoff.",
 matrix+'<div class="result">True positive (TP) · caught late\nFalse positive (FP) · false alarm\nFalse negative (FN) · missed late\nTrue negative (TN) · correct silence</div>',
 "Read across the late row. Of seven late orders, four got no warning and three got one. Accuracy is (51 + 3) ÷ 60 = 90%.",
 "Trace the bottom row with a pointer. Then trace the warning column. Have the class name the two errors from the customer's perspective.");
page("precision","Can customers trust a warning?","Precision asks what fraction of warnings were correct. Focus on the warning column.",
 matrix+formula("3 ÷ 5 = 60%","3 correct warnings among 3 + 2 warnings sent."),
 "Precision = TP ÷ (TP + FP). Too many false alarms can make customers ignore the next alert.",
 "Ask which count represents customers interrupted unnecessarily. Cover the no-warning column.");
page("recall","How many late orders did we catch?","Recall asks what fraction of actual late orders received a warning. Focus on the late row.",
 matrix+formula("3 ÷ 7 ≈ 43%","3 caught among 3 + 4 actual late orders."),
 "Recall = TP ÷ (TP + FN). Four customers who needed a warning received none.",
 "Ask why the numerator stayed at three but the denominator changed. Cover the on-time row.");
page("f1","How can we summarize both goals?","F1 combines precision and recall into one score that stays low whenever either one is low. We can calculate it directly from the counts.",
 formula("F1 = 2 × TP ÷ (2 × TP + FP + FN)","2 × 3 ÷ (2 × 3 + 2 + 4) = 6 ÷ 12 = 0.50"),
 "F1 ignores correct silences. Use it when catching the positive class and keeping warnings trustworthy both matter.",
 "Ask what F1 would be with no successful warnings and seven actual positives. It is zero. Unequal business costs may call for another criterion.");
page("live-cut","What happens if you move the cutoff?","These are the same 60 validation orders. Try 0.35 and 0.50. Watch the two error counts before looking at F1.",
 matrix+'<div class="controls"><label>Warning threshold　<b></b><input aria-label="Warning threshold" data-cut type="range" min="0" max="1" step="0.01" value="0.50"></label><output aria-live="polite"></output></div>',
 "The model’s probabilities stay fixed. When there are no warnings, precision is undefined. Press Esc to return to slide navigation.",
 "At 0.35 there are 6 catches, 1 miss and 2 false alarms. Ask if that guarantees the same tradeoff tomorrow. Try 0 and 1 as boundary checks.");
page("cut-code","Recreate the decision in Python","Comparing each probability with the cutoff produces True or False. Converting to integers gives the labels 1 and 0.",
 code(`from sklearn.metrics import confusion_matrix
# Run after fitting the notebook classifier.
for cutoff in [0.50, 0.35]:
    warnings = (probability >= cutoff).astype(int)
    print(confusion_matrix(y_val, warnings,
                           labels=[0, 1]))`,"[[51  2]\n [ 4  3]]\n\n[[51  2]\n [ 1  6]]"),
 "Lowering the cutoff caught three additional late orders here. The number of false alarms stayed at two in this particular sample.",
 "Ask the class to identify each matrix before revealing the threshold. Explain the difference between a change in action and a new fit.");
lab("practice-five","2:40 PM to 3:00 PM","DeliveryCheck","Notebook 5  •  Recommend a warning threshold for the dispatch team.",
 ["Fit on training orders. Verify the class order.","Compare 0.50 and 0.35 on the same validation rows.","Inspect a false alarm and a miss. Which error costs more here?"],
 "Submit both matrices, precision, recall, F1 and a recommendation. Break until 3:15 PM.",
 "Allow 20 minutes. Look for reasoning about customer cost. Do not accept a cutoff justified by test data.");

section(6,"Could we learn a flowchart?","A dispatcher asks a sequence of questions. Is the trip long? Is it rush hour? How many items are there?","Resume at 3:15 PM. Ask the class for one useful yes/no question. Use the first validation order throughout the walk.");
page("decision","Follow one order through a decision tree","A decision tree learns questions that divide examples into groups. Each answer chooses a branch. A final group is called a leaf.",
 flow("Distance above 5.85 km?|Yes. The trip is 6.8 km.","Peak hour?|Yes. Follow the busy branch.","More than 3.5 items?|No. There are 3 items.","Leaf|Predict on time. With 4 items this path would warn."),
 "This is one path in our fitted tree. Different branches can ask different questions. A split at 3.5 separates three items from four.",
 "Ask students to trace four items on the same trip. This order was actually late. A plausible path can be wrong.");
page("impurity","How does the tree choose a question?","An impure group mixes different labels. A pure group contains just one label. A tree tests possible splits and prefers a larger reduction in impurity.",
 table("Eight practice orders|First group|Second group","Split by basket size|2 late, 2 on time|2 late, 2 on time","Split by distance|4 late, 0 on time|0 late, 4 on time"),
 "The distance split separates these eight examples perfectly. In practice, the tree weighs each group by its size when judging the improvement.",
 "Ask why the first question is unhelpful. A tree makes the best available local split. Later splits cannot guarantee a better validation result.");
page("hyper","Which numbers do we choose ourselves?","A hyperparameter is a setting we choose before training that controls how a model learns. Tree depth limits the number of questions along a path.",
 table("Value|Who supplies it?|Job","max_depth = 3|We set a hyperparameter|Allow up to three questions","5.85 km|The fitted tree learns a cutoff|Choose a distance branch","random_state = 42|We set a seed|Repeat random choices","Test fraction = 0.20|We design the experiment|Reserve rows for later"),
 "The cutoff inside the tree is learned. The warning threshold after a probability prediction is a separate decision we can choose.",
 "Ask whether the 42 represents the best possible seed. It is just a repeatable starting point. Never search for an easy test split.");
page("export","Read the first question in Python","Fit a tree with one question. The export_text function prints the decision paths. Each class at the end is a prediction.",
 code(`from sklearn.tree import (
    DecisionTreeClassifier, export_text)
tree = DecisionTreeClassifier(
    max_depth=1, random_state=42)
tree.fit(X_train, y_train)
print(export_text(tree, feature_names=features))`,"distance_km ≤ 5.85\n    class 0\ndistance_km > 5.85\n    class 0"),
 "Both sides still have more on-time examples than late ones. A split can change the mix and leave the winning class unchanged.",
 "Ask students to predict the late-class recall. Zero. This is an unusually useful example of a tree that splits yet misses every positive.");
page("fit-gap","Why compare training with validation?","Generalization means performing well on fresh examples. Look at both scores to diagnose what the model learned.",
 table("Pattern|Training F1|Validation F1|What to investigate","Underfitting|Low|Low|The model may be too simple to learn a useful pattern.","Overfitting|Very high|Much lower|The model may have learned details unique to practice rows.","Useful fit|Good|Similarly good|Check whether this holds across several splits."),
 "Underfitting means missing useful patterns. Overfitting means learning training details that fail to carry over. Compare against a baseline.",
 "Ask if two close scores are always good. Two zeros are close too. A gap is evidence to investigate, not proof of a single cause.");
const depthBars=`<div class="bars">${["Training","Validation"].map((label,i)=>`<div><b style="width:120px">${label}</b><span style="background:var(--panel)"><i style="width:${i?46:65}%"></i></span><strong>${i?"0.46":"0.65"}</strong></div>`).join("")}</div>`;
page("depth","Does asking more questions help?","Choose a maximum depth. None removes the depth cap. These bars show late-class F1 from zero to one on the same orders.",
 depthBars+'<div class="controls"><output>Selected depth · 3</output><div><button data-depth="0,0">1</button> <button data-depth="0.65,0.46">3</button> <button data-depth="1,0.42">None</button></div></div>',
 "An unrestricted tree gets every training label right here. The depth-three tree does better on validation. The best depth can change with the data.",
 "Ask for a prediction before clicking None. At depth one neither group gets a warning. Ask a student to choose a model using just the validation bars.");
page("forest","Why train more than one tree?","One unusual order can flip an early split and swing every prediction below it. That sensitivity to small data changes is called **high variance**. A random forest averages many trees to lower variance.",
 table("Training sample|Possible first question|Late probability for one order","Tree A|Is the trip over 5 km?|0.80","Tree B|Is it peak hour?|0.60","Tree C|Is it raining?|0.10"),
 "An **ensemble** combines predictions from several models. Its benefit depends on how differently the models make mistakes.",
 "Ask for a show of hands on whether to warn. Introduce these as illustrative probabilities. Identical copies of a tree would add no new information.");
page("bagging","How do the trees become different?","Imagine four training rows A, B, C and D. For each tree we draw four times, putting the chosen row back each time. This is bootstrap sampling.",
 table("Tree|Rows drawn|Features considered at one split","A|A, A, C, D|Distance and rain","B|B, C, B, A|Basket size and peak hour","C|D, B, D, C|Prep estimate and distance"),
 "Combining models trained on bootstrap samples is called **bagging**. A random forest also considers a random subset of features at each split.",
 "Ask which order Tree A never saw and which one appeared twice. Emphasize that validation rows never enter the draw.");
page("vote","Does the majority always win?","Scikit-learn’s RandomForestClassifier averages class probabilities across trees. Compare that with giving each tree one yes/no vote.",
 table("Tree|Chance of late|Individual vote","A|0.51|Late","B|0.51|Late","C|0.01|On time"),
 "Two votes favor late. The average is (0.51 + 0.51 + 0.01) ÷ 3 ≈ 0.34. The forest chooses on time because its average probability is higher at 0.66.",
 "Ask for a majority vote before doing the arithmetic. Tree C expresses strong confidence. Contrast this with three equal votes.");
page("swap","Keep the experiment fixed and swap the model","Define one comparison function. Give every candidate the same inputs, training rows, validation rows and scoring rule.",
 code(`from sklearn.metrics import f1_score
def compare(model):
    model.fit(X_train, y_train)
    guesses = model.predict(X_val)
    print(round(f1_score(y_val, guesses), 2))

compare(logistic)
compare(DecisionTreeClassifier(
    max_depth=3, random_state=42))`,"0.50\n0.46"),
 "Both use their default class decisions. A model with a specially tuned warning cutoff belongs in a separately labeled comparison.",
 "Ask whether it would be fair to compare against the 0.35 policy while pretending only the model changed. Keep the 60 orders fixed.");
page("arena","Model Arena  •  Which model would you keep?","These scores use default class decisions. DummyClassifier always picks the most frequent training class. The forest uses 100 trees.",
 table("Model|Training F1|Validation F1","Most frequent class|0.00|0.00","Logistic regression|0.56|0.50","Tree with depth 3|0.65|0.46","Random forest|1.00|0.43"),
 "Logistic regression leads on these validation orders. A more complex model can still lose. Would a different sample change the ranking?",
 "Ask whether 0.50 is adequate to launch. There were just seven late validation orders. The winner on one split needs further checks.");
page("errors","What does one mistake teach us?","Return to logistic regression at the default decision. Inspect two validation records where the prediction disagrees with what happened.",
 table("Distance|Items|Actual outcome|Model action|Consequence","6.8 km|3|Late|No warning|Customer left waiting","6.7 km|3|On time|Warn|Unnecessary alarm"),
 "The two orders look similar on these clues. Investigate other features and missing information. A score cannot establish what caused a delay.",
 "Ask what the team might log at checkout next time. Encourage a testable idea such as queue length. Keep future information out.");
page("folds","What if the validation orders were unusually easy?","In K-fold cross-validation, divide the development rows into K groups called folds. Train a fresh model each round and rotate the group used for validation.",
 table("K = 3|Group A|Group B|Group C|Example F1","Round 1|Validate|Train|Train|0.40","Round 2|Train|Validate|Train|0.60","Round 3|Train|Train|Validate|0.50"),
 "Each row gets one turn in validation. The mean is 0.50, with scores ranging from 0.40 to 0.60. The test set stays outside every round.",
 "Ask how many fits three models would need across three folds. Nine. Explain why preprocessing must be learned again inside each round.");
lab("practice-six","4:05 PM to 4:25 PM","DecisionLab","Notebook 6  •  Compare tree depths, then run the four-model comparison.",
 ["Record training and validation F1 for 1, 3 and None.","Choose a depth using validation. Fit the baseline, logistic model, tree and forest.","Explain a gap between training and validation."],
 "Submit a score table, a choice, one actual mistake and a reason to be cautious.",
 "Give students 20 minutes. Check that model choices use the same validation rows. Ask one pair to explain the forest’s perfect training score.");
section(7,"Can you do it on a new CSV?","A print shop needs an estimate at submission time. Bring the workflow with you and leave the pizza vocabulary behind.","At 4:25 PM open the final exercise. Protect the last ten minutes of independent work before the debrief.");
page("notebook-check","Notebook review  •  4:25 PM to 4:45 PM","Work through your results with a partner. Reproduce the comparison from a clean kernel by running the notebook in order.",
 table("Show your partner|What they should verify","Inputs and target|No future clues. Features are in the right order.","Baseline and two candidates|Same validation rows and same metric.","Training and validation F1|Explain one gap using the depth experiment.","One wrong prediction|Describe the consequence in customer language."),
 "Save your results and a short recommendation. Include the split seed, score, units where applicable and a limitation.",
 "Allow 20 minutes. Ask each partner to explain a different cell. If a rerun fails, look for variables defined in a later cell.");
page("blank","Blank-file challenge  •  4:45 PM to 4:55 PM","Open print_jobs.csv and start an empty Python file. At submission, how many minutes will the print job take?",
 table("Field|When it becomes available","job_id|At submission","pages and jobs_ahead|At submission","elapsed_seconds|When the job finishes","wait_mins|When the job finishes"),
 "Choose X, y and one field to reject. Make a split, score a baseline and compare two models. Report one miss with its unit. Leave test rows sealed.",
 "Allow ten quiet minutes. Accept a correct workflow and explanation even if a second model is unfinished. Check for leakage from elapsed_seconds.");
page("debrief","What would make the estimate believable?","A defensible answer explains when it was made, what information was available and how it was checked.",
 flow("At submission|Use pages and jobs ahead. Predict wait_mins.","Reject a shortcut|Elapsed seconds divided by 60 would reveal the answer.","Compare in minutes|Score a median, a line and a tree on the same validation jobs."),
 "Show one example where the model missed. What would the customer do differently because of that mistake?",
 "At 4:55 PM ask a volunteer for the three validation scores and one miss. Ask why an ID has little predictive meaning here.");
page("tomorrow","From two numbers to a repeatable system","We began with familiar apps. Our first model learned just two numbers, yet we still had to decide which clues were safe and how to judge its mistakes.",
 formula("ŷ = 2x + 10","A 4 km trip → 18 minutes. Two parameters, one prediction, a result we can check."),
 "Tomorrow we will handle messy inputs, compare several splits and save the whole prediction process. Press O for the labs or A for the course outline.",
 "Close at 5:00 PM. Ask for one definition of a parameter and one reason a perfect training score is not enough. The remaining slides are navigation and course references.");
const chapters=[
  ["start","Understanding the AI landscape"],["parameters","Models and parameters"],
  ["line","The mathematics of a line"],["loss","Training our first model"],
  ["workflow","Imperfect data and errors"],["supervised","The ML workflow"],
  ["cars","Linear regression"],["cars-errors","Measuring price errors"],
  ["warnings","Logistic regression"],["accuracy","Evaluating warnings"],
  ["trees","Decision trees"],["forest","Random forests"],
  ["arena","Comparing models on new data"],["exit","Independent challenge"],
];
part="start";
page("chapters","Module 3  /  Day 1","",
  '<div class="plan-menu"><div class="plan-links"><button data-go="module-outline">Module outline</button><button data-go="saturday-plan">Saturday timetable</button><button data-go="sunday-plan">Sunday timetable</button></div>'+
  '<div class="menu chapter-list">'+chapters.map(([id,title],i)=>`<button data-go="${id}">${String(i).padStart(2,"0")}　${title}</button>`).join("")+repoLinks+'</div></div>',
  "Saturday notebook in the slides repository  ·  **decks/day1/lab/saturday.ipynb**",
  "Use the repository links to locate the examples. Press A for the bootcamp outline. Open chapter 00 to restart the lesson.");
slides.push(...bootcampOutlineSlides);


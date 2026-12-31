import {chapter, table, ask, flow, panel, lab, py, section, explain, box, control, range} from "./format.ts";

chapter("start","Weekend map","9:00 AM");
panel("case","What can the support clerk fill in?",
  "Imagine a food delivery shop in Karachi. This customer has sent a message.",
  box("Customer message","Order #4821 came 45 minutes late. My biryani was cold. I want my money back.")+
  box("Support form","Order number  ______\nCategory  ______\nRefund requested  ______\nSummary  ______"),
  "Which details can you copy? Which decision belongs to the shop?",
  "Give pairs 60 seconds. Expect 4821 and a refund request. If someone says approved, ask for the exact words authorizing payment.");
table("weekend","Five classes build one assistant","SupportIQ will draft a record for a person to review.",
  ["Class","Question","What you will produce"],[
  ["1 · Saturday","How does a model finish a sentence?","A Python conversation"],
  ["2 · Saturday","How do we ask for the right facts?","Two sets of instructions and test results"],
  ["3 · Both days","How do we check and compare answers?","A checked record and a similarity score"],
  ["4 · Sunday","How can another program use our result?","A working form and a service"],
  ["5 · Sunday","Can our team handle failures?","A tested assistant and a demo"]],
  "Today we work from the words in the complaint. Tomorrow we connect our code to a form.",
  "Point to the handoff in Class 3. Ask students whether a nearby CSV file is automatically visible to a model when we only send text. Save that answer for Chapter 4.");
const weekendArchSvg=`<svg viewBox="0 0 1080 260" style="width:100%;max-width:1080px;height:auto" role="img" aria-label="SupportIQ weekend architecture: complaint enters prompt and rules, calls Qwen or Gemini, passes JSON, Pydantic and source checks, then serves through FastAPI and Streamlit to a clerk">
  <defs><marker id="m5a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1L10 5L0 9Z" fill="var(--cyan)"/></marker></defs>
  <rect x="8" y="8" width="1064" height="244" rx="12" fill="none" stroke="var(--rule)" stroke-dasharray="7 5" stroke-width="2"/>
  <text x="26" y="34" style="font:700 14px var(--mono);fill:var(--cyan2)">SATURDAY: READ, PROMPT &amp; CHECK</text>
  <text x="640" y="34" style="font:700 14px var(--mono);fill:var(--coral)">SUNDAY: SERVE, TEST &amp; DECIDE</text>
  <line x1="620" y1="20" x2="620" y2="182" stroke="var(--rule)" stroke-width="2" stroke-dasharray="5 5"/>
  <rect x="26" y="68" width="165" height="92" rx="10" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2.5"/>
  <text x="108" y="106" text-anchor="middle" style="font:700 17px var(--sans);fill:var(--ink)">Complaint</text>
  <text x="108" y="132" text-anchor="middle" style="font:400 14px var(--sans);fill:var(--muted)">Order #4821 text</text>
  <line x1="191" y1="114" x2="218" y2="114" stroke="var(--cyan)" stroke-width="2.5" marker-end="url(#m5a)"/>
  <rect x="224" y="68" width="175" height="92" rx="10" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2.5"/>
  <text x="311" y="106" text-anchor="middle" style="font:700 17px var(--sans);fill:var(--ink)">Prompt + Rules</text>
  <text x="311" y="132" text-anchor="middle" style="font:400 14px var(--sans);fill:var(--muted)">System &amp; user roles</text>
  <line x1="399" y1="114" x2="426" y2="114" stroke="var(--cyan)" stroke-width="2.5" marker-end="url(#m5a)"/>
  <rect x="432" y="68" width="170" height="92" rx="10" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2.5"/>
  <text x="517" y="106" text-anchor="middle" style="font:700 17px var(--sans);fill:var(--ink)">LLM Call</text>
  <text x="517" y="132" text-anchor="middle" style="font:400 14px var(--sans);fill:var(--muted)">Qwen or Gemini</text>
  <line x1="602" y1="114" x2="636" y2="114" stroke="var(--cyan)" stroke-width="2.5" marker-end="url(#m5a)"/>
  <rect x="642" y="68" width="192" height="92" rx="10" fill="var(--panel)" stroke="var(--coral)" stroke-width="2.5"/>
  <text x="738" y="106" text-anchor="middle" style="font:700 17px var(--sans);fill:var(--ink)">3-Layer Check</text>
  <text x="738" y="132" text-anchor="middle" style="font:400 14px var(--sans);fill:var(--muted)">JSON · Schema · ID</text>
  <line x1="834" y1="114" x2="862" y2="114" stroke="var(--cyan)" stroke-width="2.5" marker-end="url(#m5a)"/>
  <rect x="868" y="68" width="184" height="92" rx="10" fill="var(--panel)" stroke="var(--coral)" stroke-width="2.5"/>
  <text x="960" y="106" text-anchor="middle" style="font:700 17px var(--sans);fill:var(--ink)">FastAPI + UI</text>
  <text x="960" y="132" text-anchor="middle" style="font:400 14px var(--sans);fill:var(--muted)">Clerk reviews draft</text>
  <text x="540" y="216" text-anchor="middle" style="font:600 15px var(--sans);fill:var(--muted)">Deterministic Python rules guard every boundary. Only staff approve refunds.</text>
</svg>`;
panel("weekend-arch","SupportIQ architecture across the weekend","Follow one complaint from Saturday’s prompt experiments to Sunday’s tested web application.",
  weekendArchSvg,
  "Every chapter adds one block of this pipeline. Nothing reaches the clerk without passing the Python checks.",
  "Point left to right. Contrast the probabilistic LLM call with the deterministic 3-layer check and human decision.");
table("saturday","Saturday · From words to checked fields","",
 ["Time","Session","Practice"],[
 ["9:00 AM to 9:30 AM","Three complaints","Predict by hand"],
 ["9:30 AM to 10:30 AM","How text is generated","Lab 1 · 15 min"],
 ["10:30 AM to 10:45 AM","Break",""],
 ["10:45 AM to 11:45 AM","Local and hosted models","Lab 2 · 20 min"],
 ["11:45 AM to 1:00 PM","A Python conversation","Lab 3 · 30 min"],
 ["1:00 PM to 2:00 PM","Lunch and prayer",""],
 ["2:00 PM to 3:00 PM","Writing instructions","Lab 4 · 20 min"],
 ["3:00 PM to 3:15 PM","Break",""],
 ["3:15 PM to 4:00 PM","Testing instructions","Lab 5 · 20 min"],
 ["4:00 PM to 5:00 PM","Checking fields, then individual work","Lab 6 · 20 min + 15 min exit"]],
 "","Give the two protected breaks and lunch time. Save setup for the first exercise.");
table("sunday","Sunday · From a record to an application","",
 ["Time","Session"],[
 ["9:00 AM to 9:30 AM","Compare messages by meaning"],
 ["9:30 AM to 10:30 AM","Connect Python steps with LangChain"],
 ["10:30 AM to 10:45 AM","Break"],
 ["10:45 AM to 11:30 AM","Compare local and hosted models"],
 ["11:30 AM to 12:00 PM","Connect FastAPI and Streamlit"],
 ["12:00 PM to 12:15 PM","Break"],
 ["12:15 PM to 1:00 PM","Test failures and prepare the project"],
 ["1:00 PM to 2:00 PM","Lunch and prayer"],
 ["2:00 PM to 4:30 PM","TA project · Build SupportIQ in 150 minutes"],
 ["4:30 PM to 5:00 PM","Team demos and a fresh problem"]],
 "","Explain that Sunday's first half hour completes Class 3. The project uses the same data rules as Saturday.");
panel("map","Saturday chapter map","Select a chapter. Press O to return to this map.",
 '<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">'+
 [["ch1-intro","01 · Read the complaints"],["ch2-intro","02 · Generate text"],["ch3-intro","03 · Reach a model"],["ch4-intro","04 · Build a conversation"],["ch5-intro","05 · Write instructions"],["ch6-intro","06 · Test the instructions"],["ch7-intro","07 · Check the ticket"],["ch8-intro","08 · Try a fresh order"]].map(([id,label])=>'<button '+control+' data-go="'+id+'">'+label+'</button>').join("")+'</div>',
 "Follow order #4821 from a customer’s phone to a checked Python record.",
 "Use O after breaks. Ask students to predict which step will catch an invented order number.");
chapter("read","01 · Read the complaints","9:10 AM");
section("ch1-intro","Problem Framing & Generative AI","Decide what a language model should draft, what fixed Python rules must enforce, and what stays a human decision.",
  "9:10 AM. Introduce the chapter before asking students to fill in the complaints. Connect back to Week 3 classification.");
explain("ch1-tech","Generative AI vs. traditional machine learning",
  "A language model generates new text from learned patterns, while a traditional classifier picks one label from a fixed list.",
  [
    {label:"What stays deterministic",text:"Exact rules like string matching, missing-field flags and payment locks belong in plain Python.",example:"If order_id is None, flag for staff review."},
    {label:"What an LLM helps with",text:"Flexible wording, paraphrasing and extracting structured clues from messy customer messages.",example:"Turn “my biryani came cold” into category food_quality."},
    {label:"What stays human",text:"Policy judgment, refund approval and handling ambiguous or upset customers.",example:"A draft can suggest review, never move money."},
  ],
  "Before writing a prompt, separate the task into model work, Python rules and human decisions.",
  "Connect Week 3's classifier (DeliveryIQ) to Module 5's generator (SupportIQ). Stress that LLMs do not replace deterministic checks.");
table("predict","Which facts are actually present?","These three fictional messages come from different customers.",
 ["Case","Customer message"],[
 ["A","Order #4821 came 45 minutes late. My biryani was cold. I want my money back."],
 ["B","My biryani was cold."],["C","Order #0071 came 45 minutes late. I do not want a refund."]],
 "Write an order number, a topic and a refund request for each. Underline the evidence.",
 "Allow two minutes. Ask for competing categories for A and the reason for leaving B blank. Do not reveal the shop policy yet.");
table("policy","The shop needs a consistent rule","A category is the single topic used to route the ticket. These are our fictional shop’s rules.",
 ["If the complaint says…","Choose","Reason"],[
 ["The delivery was late","delivery","A delay takes priority even if the food was cold."],
 ["Only the food was cold","food_quality","The complaint concerns the food."],
 ["Neither of those","other","Staff can investigate another issue."]],
 "A request to get money back counts as a refund request. A refusal does not.",
 "Ask which rule breaks the tie for A. This priority is a design choice. Students cannot infer it from the words alone.");
table("answer","Check the three records","The order number identifies a purchase. Keep its digits exactly as written.",
 ["Case and evidence","Order","Category","Refund requested?"],[
 ["A · 45 minutes late, money back","4821","delivery","Yes"],
 ["B · cold biryani only","Missing","food_quality","No"],
 ["C · late, do not want a refund","0071","delivery","No"]],
 "Staff review refund requests and missing numbers. A and B need review. Only staff can approve payment.",
 "Ask what goes wrong if 0071 becomes the number 71. No request means no affirmative evidence here. Have students summarize A independently.");
panel("classify","Choosing a label and writing a reply","Week 3 used a classifier, a model that picks one answer from a fixed list.",
 box("Classification","Choose one label.\n\n#4821 → delivery")+box("Generation","Write a new sentence.\n\nThe customer wants a refund because the biryani arrived cold and 45 minutes late."),
 "Generative AI produces new content. We can also ask it to write just one allowed label.",
 "Ask how many valid summaries exist. Compare two faithful paraphrases. Which is easier to test automatically?");

chapter("generate","02 · Generate text","9:30 AM");
section("ch2-intro","LLM Inference: Tokens, Context & Sampling","Open the black box of next-token prediction to understand how temperature, filters and token limits shape every reply.",
  "9:30 AM. Frame Chapter 2 technically before the sentence-completion warm-up. Reconnect to Week 4 transformers.");
explain("ch2-tech","Inside a single LLM request",
  "Inference turns your text into token IDs, runs the frozen model forward one token at a time, and stops when a limit or end token fires.",
  [
    {label:"Tokens & IDs",text:"A tokenizer splits text into subword pieces and maps each piece to a numeric ID.",example:"Spaces and punctuation can create separate tokens."},
    {label:"Prefill & decoding",text:"Prefill reads the whole prompt once; decoding appends one predicted token per step.",example:"Each new token joins the input for the next prediction."},
    {label:"Sampling controls",text:"Temperature, top-k and top-p reshape probabilities before drawing the next token.",example:"Lower temperature favors the leader; max_tokens caps length."},
  ],
  "Knowing these mechanics explains why replies cut off mid-number, vary across runs or invent plausible claims.",
  "Keep this as a map of the chapter. Students will calculate every piece over the next slides.");
ask("next","Pick a random number between 1 and 10",
 "Ask a language model to pick a random number and reply with the number only. Which number do you expect it to say most often?",
 "Why would a model have a favorite number instead of fair 10% odds?",
 "Ported from tiny-harness llm.ts section 3. Models are not random dice: they overwhelmingly favor 7.");
flow("language","What a language model learns","A model uses learned numbers to make a prediction. A language model estimates how likely each possible next token is.",
 [["Read","Pick a random number between 1 and 10."],["Predict","Assign odds to each candidate token (7 leads)."],["Choose","Pick one token using the sampling settings."],["Repeat","Append the token and predict again until stopped."]],
 "A large language model (LLM) uses billions of learned numbers called parameters.",
 "Recall weights from Week 4. Explain why the same model repeats a favorite answer unless sampling adds variety.");
table("weights","What does 4B or Flash-Lite mean?","Model names describe a family and approximate size. The 4B label means roughly four billion learned parameters.",
 ["Stage","What happens","Do the parameters change?"],[
 ["Pretraining","Practice predicting text across huge datasets.","Yes, training updates weights."],
 ["Instruction tuning","Practice following instructions using examples.","Yes, more training changes weights."],
 ["Inference","Use the trained model to answer a new prompt.","No, only the input text changes."]],
 "Typing a correction changes what the model reads later only if your app sends that turn again.",
 "Ask whether a chat message runs backpropagation. It does not during inference.");
ask("pieces","How many tokens are in “unbelievable”, “ChatGPT!” and “100,000”?",
 "A model does not read whole words or whole numbers. A tokenizer splits text into subword pieces and maps each piece to an ID.",
 "Guess where the cuts fall before seeing the real BPE splits on the next slide.",
 "Collect predictions for all three. Notice punctuation and uppercase acronyms split into separate tokens.");
table("tokens","Real subword splits from a BPE tokenizer","These exact pieces come from our bundled Week 4 tokenizer (pythia-14m). ␣ marks a leading space.",
 ["Input","Pieces · ␣ marks a space","Token IDs"],[
 ["unbelievable","un · belie · vable","328 · 21002 · 17254"],
 ["ChatGPT!","Chat · G · PT · !","33731 · 40 · 5736 · 2"],
 ["100,000","100 · , · 000","2313 · 13 · 933"],
 ["def greet():","def · ␣greet · ():","1545 · 16524 · 14850"],
 ["Pick a random number.","Pick · ␣a · ␣random · ␣number · .","36942 · 247 · 3632 · 1180 · 15"]],
 "Subword splitting explains why LLMs sometimes miscount letters, split code oddly and count leading spaces as distinct tokens.",
 "Point to the exact splits inside 01_words_to_tokens.py and playground/llm/index.html#tokens.");
flow("prefill","Prefill and decoding inside one call","Prefill processes all prompt tokens once to prepare the first prediction. Decoding then adds one token at a time.",
 [["Prompt","Pick a random number."],["Token IDs","36942, 247, 3632, 1180, 15"],["Prefill","Read the entire prompt in one pass."],["Decode","Predict one next token, append it and repeat."]],
 "Streaming simply lets you watch step 4 (decoding) happen live in the terminal or browser.",
 "Connect back to Week 4 Transformer Explorer. Next slide simplifies the candidate odds to three digits for hand calculation.");
panel("draw","How does a draw select a token?","Prompt: “Pick a random number between 1 and 10.” Imagine 100 numbered tickets with simplified odds for “7”, “3” and “4”.",
 range("draw",1,100,72,'Ticket number','<div style="display:flex;text-align:center">'+["7 · 1 to 60","3 · 61 to 85","4 · 86 to 100"].map((v,i)=>'<div data-band style="flex:'+ [60,25,15][i]+';padding:20px 0;border:3px solid var(--rule)">'+v+'</div>').join("")+'</div>'),
 "Sampling draws according to the odds. Ticket 72 lands on “3” even though “7” has 60 tickets.",
 "Try 60, 61, 85 and 86. Ask why “3” can win when “7” leads.");
panel("second","Ask 10 times: temperature controls consistency, not truth","Use the same 1-to-10 prompt and count the answers across 10 calls under each setting.",
 box("temperature = 0 (greedy)","Always picks the favorite:\n7 × 10\n\nSame answer every time.\nA wrong favorite is wrong every time.")+
 box("Higher temperature & filters","temperature = 1.5  →  7, 3, 4 spread out\ntop_k = 2  →  only top 2 candidates\ntop_p = 0.5  →  stops once odds hit 50%"),
 "Lower temperature increases repeatability; it never makes a wrong answer true.",
 "Ported from tiny-harness llm.ts section 4. Run 03_temperature_and_filters.py demo_3() to show the simulated tallies.");
panel("temperature","What changes when we adjust temperature?",
 "Temperature reshapes the odds before each draw. Start with “7” at 60%, “3” at 25% and “4” at 15%.",
 range("heat",1,4,2,"Temperature",["7","3","4"].map(label=>'<div style="display:grid;grid-template-columns:100px 1fr 110px;align-items:center">'+label+'<div data-bar style="height:26px;background:var(--cyan)"></div><b data-percent></b></div>').join("")),
 "At 1 the odds are 60%, 25% and 15%. Lower values sharpen the leader; higher values flatten the gap.",
 "Move from 1 to 0.5 and 2. Contrast sampling at temperature > 0 with greedy selection at temperature 0.");
panel("sampling-math","Why does the leading choice gain ground?","At temperature 0.5 we can square each starting chance and divide by the new total so the odds add up to 100%.",
 box("Square each chance","“7”   0.60 × 0.60 = 0.36\n“3”   0.25 × 0.25 = 0.0625\n“4”   0.15 × 0.15 = 0.0225")+
 box("Divide by their sum","0.36 + 0.0625 + 0.0225 = 0.445\n\n“7” gets 0.36 ÷ 0.445 ≈ 0.809, or 80.9%."),
 "Check 0.5 on the slider above. Sharper odds still cannot fix a hallucinated fact.",
 "Exponent is 1 / temperature for positive temperatures. Do not divide by zero.");
table("filters","Which choices survive top-k and top-p?","Start with “7” 60%, “3” 25%, “4” 15% (sorted highest to lowest).",
 ["Control","Rule","Result before a new draw"],[
 ["Top-k = 2","Keep only the first two candidates.","“7” and “3”"],
 ["Top-p = 0.8","Keep candidates until sum reaches 80%.","60% is short; 60% + 25% = 85%."],
 ["Top-p = 0.5","Keep candidates until sum reaches 50%.","“7” alone already reaches 60%."]],
 "After filtering to top-k = 2, “7” gets 60 of 85 remaining tickets (about 70.6%).",
 "Ask why top-p = 0.8 does not keep 80% of the vocabulary. It sets a cumulative probability threshold.");
ask("budget","Can we ask for 50 more tokens?",
 "Imagine a model with room for 128 tokens. The instructions and formatting use 18, the history uses 50 and the new question uses 20.",
 "How many are already in use? How much space is left for the reply?",
 "Wait for 88 used and 40 free. Ask which material the student would trim and what fact could disappear.");
panel("window","The context window","The context window is the total space for input and generated tokens in one request. This teaching example has 128 slots.",
 range("budget",0,90,50,"History tokens",'<div style="display:flex;height:78px;align-items:stretch;border:2px solid var(--rule)">'+["Rules","History","Question","Free"].map(label=>'<div data-slot style="border-right:2px solid var(--rule);background:var(--panel);display:grid;place-items:center;overflow:hidden">'+label+'</div>').join("")+'</div>'),
 "128 − 18 − 50 − 20 = 40 available. A request for 50 more would exceed this budget by 10.",
 "Reduce history to 40, then to 0. Note that hosted APIs and local servers each configure their own max context limit.");
table("stop","Three ways a reply ends","Prompt: “Describe a cat in three sentences.” Always inspect finish_reason before trusting the output.",
 ["Setting","Example reply","finish_reason"],[
 ["Natural end","“Cats love warm sunny spots. They nap often. They purr when happy.”","stop"],
 ['stop = ["."]',"“Cats love warm sunny spots”","stop"],
 ["max_tokens = 8","“Cats love warm sunny spots. They”","length"]],
 "A fluent sentence ending mid-thought means finish_reason is length. Treat cutoffs as incomplete.",
 "Ported from tiny-harness llm.ts section 5. Ask why both natural end and stop text return stop.");
panel("policy-gap","Can a model know today’s private policy?","A customer writes that a delivery arrived 45 minutes late. Does the shop owe a refund?",
 box("Without a supplied policy","“Every order over 30 minutes late gets a refund.”\n\nAn invented claim is a hallucination.")+
 box("With a fictional policy","“Staff review late deliveries individually.”\n\nLast year’s automatic rule would be stale knowledge."),
 "Always supply current policy text inside the prompt, and keep refund approval with staff.",
 "Connect back to SupportIQ. Transition into Lab 1.");
panel("materials","Lab 1 · Open your workspace","Use Python 3.12. Open week5/day1/01_llm_inference/04_mini_reply_budget.py and explore playground/llm/index.html.",
 '<div style="display:grid;gap:18px"><a style="color:var(--cyan2)" href="https://github.com/ZafarAli110/ned-ai-bootcamp" target="_blank" rel="noopener">Bootcamp code · ned-ai-bootcamp ↗</a><div class="box" style="padding:14px 18px;background:var(--panel);border-top:4px solid var(--cyan)"><b>Offline interactive playground</b><div style="margin-top:8px">Open <code>playground/llm/index.html</code> for tokens, sampling, history and validation experiments.</div></div></div>',
 "All four scripts in week5/day1/01_llm_inference/ run offline with standard Python.",
 "10:15 AM. Start the 15-minute lab. No API key or model download needed yet.");
py("limit","Lab 1 · Spot the truncated reply","In week5/day1/01_llm_inference/04_mini_reply_budget.py, inspect all three stop outcomes.",
 `runs = [
    ("Default", "Cats love warm sunny spots. They nap often.", "stop"),
    ('stop=["."]', "Cats love warm sunny spots", "stop"),
    ("max_tokens=8", "Cats love warm sunny spots. They", "length"),
]
for setting, text, reason in runs:
    print(setting, "->", reason, "| complete?", reason == "stop")`,
 "Default -> stop | complete? True\nstop=[\".\"] -> stop | complete? True\nmax_tokens=8 -> length | complete? False",
 "Add a fourth entry simulating max_tokens=3 and verify your code flags it as incomplete.",
 "Finish at 10:30 AM. Protected break until 10:45 AM.");

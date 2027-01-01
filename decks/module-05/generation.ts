import {chapter, table, ask, flow, panel, lab, explain, box, control, range} from "./format.ts";

chapter("start","Weekend map","9:00 AM");
table("weekend","Five classes build one weekend skill","Saturday teaches how LLMs work using Local Qwen first, then Gemini API, and ends with a checked SupportIQ ticket.",
  ["Class","When","What you will build"],[
  ["1 · Inside an LLM & Access","Saturday AM","Ch 1 & Ch 2 Streamlit apps, Local Qwen + Gemini call, stateless chatbot"],
  ["2 · Prompts & Safety","Saturday PM","Ch 3 Streamlit app, V1 vs V2 prompts, injection & privacy grading"],
  ["3 · Validation & Meaning","Sat late + Sun AM","Ch 4 3-layer ticket validator + embeddings & cosine similarity"],
  ["4 · Serving & Testing","Sunday AM","LangChain chain, FastAPI route, Streamlit client, pytest failure checks"],
  ["5 · SupportIQ Sprint","Sunday 2:00 PM","150-minute team project, demos, transfer exercise"]],
  "Morning: understand the model itself. Afternoon: turn complaints into checked tickets.",
  "9:00 AM. Keep the opening brisk. Local Qwen powers the live morning demos; SupportIQ enters right at 2:00 PM.");
table("saturday","Saturday timetable","12-hour schedule with breaks and 1:00 PM to 2:00 PM lunch and prayer.",
 ["Time","Chapter","Lab"],[
 ["9:00 AM to 10:30 AM","01 · Inside an LLM","Lab 1 · 15 min"],
 ["10:30 AM to 10:45 AM","Break",""],
 ["10:45 AM to 1:00 PM","02 · Local Qwen, Gemini & Memory","Labs 2 & 3"],
 ["1:00 PM to 2:00 PM","Lunch and prayer",""],
 ["2:00 PM to 3:00 PM","03 · SupportIQ prompts & templates","Lab 4 · 20 min"],
 ["3:00 PM to 3:15 PM","Break",""],
 ["3:15 PM to 4:00 PM","03 · Injection & V1 vs V2 eval","Lab 5 · 20 min"],
 ["4:00 PM to 5:00 PM","04 · 3-layer validation & #0042 exit","Lab 6 + Exit"]],
 "Run each chapter Streamlit app beside your Python scripts.",
 "Point out that morning stays focused purely on how LLMs work (no SupportIQ whiplash).");
table("sunday","Sunday timetable","Same ticket contract carries into Sunday.",
 ["Time","Session"],[
 ["9:00 AM to 10:30 AM","Embeddings, similarity & LangChain"],
 ["10:30 AM to 10:45 AM","Break"],
 ["10:45 AM to 12:00 PM","Provider swap, FastAPI & Streamlit"],
 ["12:00 PM to 12:15 PM","Break"],
 ["12:15 PM to 1:00 PM","Retries, safe logs & pytest checks"],
 ["1:00 PM to 2:00 PM","Lunch and prayer"],
 ["2:00 PM to 4:30 PM","Class 5 · SupportIQ sprint (150 min)"],
 ["4:30 PM to 5:00 PM","Demos, transfer task & Module 6 bridge"]],
 "Bring Saturday's model choice, grading CSV, and pytest check.",
 "Brief orientation only. Sunday has its own deck.");
panel("map","Saturday chapter map","Select a chapter. Press O anytime to return to this map.",
 '<div style="display:grid;grid-template-columns:1fr 1fr;gap:22px;width:92%">'+
 [["ch1-intro","01 · Inside an LLM\n(Tokens, odds, sampling, stopping)"],["ch2-intro","02 · Reach a Model & Memory\n(Local Qwen, Gemini, files)"],["ch3-intro","03 · SupportIQ Prompts & Safety\n(V1 vs V2, injection, eval)"],["ch4-intro","04 · 3-Layer Validation\n(JSON, Pydantic, #ID, exit)"]].map(([id,label])=>'<button '+control+' data-go="'+id+'" style="white-space:pre-line;padding:26px 20px;font-weight:700">'+label+'</button>').join("")+'</div>',
 "Each chapter pairs concise slides with one interactive Streamlit mini-app.",
 "Use O after breaks to jump straight back to the current chapter.");

chapter("inference","01 · Inside an LLM","9:15 AM");
explain("ch1-intro","Generative AI vs. Week 3 classifiers",
  "A classifier picks one label from a fixed list. A generative LLM produces new text one token at a time using billions of frozen weights.",
  [
    {label:"Pretraining",text:"Model predicts next tokens across massive text datasets.",example:"Weights update during training."},
    {label:"Instruction tuning",text:"Model practices following helpful instructions and chat format.",example:"Weights update during tuning."},
    {label:"Inference (today)",text:"Frozen weights answer your prompt. Chatting never retrains the model.",example:"Qwen3.5-4B has ~4 billion learned numbers."},
  ],
  "Open week5/day1/01_llm_inference/app.py now to watch a real local model work live.",
  "Connect back to Week 3 DeliveryIQ (classification) and Week 4 transformers (weights).");
table("tokens","Text becomes subword tokens and IDs","Models never see letters or whole words directly. Each piece maps to an integer ID. ␣ marks a leading space.",
 ["Input","Subword pieces (saved BPE)","Token IDs"],[
 ["unbelievable","un · belie · vable","328 · 21002 · 17254"],
 ["ChatGPT!","Chat · G · PT · !","33731 · 40 · 5736 · 2"],
 ["def greet():","def · ␣greet · ():","1545 · 16524 · 14850"],
 ["Jacob vs Zafar","1 token vs 3 tokens","Names & Urdu split more!"]],
 "Open Tab 1 (Tokens) in the Ch 1 Streamlit app to test live Qwen /tokenize on Urdu, emojis, and code.",
 "Point out why rarer names and Urdu consume more context window and cost more on paid APIs.");
flow("next-token","Prefill, decode, and why LLMs love “7”","Ask “Pick a random number between 1 and 10.” Language models are not fair dice; they assign odds and pick one token per step.",
 [["Read","Prompt tokens enter together in one pass (prefill)."],["Score","Model assigns odds to every next token (“7” leads, then “3”, “4”)."],["Pick","Sampling settings choose one token and append it."],["Repeat","Decoding loops one token at a time until a stop rule fires."]],
 "Streaming simply lets you watch step 4 happen live. Open Tab 3 (Odds) in Ch 1 app for live Qwen logprobs.",
 "Illustrative simplified odds: 7 = 60%, 3 = 25%, 4 = 15%.");
panel("sampling","Temperature, top-k, and top-p reshape the odds","Start with “7” at 60%, “3” at 25%, and “4” at 15%. Move Temperature to watch the leader sharpen or flatten.",
 range("heat",1,4,2,"Temperature",["7","3","4"].map(label=>'<div style="display:grid;grid-template-columns:80px 1fr 100px;align-items:center">'+label+'<div data-bar style="height:24px;background:var(--cyan)"></div><b data-percent></b></div>').join("")+'<div style="font-size:0.85em;color:var(--muted)"><b>top_k=2</b> keeps top 2 counts (“7”, “3”). <b>top_p=0.8</b> keeps leaders until sum hits 80% (60% + 25% = 85%).</div>'),
 "Temperature controls consistency, not truth. At 0, a wrong favorite is wrong every time.",
 "At T=0.5: 0.36/(0.36+0.0625+0.0225) = 80.9% for '7'. Switch to Ch 1 app Tab 3 to run 10 live tries.");
panel("window","Context window budget & three stop reasons","A 128-token teaching window holds rules (18), history (50), question (20), and reply space together.",
 range("budget",0,90,50,"History tokens",'<div style="display:flex;height:66px;align-items:stretch;border:2px solid var(--rule)">'+["Rules","History","Question","Free"].map(label=>'<div data-slot style="border-right:2px solid var(--rule);background:var(--panel);display:grid;place-items:center;overflow:hidden">'+label+'</div>').join("")+'</div>'+'<div style="font-size:0.85em"><b>Stop reasons:</b> Natural end (<code>"stop"</code>) · Stop text like <code>["."]</code> (<code>"stop"</code>) · Hit <code>max_tokens</code> (<code>"length"</code>, truncated!).</div>'),
 "Always check finish_reason before trusting any output. Truncated replies fail silently if you skip this.",
 "Drag history from 50 to 40 so a 50-token reply fits. Test max_tokens=8 in Ch 1 app Tab 2.");
panel("hallucination","Fluent does not mean true","Ask a model for your shop's private refund policy without sending it.",
 box("Hallucination","“Orders over 30 minutes late get an automatic refund.”\n\nInvented fluently from patterns, not your policy.")+
 box("Stale knowledge","Last year's real policy can still be wrong today.\n\nAlways supply current facts inside the prompt."),
 "Confidence and temperature=0 never prove a claim happened.",
 "Bridge into Chapter 2: how do we send messages directly to Local Qwen and Gemini from Python?");
lab("lab-one","Lab 1 · Tokens, Real Odds & Stopping Rules","Purpose: Inspect live Qwen subword pieces, real logprobs, 10-try tallies, and finish_reason cutoffs.",
 ["Run: streamlit run week5/day1/01_llm_inference/app.py (Local Qwen first).",
 "Tab 1: Compare Jacob vs Zafar and an Urdu sentence.",
 "Tab 3: Load odds, adjust sliders, and click Ask 10 times at temp=0 vs temp=1.5.",
 "Tab 2: Test max_tokens=8 vs stop=[\".\"] on the cat prompt. Complete the exercise in 03_sampling_and_stopping.py."],
 "10:15 AM to 10:30 AM. Protected break follows until 10:45 AM.");

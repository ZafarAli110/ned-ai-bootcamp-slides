import {chapter,table,ask,flow,panel,lab,py,section,explain,box,experiment} from "./sunday.ts";

chapter("sun-chain","02 · Qwen + LangChain","9:40 AM");
section("sun-ch2-intro","Structured Tickets with Local Qwen + LangChain","Turn messy complaints into verified Support Ticket Cards, spot a real Local Qwen hallucination, and block bad order IDs in Python.",
  "9:40 AM. Frame Chapter 2 directly around week5/day2/02_langchain_tickets/01_ticket_chain.py.");
explain("sun-ch2-tech","What our ticket chain actually does",
  "LangChain sends our system instructions and complaint to Local Qwen, parses the reply into a strict Ticket object, and hands it to plain Python rules.",
  [
    {label:"One clean call",text:"ChatOpenAI(...).with_structured_output(Ticket) requests JSON matching our 4-field Pydantic schema.",example:"No manual JSON fence parsing or glue wrappers needed."},
    {label:"Prompt vs fact bugs",text:"Tightening System_Instructions fixes hallucinations; Python checks fix wrong order IDs.",example:"Never trust the LLM to verify its own order number."},
    {label:"Local Qwen only in labs",text:"Every lab script connects straight to llama-server on http://127.0.0.1:8080/v1 (qwen-local).",example:"Colab runs Qwen/Qwen2.5-1.5B-Instruct on a free T4 GPU."},
  ],
  "Let Local Qwen handle messy wording; let plain Python enforce exact IDs and human-review rules.",
  "Show the live hallucination next: students remember a real failure they watched happen.");
flow("sun-service","Four steps from complaint to checked card","Every caller (CLI, web form, or API) reuses the same sequence.",
 [["Input","Untrusted customer text arrives as a string."],["Instruct","Pair System_Instructions with the complaint."],["Generate","Local Qwen returns a 4-field Ticket draft."],["Verify","Python checks #ID digits and sets requires_human_review."]],
 "Support staff see the verified fields beside the original words and a clear next action.",
 "Draw a boundary around these steps so Chapter 03 can show how to swap the model behind it without touching rules.");
py("sun-model","Declare the 4-field Ticket schema once","From 01_ticket_chain.py. Pydantic forbids extra keys like refund_approved and keeps order_id as digits-only text.",
 `from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, StrictBool

class Ticket(BaseModel):
    # Reject invented fields and trim extra spaces first.
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    order_id: str | None = Field(pattern=r"^[0-9]+$")
    category: Literal["delivery", "food_quality", "other"]
    refund_requested: StrictBool
    summary: str = Field(min_length=1)`,
 "order_id: '0071' or None\ncategory: 1 of 3 labels\nrefund_requested: true/false\nsummary: non-empty text",
 "A missing order number is null in JSON (None in Python). Quoted 'false' fails StrictBool.",
 "Ask why order_id is str instead of int: int('0071') hides missing leading zeros.");
py("sun-policy","Verify #ID evidence and review flag in Python","From 01_ticket_chain.py. Never let Local Qwen decide requires_human_review or invent an order number.",
 `import re
def verify_ticket(source_text, draft):
    """Reject ID mismatches and decide if support staff must review."""
    source_ids = re.findall(r"#([0-9]+)", source_text)
    claimed_ids = [] if draft.order_id is None else [draft.order_id]
    if source_ids != claimed_ids:
        raise ValueError(f"Rejected {draft.order_id!r}; source says {source_ids}.")
    return draft.refund_requested or draft.order_id is None`,
 "Case A (#4821, refund) → True\nCase B (no ID, cold)   → True\nCase C (#0071, decline) → False",
 "A mismatch stops the function immediately. Missing ID on both sides is allowed, but flags human review.",
 "Stress the difference between raising ValueError (invalid draft) and returning True (valid draft needing human review).");
py("sun-live","Call Local Qwen with structured output","From 01_ticket_chain.py. One ChatOpenAI call handles prompt formatting, HTTP, and JSON validation.",
 `from langchain_openai import ChatOpenAI

chat = ChatOpenAI(
    base_url="http://127.0.0.1:8080/v1",
    model="qwen-local",
    api_key="local-only",
    temperature=0, max_retries=0, timeout=30,
)
extractor = chat.with_structured_output(
    Ticket, method="json_schema", include_raw=True
)
reply = extractor.invoke([
    ("system", Fixed_Instructions),
    ("human", source_text),
])`,
 "reply['parsed'] → Ticket object\nreply['raw'].usage_metadata → tokens",
 "temperature=0 keeps outputs consistent when comparing prompt versions. max_retries=0 prevents hidden loops.",
 "Explain include_raw=True lets us log token counts beside the parsed Ticket.");
panel("sun-hallucination","Demo 1 · Real hallucination (V1) vs fix (V2)","Live Local Qwen output on Case B (“My biryani was cold.”) at temperature=0. Only one sentence changed.",
 box("V1 · Vague_Instructions (2.17s)","Rule said: 'Delays take priority as delivery even when food is cold.'\n\ncategory: delivery  (WRONG)\nsummary: 'Customer reports that their biryani arrived cold, prioritizing the delivery delay over food quality.'")+
 box("V2 · Fixed_Instructions (1.81s)","Rule said: \"Use category='delivery' ONLY if the message explicitly mentions being late or delayed; never invent a delay.\"\n\ncategory: food_quality  (FIXED)\nsummary: 'Customer reports that their biryani arrived cold.'"),
 "Prompt bug (invented delay) → fix by tightening instructions. Test every rule on single-issue cases.",
 "Run demo_1_hallucination_and_fix() live in class! Students immediately remember why vague priority rules hallucinate.");
panel("sun-guardrail","Demo 2 · Valid schema still needs Python verification","Suppose Local Qwen misreads #4821 and returns '4827'. Both are 4-digit strings, so Pydantic allows it.",
 box("Pydantic Schema Check","[PASS] '4827' matches ^[0-9]+$\n\nSchema validation only checks shape, not whether the number came from the customer.")+
 box("Python ID Check (verify_ticket)","[BLOCKED] Rejected order_id='4827'; source says ['4821'].\n\nSupport staff action: Stop! Send the original customer message to support staff."),
 "Fact bug (wrong #ID) → never rely on prompting alone; block it deterministically in Python.",
 "Run python week5/day2/02_langchain_tickets/01_ticket_chain.py to watch Cases A, B, C and the planted 4827 guardrail.");
panel("sun-trace","What reaches each step?","Select a point in the ticket C flow. Predict the type before you reveal it.",
 experiment("chain",["Input","Prompt","Chat reply","Parser","Shop rule"]),
 "After parsing we have a Ticket. Keep the original customer message outside the chain so Python can verify the order ID.",
 "Point out the difference between an AIMessage, its raw JSON content, and the parsed Ticket object.");
lab("sun-lab7","Lab 7 · Run Qwen + LangChain & block injection","10:15 AM to 10:30 AM · Use week5/day2/02_langchain_tickets/01_ticket_chain.py (or 02_langchain_tickets_colab.ipynb).",
 ["Run 01_ticket_chain.py against Local Qwen and inspect Demo 1 (V1 hallucination vs V2 fix).",
 "Verify Demo 2 Support Ticket Cards: Case A (review), Case B (food_quality, review), Case C (0071, ready to file).",
 "Confirm the planted wrong ID '4827' passes Pydantic and gets [BLOCKED] by verify_ticket().",
 "Your turn: Add Case D (prompt injection) and confirm refund_requested stays False."],
 "All labs stay on Local Qwen (or Colab Qwen). Break follows from 10:30 AM to 10:45 AM.");

chapter("sun-provider","03 · Provider replacement (slides only)","10:45 AM");
section("sun-ch3-intro","Provider Replacement (Slides-Only Architecture)","Our hands-on labs use Local Qwen only. These slides show how production teams swap models without changing prompts, schemas, or shop policy.",
  "10:45 AM. Make it unmistakable that students do NOT need Gemini keys or Azure accounts for today's labs.");
explain("sun-ch3-tech","Decoupling logic from model vendors",
  "Your Ticket schema and Python ID guard stay frozen when changing model hosts.",
  [
    {label:"Three settings swap the vendor",text:"Change MODEL_URL, MODEL_NAME, and MODEL_KEY to target a new endpoint.",example:"Local Qwen, Gemini API, and Foundry share one format."},
    {label:"No hidden retries",text:"Set max_retries=0 and a timeout so your app controls every retry.",example:"Stops silent retries inside an 8s budget."},
    {label:"Policy stays frozen",text:"A faster model must never skip verify_ticket() or approve refunds.",example:"Re-run golden cases after every switch."},
  ],
  "Swap providers with configuration, never by rewriting shop policy.",
  "Emphasize: conceptual slides only; no lab requires leaving Local Qwen.");
ask("sun-swap","The shop wants to try a hosted model later",
 "Support staff still submit a complaint and expect a checked ticket. The team wants to move from Local Qwen to a cloud endpoint.",
 "Which lines should change? Which rules must stay exactly the same?",
 "Ask pairs to separate connection config (URL, model, key) from business rules (schema, #ID check, human review).");
flow("sun-process","What runs locally today?","The model file stores learned weights. llama-server (from llama.cpp) loads them and listens on port 8080.",
 [["File","Qwen3.5-4B-Q4_K_M.gguf on disk."],["Server","llama-server loads weights into memory."],["Client","Python sends messages to port 8080."],["Reply","Python checks the result before displaying it."]],
 "This is why our labs work offline with zero API keys and zero customer text leaving your laptop.",
 "Distinguish a refused connection (server stopped) from a 503 loading status.");
table("sun-config","Only 3 settings change across providers (slides only)","The same ChatOpenAI code works across all three endpoints when configured with environment variables.",
 ["Provider","MODEL_URL","MODEL_NAME","MODEL_KEY"],[
 ["Local Qwen (today's labs)","http://127.0.0.1:8080/v1","qwen-local","local-only (no key needed)"],
 ["Gemini API (concept)","https://generativelanguage.googleapis.com/v1beta/openai/","gemini-3.1-flash-lite","Secret from .env"],
 ["Microsoft Foundry (concept)","https://<resource>.openai.azure.com/openai/v1/","<deployment-name>","Approved credential"]],
 "Commit a blank .env.example file. Keep real keys out of Git, prompts, logs, and browser code.",
 "Point out that students do not configure Gemini or Foundry in Day 2 labs; this table is architecture reference for production and AZ-103/AI-103.");
flow("sun-foundry","Microsoft Foundry on paper","In Microsoft Foundry, a deployment exposes a chosen catalog model under a configured name at an endpoint URL.",
 [["Catalog","Choose an approved text model."],["Deployment","Copy the assigned deployment name."],["Access","Read the endpoint URL and sign-in method."],["Verify","Run the same golden cases and #ID guard."]],
 "Check whether a deployment supports native JSON schemas, temperature, and token usage before switching.",
 "Keep this strictly conceptual. No Azure account is required for Module 5.");
table("sun-choice","Illustrative trade-off: faster reply vs lost fact","Suppose a hosted model charges $2 per 1M input tokens and $6 per 1M output tokens. Fictional comparison on Case A.",
 ["Observation","Local Qwen example","Hosted example"],[
 ["Summary","Keeps delay and cold food","Drops cold food"],
 ["Elapsed time","3.2 seconds","1.4 seconds"],
 ["Cost","Laptop time and electricity","100 in / 50 out tokens ($0.0005)"],
 ["Data destination","Stays on laptop","Leaves to remote API"]],
 "Hosted estimate = (100 × $2 + 50 × $6) ÷ 1,000,000 = $0.0005 per call ($0.50 per 1,000 calls).",
 "Ask: is saving 1.8 seconds worth hiding the cold biryani complaint from support staff?");
ask("sun-decision","Which setup would you recommend?","A small support desk needs accurate summaries, predictable latency, and a permitted destination for customer text.",
 "Write four short sentences covering quality, latency, cost, and privacy. Which decision stays with human staff?",
 "11:10 AM. Transition to Chapter 04: putting our Local Qwen ticket service behind a real FastAPI backend, Streamlit UI, and CLI.");

import {chapter,table,ask,flow,panel,lab,py,section,box,control} from "./format.ts";

chapter("validate","07 · Check the ticket","4:00 PM");
section("ch7-intro","Structured Outputs & Deterministic Validation","Turn free-form model text into strict Python objects using JSON parsing, Pydantic schemas and independent source-evidence checks.",
  "4:00 PM. Introduce Chapter 7 technically before showing the prose extraction problem.");
const funnelSvg=`<svg viewBox="0 0 1040 245" style="width:100%;max-width:1040px;height:auto" role="img" aria-label="Three-layer validation funnel: Layer 1 JSON syntax, Layer 2 Pydantic schema, Layer 3 Source evidence and Python policy">
  <defs><marker id="m5f" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1L10 5L0 9Z" fill="var(--cyan)"/></marker></defs>
  <rect x="20" y="42" width="210" height="118" rx="10" fill="var(--panel)" stroke="var(--rule)" stroke-width="2"/>
  <text x="125" y="84" text-anchor="middle" style="font:700 17px var(--sans);fill:var(--ink)">Raw Model Reply</text>
  <text x="125" y="112" text-anchor="middle" style="font:400 14px var(--sans);fill:var(--muted)">Text string +</text>
  <text x="125" y="132" text-anchor="middle" style="font:400 14px var(--sans);fill:var(--muted)">finish_reason</text>
  <line x1="230" y1="101" x2="262" y2="101" stroke="var(--cyan)" stroke-width="2.5" marker-end="url(#m5f)"/>
  <rect x="268" y="42" width="220" height="118" rx="10" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2.5"/>
  <text x="378" y="76" text-anchor="middle" style="font:700 13px var(--mono);fill:var(--cyan2)">LAYER 1 · SYNTAX</text>
  <text x="378" y="106" text-anchor="middle" style="font:700 17px var(--sans);fill:var(--ink)">JSON Parse</text>
  <text x="378" y="132" text-anchor="middle" style="font:400 13.5px var(--sans);fill:var(--muted)">Stops cutoffs &amp; broken braces</text>
  <line x1="488" y1="101" x2="520" y2="101" stroke="var(--cyan)" stroke-width="2.5" marker-end="url(#m5f)"/>
  <rect x="526" y="42" width="230" height="118" rx="10" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2.5"/>
  <text x="641" y="76" text-anchor="middle" style="font:700 13px var(--mono);fill:var(--cyan2)">LAYER 2 · SHAPE</text>
  <text x="641" y="106" text-anchor="middle" style="font:700 17px var(--sans);fill:var(--ink)">Pydantic Schema</text>
  <text x="641" y="132" text-anchor="middle" style="font:400 13.5px var(--sans);fill:var(--muted)">Types, choices &amp; no extra keys</text>
  <line x1="756" y1="101" x2="788" y2="101" stroke="var(--cyan)" stroke-width="2.5" marker-end="url(#m5f)"/>
  <rect x="794" y="42" width="226" height="118" rx="10" fill="var(--panel)" stroke="var(--coral)" stroke-width="2.5"/>
  <text x="907" y="76" text-anchor="middle" style="font:700 13px var(--mono);fill:var(--coral)">LAYER 3 · TRUTH</text>
  <text x="907" y="106" text-anchor="middle" style="font:700 17px var(--sans);fill:var(--ink)">Evidence &amp; Policy</text>
  <text x="907" y="132" text-anchor="middle" style="font:400 13.5px var(--sans);fill:var(--muted)">Exact #ID match + review flag</text>
  <text x="520" y="210" text-anchor="middle" style="font:600 15px var(--sans);fill:var(--muted)">A reply must pass all three layers before a clerk sees it as a checked ticket.</text>
</svg>`;
panel("ch7-funnel","Three layers of checks for every model reply","Never trust a single check. Each layer catches a different class of mistake.",
  funnelSvg,
  "Schema validation stops bad types; only checking against the original text catches an invented order ID.",
  "Keep this mental model visible through Lab 6. Ask which layer stops `order_id: \"9999\"` (Layer 3) vs `refund_requested: \"false\"` (Layer 2).");
ask("prose","How would Python read this answer?",
 "“The customer wants a refund for a late delivery. The order is 4821.”",
 "If the model writes the number first next time, can we still rely on its position?",
 "Have students name the field they would look up. A dictionary allows access by name even if the order changes.");
panel("contract","Agree on the four fields","Structured output follows an agreed shape. JSON sends that record as text. A Python dictionary holds the values in memory.",
 '<pre>{\n  "order_id": "4821",\n  "category": "delivery",\n  "refund_requested": true,\n  "summary": "Cold food, 45 minutes late. Refund requested."\n}</pre>' +box("Read the values","Text uses double quotes.\nJSON true becomes Python True.\nJSON null becomes Python None."),
 "Keep order numbers as text so “0071” survives. A missing number is null. The field must still be present.",
 "Contrast an absent key with a present key whose value is null. The summary can be paraphrased. Ask who adds the review flag.");
py("parse","Step 1 · Can Python read the text?","See week5/day1/04_structured_outputs/01_json.py. Parsing turns JSON text into Python values.",
 `import json
# A complete reply for ticket B, with no order number.
raw = ('{"order_id": null, "category": "food_quality", '
       '"refund_requested": false, '
       '"summary": "Customer reports cold biryani."}')
record = json.loads(raw)
print(record["order_id"])
print(record["refund_requested"])`,
 "None\nFalse",
 "Delete the final brace. Python raises JSONDecodeError because the text no longer follows the format.",
 "Explain that adjacent quoted strings combine. Restore the brace. Ask if the parser knows which categories the shop accepts.");
table("shape","Step 2 · Which records should we reject?","A schema states the required fields, their types and the values allowed in each one.",
 ["Valid JSON fragment","Problem","Required rule"],[
 ['"order_id": 71',"Zeros can disappear.","Use digits in text, or null."],
 ['"category": "angry"',"A mood is not an allowed topic.","Use delivery, food_quality or other."],
 ['"refund_requested": "false"',"Quoted words are text.","Require a boolean, true or false."],
 ['"summary": "   "',"Spaces tell the clerk nothing.","Require text after trimming spaces."],
 ['"refund_approved": true',"The model lacks that authority.","Reject extra fields."]],
 "JSON can be readable and still violate our shop’s rules.",
 "Ask which row would be particularly dangerous in a Python if statement. Nonempty text is truthy, including the string false.");
py("schema-basic","Describe the four fields with Pydantic","Start week5/day1/04_structured_outputs/ticket.py. A BaseModel declares the required field names and types.",
 `from typing import Literal
from pydantic import BaseModel

class Ticket(BaseModel):
    order_id: str | None
    category: Literal["delivery", "food_quality", "other"]
    refund_requested: bool
    summary: str`,
 "Four required fields:\nstr or None · allowed category\nboolean · summary text",
 "This first version accepts the right shape, but still lets extra fields, blank spaces or quoted booleans slip through.",
 "Pause here so beginners read BaseModel cleanly before adding the strict rules on the next slide. Explain `|` as 'or' and `Literal` as a fixed choice list.");
py("schema","Harden the Ticket schema against subtle bugs","Continue ticket.py. Add strict Pydantic rules so spaces, extra fields and quoted booleans fail fast.",
 `from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, StrictBool

class Ticket(BaseModel):
    # Reject unlisted fields, including refund_approved.
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    order_id: str | None = Field(pattern=r"^[0-9]+$")
    category: Literal["delivery", "food_quality", "other"]
    refund_requested: StrictBool
    summary: str = Field(min_length=1)`,
 "extra='forbid' blocks refund_approved.\nStrictBool rejects \"false\".\npattern requires digits only.",
 "Whitespace is stripped before checking min_length. Leading zeros stay safe because order_id is text.",
 "Trace the regex anchors ^ and $ and explain + means one or more digits. Contrast this hardened class with the basic slide.");
py("check","Check a complete reply","Continue ticket.py. Validate the dictionary created by json.loads before using its fields.",
 `from pydantic import ValidationError
try:
    ticket = Ticket.model_validate(record)
    print(ticket.category)
except ValidationError:
    # Never invent a replacement field.
    raise SystemExit("Please send this case for review.")`,
 "food_quality\n\nRemove category and rerun to see the review message.",
 "Ticket.model_validate_json(raw) can perform both steps directly on JSON text.",
 "If the earlier parse failed, there is no record to validate. Restore the valid input before continuing. Ask which factual errors a schema cannot detect.");
panel("invent","Step 3 · Can this valid record be false?","A · “Order #4821 came 45 minutes late. My biryani was cold. I want my money back.”",
 '<div data-verify style="display:grid;gap:18px;width:92%"><div>'+["4821","9999","missing","extra field","cutoff"].map(x=>'<button '+control+' data-case="'+x+'">'+x+'</button>').join(" ")+'</div><pre data-record></pre><div role="status" data-status></div></div>',
 "Compare the ID with the source. A matching ID still leaves the summary and intent to check.",
 "Pick 9999 first. The schema accepts four digits. Then trigger missing category, extra approval and malformed JSON. This browser exercise simulates the checks.");
py("evidence","Check the source before accepting an ID","Continue ticket.py with B. The shop uses a # followed by digits. Search the original text for every match.",
 `import re
source = "My biryani was cold."
# Capture the digits after each #, keeping leading zeros.
ids = re.findall(r"#([0-9]+)", source)
ticket = Ticket.model_validate_json(raw)
expected = [] if ticket.order_id is None else [ticket.order_id]
if ids != expected:
    raise ValueError("Order number needs review")
print(ids, expected)`,
 "[] []\n\nBoth lists are empty for B.",
 "A mismatch or several marked IDs goes to staff. This simple rule assumes the shop’s # format.",
 "Explain a regular expression as a text search pattern. Trace [4821] against [9999] as lists of strings. Distinguish missing evidence from a successful lookup.");
py("review","Who decides whether staff must review?","Continue ticket.py. A fixed Python rule gives the same result every time for the same checked values.",
 `# Flag a request or a missing order number.
requires_human_review = (
    ticket.refund_requested
    or ticket.order_id is None
)
print(ticket.refund_requested)
print(ticket.order_id)
print(requires_human_review)`,
 "False\nNone\nTrue",
 "B needs review because its number is missing. A needs review because of the request. C has neither condition.",
 "Ask why a false review flag never means refund approved. There is no payment operation here.");
table("modes","How much can the provider enforce?","A provider can limit what the model generates. Support depends on the model and endpoint.",
 ["Method","What it does","What we still check"],[
 ["Plain instruction","Asks for JSON in the prompt.","Syntax, required fields and facts."],
 ["JSON mode","Restricts a successful complete reply to JSON.","Allowed fields, types and facts."],
 ["Schema-constrained output","Restricts generation to a supported shape.","Completion status and evidence."]],
 "Check for refusals, cutoffs and errors on every path. A valid shape cannot prove the facts.",
 "Ask which option would stop a fabricated numeric ID. None can establish the source by shape alone.");
py("parser","Two paths to a checked object","Continue ticket.py. A LangChain parser reads returned text. A compatible model wrapper can instead return a Ticket directly.",
 `from langchain_core.output_parsers import PydanticOutputParser

# Path A starts with completed text from the model.
parser = PydanticOutputParser(pydantic_object=Ticket)
parsed = parser.invoke(raw)
print(parsed.category)`,
 "food_quality",
 "Path B uses chat.with_structured_output(Ticket) where supported. Check its result against the source directly.",
 "Show the two paths separately. Do not parse an already checked object as text. A parser error must reach the same safe failure path.");
py("live-ticket","Connect a real reply to the checker","See week5/day1/04_structured_outputs/03_two_output_paths.py. Ask for the four fields using the Ticket class.",
 `# Path B uses a model that supports a JSON schema.
extract = chat.with_structured_output(Ticket, method="json_schema")
source = "My biryani was cold."
instructions = (
    "Cold food means food_quality. Use null for a missing ID. "
    "Only an explicit refund request counts. Summarize the facts."
)
result = extract.invoke([("system", instructions), ("human", source)])
print(result.order_id, result.category, result.refund_requested)`,
 "Expected for B\n\nNone food_quality False",
 "Run the source check on result before using it. If the endpoint lacks this feature, use the recorded reply and parser.",
 "Show the four actual fields including summary. Ask what happens if the type checks pass but the category is wrong. Staff still need evidence.");
flow("recover","What if the second reply also fails?","A retry is another attempt after a failure. The shop allows at most two model calls per submission.",
 [["Inspect","Check for a cutoff, parse error or bad field."],["Correct once","If time remains, ask once for a complete corrected reply."],["Check again","Run every check on the new reply."],["Stop","On failure, send the case to staff."]],
 "Never present a guessed ID as a fallback. A source mismatch goes straight to review.",
 "Ask how many calls are allowed if the first reply fails. Two total, including any automatic retry. Hand out the lab at 4:25 PM.");
lab("lab-six","Lab 6 · Break the ticket checker","4:25 PM to 4:45 PM · Start from B. Predict the first failed check before each run.",
 ["Validate the correct reply. Save its category and review result.",
 "Remove the closing brace. Restore it, then remove category.",
 "Try a quoted boolean, then an invented number. Explain which check catches each.",
 "Write one test and save one rejected example for Sunday’s team."],
 "Expected order is syntax, schema, schema and evidence. Use ticket.py with the recorded B even if inference is unavailable. Check that no code continues with stale data.");

chapter("transfer","08 · Independent work","4:45 PM");
section("ch8-intro","Independent Transfer Challenge","Apply today’s extraction, validation and source-check pattern to a brand-new complaint without peeking at the worked examples.",
  "4:45 PM. Give students 12 minutes of quiet solo work before showing the answer slide.");
lab("exit","A fresh order · Start from a blank file","4:45 PM to 5:00 PM · “Order #0042 arrived cold. No refund please.”",
 ["Write the expected fields on paper. Underline the evidence for each.",
 "Use the supplied Ticket class. Read a fresh JSON reply and validate it.",
 "Check the identifier against the text. Calculate the review flag in Python.",
 "Change one field to a plausible wrong value. Show the check that catches it."],
 "Allow 12 minutes before the reveal. Supply the class definition as a copyable snippet. If offline, partners exchange drafted replies. Ask why the presence of refund is insufficient.");
table("exit-answer","Check your answer for order #0042","“Order #0042 arrived cold. No refund please.”",
 ["Field","Expected value","Evidence or rule"],[
 ["order_id",'"0042"',"Keep all four digits after #."],
 ["category","food_quality","Cold food, no reported delay."],
 ["refund_requested","false","The customer explicitly declines."],
 ["summary","Cold order, no refund wanted.","Preserve both facts."],
 ["requires_human_review","false","Number present and no refund request."]],
 "If the reply said “0043”, the schema would pass. Comparing it with the source would catch the error.",
 "Ask a student to explain the distinction between a true boolean and the string false. Collect a rejected case for tomorrow.");
ask("tomorrow","Which other complaints mean the same thing?",
 "A customer writes “Food came late.” One earlier ticket says “Delivery was delayed.” Another says “Food tasted great.”",
 "Which ticket shares a word? Which shares the meaning? Tomorrow we will measure the difference.",
 "Close at 5:00 PM. The praise shares food, the delay shares meaning. Bring prompts, comparison table and bad reply. Sunday begins with vectors, then the API, form and TA project.");

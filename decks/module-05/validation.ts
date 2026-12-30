import {chapter,table,ask,flow,panel,lab,py,box,control} from "./format.ts";

chapter("validate","07 · Check the ticket","4:00 PM");
ask("prose","How would Python read this answer?",
 "“The customer wants a refund for a late delivery. The order is 4821.”",
 "If the model writes the number first next time, can we still rely on its position?",
 "Have students name the field they would look up. A dictionary allows access by name even if the order changes.");
panel("contract","Agree on the four fields","Structured output follows an agreed shape. JSON sends that record as text. A Python dictionary holds the values in memory.",
 '<pre>{\n  "order_id": "4821",\n  "category": "delivery",\n  "refund_requested": true,\n  "summary": "Cold food, 45 minutes late. Refund requested."\n}</pre>' +box("Read the values","Text uses double quotes.\nJSON true becomes Python True.\nJSON null becomes Python None."),
 "Keep order numbers as text so “0071” survives. A missing number is null. The field must still be present.",
 "Contrast an absent key with a present key whose value is null. The summary can be paraphrased. Ask who adds the review flag.");
py("parse","Step 1 · Can Python read the text?","Start ticket.py. Parsing means reading text according to a format and producing values Python can use.",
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
py("schema","Describe a ticket with Pydantic","Continue ticket.py. Pydantic checks values against a Python class. Each line declares one required field.",
 `from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, StrictBool

class Ticket(BaseModel):
    # Reject unlisted fields, including refund_approved.
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    order_id: str | None = Field(pattern=r"^[0-9]+$")
    category: Literal["delivery", "food_quality", "other"]
    refund_requested: StrictBool
    summary: str = Field(min_length=1)`,
 "Literal lists choices.\nStrictBool requires a real boolean.\nThe pattern accepts one or more digits.",
 "The vertical bar allows either text or None. The order_id field is still required.",
 "Trace the anchors from beginning to end. The plus sign means one or more. Explain whitespace stripping before checking minimum length.");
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
py("live-ticket","Connect a real reply to the checker","Open ticket.py. Add the chat setup from prompts.py. Ask for the four fields using the Ticket class.",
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

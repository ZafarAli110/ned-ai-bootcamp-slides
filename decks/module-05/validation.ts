import {chapter, table, panel, lab, py, box, control} from "./format.ts";

chapter("validate","04 · 3-layer validation","4:00 PM");
const funnelSvg=`<svg viewBox="0 0 1040 245" style="width:100%;max-width:1040px;height:auto" role="img" aria-label="Three-layer validation funnel: Layer 1 JSON syntax, Layer 2 Pydantic schema, Layer 3 Source evidence and Python policy">
  <defs><marker id="m5f" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1L10 5L0 9Z" fill="var(--cyan)"/></marker></defs>
  <rect x="20" y="42" width="210" height="118" rx="10" fill="var(--panel)" stroke="var(--rule)" stroke-width="2"/>
  <text x="125" y="84" text-anchor="middle" style="font:700 17px var(--sans);fill:var(--ink)">Raw Model Reply</text>
  <text x="125" y="112" text-anchor="middle" style="font:400 14px var(--sans);fill:var(--muted)">Text + finish_reason</text>
  <line x1="230" y1="101" x2="262" y2="101" stroke="var(--cyan)" stroke-width="2.5" marker-end="url(#m5f)"/>
  <rect x="268" y="42" width="220" height="118" rx="10" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2.5"/>
  <text x="378" y="76" text-anchor="middle" style="font:700 13px var(--mono);fill:var(--cyan2)">LAYER 1 · SYNTAX</text>
  <text x="378" y="106" text-anchor="middle" style="font:700 17px var(--sans);fill:var(--ink)">JSON Parse</text>
  <text x="378" y="132" text-anchor="middle" style="font:400 13.5px var(--sans);fill:var(--muted)">Stops cutoffs &amp; bad braces</text>
  <line x1="488" y1="101" x2="520" y2="101" stroke="var(--cyan)" stroke-width="2.5" marker-end="url(#m5f)"/>
  <rect x="526" y="42" width="230" height="118" rx="10" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2.5"/>
  <text x="641" y="76" text-anchor="middle" style="font:700 13px var(--mono);fill:var(--cyan2)">LAYER 2 · SHAPE</text>
  <text x="641" y="106" text-anchor="middle" style="font:700 17px var(--sans);fill:var(--ink)">Pydantic Schema</text>
  <text x="641" y="132" text-anchor="middle" style="font:400 13.5px var(--sans);fill:var(--muted)">Types &amp; no extra keys</text>
  <line x1="756" y1="101" x2="788" y2="101" stroke="var(--cyan)" stroke-width="2.5" marker-end="url(#m5f)"/>
  <rect x="794" y="42" width="226" height="118" rx="10" fill="var(--panel)" stroke="var(--coral)" stroke-width="2.5"/>
  <text x="907" y="76" text-anchor="middle" style="font:700 13px var(--mono);fill:var(--coral)">LAYER 3 · TRUTH</text>
  <text x="907" y="106" text-anchor="middle" style="font:700 17px var(--sans);fill:var(--ink)">Evidence &amp; Policy</text>
  <text x="907" y="132" text-anchor="middle" style="font:400 13.5px var(--sans);fill:var(--muted)">Exact #ID + review flag</text>
  <text x="520" y="210" text-anchor="middle" style="font:600 15px var(--sans);fill:var(--muted)">Every reply passes all three layers before reaching a clerk.</text>
</svg>`;
panel("ch4-intro","Three validation layers for every reply","Each deterministic Python layer catches a different mistake.",
  funnelSvg,
  "Schema blocks bad types; only checking the source text catches an invented order ID.",
  "4:00 PM. Ask which layer stops \"false\" (Layer 2) vs \"9999\" (Layer 3).");
panel("json-contract","Layer 1: JSON contract & safe parsing","json.loads() parses text into a dict or raises JSONDecodeError.",
 '<pre>{\n  "order_id": "4821",\n  "category": "delivery",\n  "refund_requested": true,\n  "summary": "Cold food, 45 min late. Refund requested."\n}</pre>'+box("JSON vs Python","true -> True\nnull -> None\nKeep \"0071\" as str!"),
 "Truncated replies missing a brace fail fast. Never trust bool(\"false\") (it is True).",
 "Run 01_validate_ticket.py.");
py("pydantic-schema","Layer 2: Strict Ticket schema (ticket.py)","Pydantic rejects bad types, blank summaries, and unauthorized keys.",
 `from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, StrictBool

class Ticket(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    order_id: str | None = Field(pattern=r"^[0-9]+$")
    category: Literal["delivery", "food_quality", "other"]
    refund_requested: StrictBool
    summary: str = Field(min_length=1)`,
 "extra=\"forbid\" blocks refund_approved.\nStrictBool rejects \"false\".\npattern keeps digits only.",
 "Ticket.model_validate_json(raw) checks Layers 1 and 2 together.",
 "Leading zeros survive because order_id is text.");
panel("evidence-policy","Layer 3: Valid shape, wrong fact","Case A: “Order #4821 came 45 minutes late. My biryani was cold. I want my money back.”",
 '<div data-verify style="display:grid;gap:14px;width:94%"><div>'+["4821","9999","missing","extra field","cutoff"].map(x=>'<button '+control+' data-case="'+x+'">'+x+'</button>').join(" ")+'</div><pre data-record></pre><div role="status" data-status></div><div style="font-size:0.85em;color:var(--muted)"><code>#([0-9]+)</code> check · Python owns <code>requires_human_review = refund_requested or order_id is None</code></div></div>',
 "Check the source ID before trusting any ticket.",
 "Click 9999 first: schema passes, evidence fails.");
table("provider-modes","Extraction paths & 2-attempt cap","02_live_extraction.py compares both LangChain paths.",
 ["Method","Guarantees","Still check"],[
 ["PydanticOutputParser","Parses returned JSON text.","finish_reason == 'stop' and #ID."],
 ["with_structured_output","Constrains shape if supported.","Completion status and #ID."]],
 "Max 2 attempts total per submission. On failure or ID mismatch, route to staff.",
 "Never show stale data after an error.");
lab("lab-six","Lab 6 · Break the 3-Layer Ticket Checker","Purpose: Prove which layer catches each fault and lock the guard with pytest.",
 ["Run: streamlit run week5/day1/04_structured_outputs/app.py",
 "Inject all 6 faults on Case A, then switch to Live model.",
 "Run ticket.py, 01_validate_ticket.py, and 02_live_extraction.py.",
 "Write one pytest test verifying needs_review() rejects a wrong ID."],
 "4:25 PM to 4:45 PM.");
lab("exit","Exit Challenge · Order #0042","Purpose: Independently validate a brand-new complaint from a blank file.",
 ["“Order #0042 arrived cold. No refund please.”",
 "Predict all 5 fields (including requires_human_review).",
 "Validate JSON + #ID check from a blank file beside ticket.py.",
 "Change \"0042\" to \"0043\" and verify needs_review() raises ValueError."],
 "4:45 PM to 5:00 PM.");
table("exit-answer","Reveal: Order #0042 & Sunday bridge","“Order #0042 arrived cold. No refund please.”",
 ["Field","Expected","Rule"],[
 ["order_id",'"0042"',"Keep all four digits after #."],
 ["category","food_quality","Cold food, no delay."],
 ["refund_requested","false","Explicitly declined."],
 ["requires_human_review","false","ID present, no refund request."]],
 "Sunday teaser: “Food came late” vs “Delivery was delayed” vs “Food tasted great”.",
 "Close at 5:00 PM. Sunday opens with embeddings & cosine similarity.");

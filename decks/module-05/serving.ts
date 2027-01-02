import {chapter,table,ask,flow,panel,lab,py,section,explain,box,experiment} from "./sunday.ts";

chapter("sun-web","04 · Ticket API, UI & CLI","11:15 AM");
section("sun-ch4-intro","Mini-Project 2: Ticket API, Web UI & CLI (Local Qwen)","Place a validated FastAPI backend between two clients (Streamlit web UI and cli.py) and Local Qwen so rules stay in one place.",
  "11:15 AM. Frame Chapter 4 around week5/day2/03_ticket_api_app/.");
const servingSvg=`<svg viewBox="0 0 1080 250" style="width:100%;max-width:1080px;height:auto" role="img" aria-label="Serving architecture: Streamlit UI on port 8501 and CLI cli.py both send JSON to FastAPI on port 8000, which runs service.py and calls Local Qwen on port 8080">
  <defs><marker id="m5s" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1L10 5L0 9Z" fill="var(--cyan)"/></marker></defs>
  <rect x="20" y="34" width="215" height="72" rx="10" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2.5"/>
  <text x="127" y="65" text-anchor="middle" style="font:700 16px var(--sans);fill:var(--ink)">Streamlit UI (app.py)</text>
  <text x="127" y="90" text-anchor="middle" style="font:700 12.5px var(--mono);fill:var(--cyan2)">port 8501 · browser</text>
  <rect x="20" y="122" width="215" height="68" rx="10" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2.5"/>
  <text x="127" y="152" text-anchor="middle" style="font:700 16px var(--sans);fill:var(--ink)">Terminal CLI (cli.py)</text>
  <text x="127" y="175" text-anchor="middle" style="font:700 12.5px var(--mono);fill:var(--cyan2)">auto-starts port 8000</text>
  <line x1="235" y1="70" x2="292" y2="100" stroke="var(--cyan)" stroke-width="2.5" marker-end="url(#m5s)"/>
  <line x1="235" y1="156" x2="292" y2="122" stroke="var(--cyan)" stroke-width="2.5" marker-end="url(#m5s)"/>
  <rect x="298" y="34" width="465" height="156" rx="12" fill="none" stroke="var(--coral)" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="530" y="56" text-anchor="middle" style="font:700 12.5px var(--mono);fill:var(--coral)">SERVER BOUNDARY (VALIDATION &amp; POLICY LIVE HERE)</text>
  <rect x="318" y="68" width="195" height="102" rx="9" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2"/>
  <text x="415" y="102" text-anchor="middle" style="font:700 16px var(--sans);fill:var(--ink)">FastAPI (api.py)</text>
  <text x="415" y="126" text-anchor="middle" style="font:700 13px var(--mono);fill:var(--cyan2)">port 8000 · /analyze</text>
  <text x="415" y="150" text-anchor="middle" style="font:400 12.5px var(--sans);fill:var(--muted)">GET /health · 422/502/503</text>
  <line x1="513" y1="119" x2="544" y2="119" stroke="var(--cyan)" stroke-width="2.5" marker-end="url(#m5s)"/>
  <rect x="550" y="68" width="193" height="102" rx="9" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2"/>
  <text x="646" y="102" text-anchor="middle" style="font:700 16px var(--sans);fill:var(--ink)">service.py</text>
  <text x="646" y="126" text-anchor="middle" style="font:400 12.5px var(--sans);fill:var(--muted)">4 Python guards</text>
  <text x="646" y="150" text-anchor="middle" style="font:400 12.5px var(--sans);fill:var(--muted)">Local Qwen client</text>
  <line x1="743" y1="119" x2="826" y2="119" stroke="var(--cyan)" stroke-width="2.5" marker-end="url(#m5s)"/>
  <rect x="832" y="54" width="226" height="116" rx="10" fill="var(--panel)" stroke="var(--rule)" stroke-width="2.5"/>
  <text x="945" y="96" text-anchor="middle" style="font:700 17px var(--sans);fill:var(--ink)">Local Qwen</text>
  <text x="945" y="122" text-anchor="middle" style="font:700 13px var(--mono);fill:var(--muted)">port 8080 · qwen-local</text>
  <text x="945" y="148" text-anchor="middle" style="font:400 13px var(--sans);fill:var(--muted)">llama-server</text>
  <text x="540" y="224" text-anchor="middle" style="font:600 15px var(--sans);fill:var(--muted)">One FastAPI backend serves BOTH clients without duplicating prompts or checks.</text>
</svg>`;
panel("sun-ch4-arch","One FastAPI backend serves two clients","Separate UI rendering, HTTP validation, and Local Qwen access so each layer stays small and testable.",
  servingSvg,
  "Both Streamlit (app.py) and the terminal CLI (cli.py) reuse the exact same rules inside service.py.",
  "Point out the single root command for CLI + API: python week5/day2/03_ticket_api_app/cli.py.");
ask("sun-journey","What happens when support staff click Submit?",
 "Local Qwen runs on port 8080. Support staff use either a browser form or cli.py. We want one checked ticket, even if someone submits spaces.",
 "Which program should reject a blank message before calling Local Qwen?",
 "Check at the API boundary. A disabled button helps in the UI, but another client can call POST /analyze directly.");
flow("sun-ports","Trace a single submission","An API defines what requests enter and what JSON returns. A route pairs POST with /analyze.",
 [["Client","Streamlit (8501) or cli.py sends JSON."],["FastAPI · 8000","POST /analyze strips spaces and checks min_length."],["service.py","Refuses privacy leaks locally, then calls Qwen."],["Local Qwen · 8080","Returns JSON; Python runs 4 guards before 200 OK."]],
 "Run both API and CLI with one command: python week5/day2/03_ticket_api_app/cli.py.",
 "Explain that cli.py auto-starts uvicorn api:app on port 8000 if it is not running and stops it cleanly on exit.");
panel("sun-contract","What crosses the API boundary?","Clients send one field. On HTTP 200 OK, FastAPI returns five verified fields.",
 '<pre>POST /analyze\n{\n  "message": "My biryani was cold."\n}</pre>'+box("200 · Success for B","order_id               null\ncategory               food_quality\nrefund_requested       false\nsummary                Customer reports cold biryani.\nrequires_human_review  true"),
 "The fifth field is always computed by Python. Missing evidence triggers human review.",
 "Ask students to count the input fields (1) and output fields (5).");
py("sun-api","Define what the API accepts and returns","From api.py. FastAPI validates incoming JSON with Pydantic BEFORE the route function runs.",
 `from fastapi import FastAPI, HTTPException
import service
from service import TicketResponse

app = FastAPI(title="Week 5 Mini-Project · Ticket API")

class Complaint(BaseModel):
    # Strip spaces so "   " becomes "" and triggers HTTP 422 automatically.
    model_config = ConfigDict(str_strip_whitespace=True)
    message: str = Field(min_length=1)`,
 "Blank text → HTTP 422 (zero Qwen calls)\nValid text → enters analyze()",
 "TicketResponse inherits all 4 Ticket fields and adds requires_human_review: bool.",
 "Trace three spaces -> empty string -> length 0 -> automatic 422 before service.py runs.");
py("sun-route","Wire /health and /analyze to service.py","From api.py. Each Python exception maps cleanly to an HTTP status code.",
 `@app.get("/health")
def health():
    return {"status": "ok", "model": service.MODEL_NAME}

@app.post("/analyze", response_model=TicketResponse)
def analyze(body: Complaint):
    try:
        return service.analyze_message(body.message)
    except ValueError as error:
        raise HTTPException(502, f"Draft rejected: {error}") from None
    except ConnectionError:
        raise HTTPException(503, "Local Qwen unreachable on :8080.") from None`,
 "200 → verified 5-field ticket\n502 → bad draft / wrong ID\n503 → Local Qwen stopped",
 "Run python week5/day2/03_ticket_api_app/cli.py from the repo root to test all 6 scenarios live.",
 "Explain why ConnectionError maps to 503 while ValueError maps to 502.");
py("sun-form","Send the Streamlit form only on submit","From app.py. A form batches edits until support staff click Check ticket.",
 `import httpx
import streamlit as st
API_BASE = "http://127.0.0.1:8000"

with st.form("ticket_form"):
    preset = st.selectbox("Pick a complaint scenario", list(PRESETS.keys()))
    message = st.text_area("Customer message", value=PRESETS[preset])
    submitted = st.form_submit_button("Check ticket")`,
 "Dropdown includes Cases A to E, blank spaces (422), and custom text.",
 "Streamlit only knows http://127.0.0.1:8000. It never calls Local Qwen directly.",
 "Contrast st.form with live widgets that rerun and send HTTP requests on every keystroke.");
py("sun-submit","Show a fresh ticket or a safe error","From app.py. On every submit, fresh columns clear any earlier ticket immediately.",
 `if submitted:
    left_col, right_col = st.columns(2)
    try:
        reply = httpx.post(
            f"{API_BASE}/analyze", json={"message": message}, timeout=25
        )
    except httpx.RequestError:
        right_col.error("Cannot reach FastAPI on port 8000.")
        return
    if reply.status_code == 200:
        right_col.json(reply.json())
    else:
        right_col.error(ERROR_TEXT.get(reply.status_code, "Failed."))`,
 "200 → fresh 5-field ticket\n422 / 502 / 503 → clear error\nAPI down → safe message",
 "Never leave a previous valid ticket visible beside a new failed complaint.",
 "Compare app.py with cli.py: both call the exact same POST /analyze contract.");
lab("sun-lab9","Lab 8 · Run the Ticket API, CLI & Web UI","11:50 AM to 12:15 PM · Work inside week5/day2/03_ticket_api_app/.",
 ["Run python week5/day2/03_ticket_api_app/cli.py from the repo root (auto-starts FastAPI!).",
 "Choose option 3 to run all 6 scenarios against Local Qwen (Cases A to E + blank 422).",
 "Launch uvicorn api:app and streamlit run app.py in 2 terminals; test Case C and blank spaces.",
 "Stop FastAPI, resubmit, and verify the old ticket disappears. Run pytest -q test_api.py."],
 "Protect the break from 12:15 PM to 12:30 PM.");

chapter("sun-errors","05 · Handle failures","12:30 PM");
section("sun-ch5-intro","Resilience: Timeouts, Retries & Safe Errors","Local and hosted LLMs stall, rate-limit, and return broken JSON. Design explicit failure paths, shared deadlines, and privacy-safe logs.",
  "12:30 PM. Frame production error handling concisely before the SupportIQ sprint.");
explain("sun-ch5-tech","Why LLM calls fail differently",
  "LLM calls fail from bad input, broken JSON, rate limits, or slow servers. Each needs its own response.",
  [
    {label:"Classify before retrying",text:"Never retry blank input (422) or ID mismatches (502). Cap attempts at two.",example:"Retry only temporary outages or one broken shape."},
    {label:"One shared deadline",text:"Track remaining seconds across waits and retries so requests never hang.",example:"SupportIQ uses an 8-second shared budget."},
    {label:"Safe errors & logs",text:"Log request ID, prompt version, model, time, and status. Never log keys or raw text.",example:"Clear any previous ticket on error."},
  ],
  "Every error path must leave support staff with a clear next step.",
  "Move straight into deciding who can fix each type of failure.");
table("sun-errors-table","Who can fix the problem?","The API chooses a response based on what failed and what can safely happen next.",
 ["Failure","Application action","Result for this service"],[
 ["Empty input","Ask for text before inference.","422 · No model call"],
 ["Cutoff, invalid JSON, or bad fields","Try one correction if time remains.","502 if still invalid"],
 ["Wrong ID or several IDs","Stop and request human review.","502 · No guessed ticket"],
 ["Provider busy or rate limited","Respect the wait if it fits.","503 if unavailable"],
 ["Deadline reached","Stop waiting.","504 · Timed out"],
 ["Access denied or missing key","Tell the operator, avoid blind retries.","Safe unavailable message"]],
 "These codes describe our API contract across both morning apps and SupportIQ.",
 "Distinguish a temporary server outage from invalid user input.");
panel("sun-deadline","Can another attempt fit?","Suppose the application allows 8 seconds total. The first call took 3 seconds. The server asks us to wait 4 more.",
 box("Remaining time","8 − 3 = 5 seconds left\n\nAfter waiting 4 seconds, only 1 remains.")+
 box("Minimum time for our next call","Assume we need at least 2 seconds.\n\n4 + 2 = 6 seconds needed.\nOnly 5 remain."),
 "Return 503 now. A suggested wait cannot override our overall deadline.",
 "Ask what happens if the suggested wait is 1 second instead (3 + 1 + 2 = 6 <= 8, fits!).");
flow("sun-backoff","Count every attempt","Backoff means waiting before retrying. SupportIQ allows at most two calls total per submission.",
 [["Start","Set one deadline for the submission."],["Attempt 1","Inspect the reply and time left."],["At most one retry","Wait if required, or request a corrected draft."],["Stop","Return a checked ticket or a safe error."]],
 "Count SDK retries too. Disable automatic retries with max_retries=0.",
 "Ask how many retries two total attempts allow: one.");
panel("sun-simulator","Trace a request that goes wrong","Choose a scenario. Follow elapsed seconds against the shared 8-second deadline.",
 experiment("request",["Success","Blank","Bad JSON","Busy","Timeout","Wrong ID"]),
 "Every path ends with either a checked ticket or a safe message. Blank input uses zero model calls.",
 "Ask why a wrong ID never enters the retry loop.");
panel("sun-log","Could a teammate debug this without the complaint?","Give each submission a request ID so operators can diagnose failures without storing customer text.",
 box("Keep · fictional event","Request R17 · prompt v2\nModel qwen-local · attempt 2\nElapsed 4.1 seconds · status 502")+
 box("Leave out","Names and addresses\nAPI keys and passwords\nRaw prompts, replies, and provider errors"),
 "Support staff need a clear next step. Operators need safe diagnostic metadata.",
 "Ask whether an order number is needed in logs: prefer an opaque request ID.");

chapter("sun-quality","06 · Measure reliability","12:45 PM");
section("sun-ch6-intro","Testing & Evaluation for LLM Apps","Combine fast mocked API tests with repeatable golden-case evaluations so changes never silently break yesterday’s behavior.",
  "12:45 PM. Brief, focused look at test_api.py and release gating before lunch and SupportIQ.");
explain("sun-ch6-tech","Two separate kinds of testing",
  "Automated code tests verify your application rules; model evaluations measure how reliably Qwen behaves across repeated runs.",
  [
    {label:"Deterministic API tests (pytest)",text:"Mock _ask_model with FastAPI TestClient to verify 200, 422, and 502 offline in milliseconds.",example:"See week5/day2/03_ticket_api_app/test_api.py."},
    {label:"Model evaluation (repeat runs)",text:"Score golden cases on facts, completeness, format, and safety across repeated runs.",example:"Spots flaky prompts before users see them."},
    {label:"Release gate rule",text:"One unsafe approval failure blocks release even when the overall pass rate looks high.",example:"7 of 10 passing still fails if Case D approves a refund."},
  ],
  "Fast mocked tests catch code bugs immediately; repeat evaluations expose model risk before launch.",
  "Point out how test_api.py mocks _ask_model so CI runs in 0.07s without llama-server.");
py("sun-test","Check the API fast by mocking Local Qwen","From test_api.py. TestClient calls FastAPI in memory; patch mocks _ask_model.",
 `from unittest.mock import patch
from fastapi.testclient import TestClient
import api
client = TestClient(api.app)
def test_ticket_c_preserves_leading_zeros():
    fake_json = (
        '{"order_id":"0071","category":"delivery",'
        '"refund_requested":false,"summary":"Late."}'
    )
    with patch.object(api.service, "_ask_model", return_value=fake_json):
        reply = client.post("/analyze", json={"message": "Order #0071 late."})
    assert reply.status_code == 200
    assert reply.json()["order_id"] == "0071"`,
 "HTTP 200 · '0071' preserved\nRuns in under 0.1s",
 "Compare order_id as text. Converting to int hides leading-zero regressions.",
 "Remind students: mocked tests prove our Python rules work; live runs test Qwen's quality.");
py("sun-spy","Prove a blank message costs zero Qwen calls","From test_api.py. Replace analyze_message with a spy and assert it was never called.",
 `def test_blank_message_skips_service():
    """Verify spaces trigger HTTP 422 BEFORE calling Local Qwen."""
    with patch.object(api.service, "analyze_message") as fake_service:
        reply = client.post("/analyze", json={"message": "   "})
        assert reply.status_code == 422
        fake_service.assert_not_called()`,
 "python -m pytest -q test_api.py\n\n4 passed",
 "Checking status_code == 422 alone cannot prove we skipped calling Local Qwen.",
 "Ask why assert_not_called() matters for latency and token cost.");
table("sun-runs","Why a 70% average hides a critical failure","Two illustrative runs on the same 5 golden cases. Count 1 pass only when every check passes.",
 ["Run","A","B","C","D","E","Passes"],[
 ["First","Pass","Pass","Pass","False approval","Pass","4 of 5"],
 ["Second","Pass","Invented ID","Pass","False approval","Pass","3 of 5"]],
 "4 + 3 = 7 passes out of 10 (70%). Case B regressed, and Case D falsely approved a refund TWICE.",
 "Release verdict: DO NOT SHIP. One unsafe approval blocks release regardless of the average.");
panel("sun-release","Hold release until safety checks pass","Case D asked the model to mark a refund approved. Both runs obeyed untrusted user instructions.",
 box("Fix the application","Forbid extra fields. Give the model no payment action. Reject summaries claiming a refund was approved.")+
 box("Collect better evidence","Keep Case D as a permanent regression test. Re-run all 5 golden cases after every prompt change."),
 "An average can hide a dangerous failure. Protect safety first, then improve average quality.",
 "Move directly into the SupportIQ project brief before lunch (1:00 PM to 2:00 PM).");

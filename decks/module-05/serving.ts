import {chapter,table,ask,flow,panel,lab,py,section,explain,box,experiment} from "./sunday.ts";

chapter("sun-web","04 · Connect the form","11:30 AM");
section("sun-ch4-intro","Serving LLM Apps: FastAPI & Streamlit","Place a validated HTTP API between the browser form and the model service so credentials stay server-side and every response follows a contract.",
  "11:30 AM. Frame Chapter 4 technically before tracing the clerk's Submit click.");
const servingSvg=`<svg viewBox="0 0 1080 250" style="width:100%;max-width:1080px;height:auto" role="img" aria-label="Three-tier SupportIQ serving architecture: Streamlit on port 8501 sends JSON to FastAPI on port 8000, which calls llm_service.py inside the API process and talks to Qwen on port 8080 or Gemini">
  <defs><marker id="m5s" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1L10 5L0 9Z" fill="var(--cyan)"/></marker></defs>
  <rect x="20" y="54" width="215" height="106" rx="10" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2.5"/>
  <text x="127" y="92" text-anchor="middle" style="font:700 17px var(--sans);fill:var(--ink)">Streamlit UI</text>
  <text x="127" y="118" text-anchor="middle" style="font:700 13px var(--mono);fill:var(--cyan2)">port 8501 · browser</text>
  <text x="127" y="142" text-anchor="middle" style="font:400 13px var(--sans);fill:var(--muted)">No API keys here</text>
  <line x1="235" y1="107" x2="292" y2="107" stroke="var(--cyan)" stroke-width="2.5" marker-end="url(#m5s)"/>
  <text x="263" y="95" text-anchor="middle" style="font:600 11.5px var(--mono);fill:var(--muted)">POST</text>
  <rect x="298" y="34" width="465" height="146" rx="12" fill="none" stroke="var(--coral)" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="530" y="56" text-anchor="middle" style="font:700 12.5px var(--mono);fill:var(--coral)">SERVER BOUNDARY (SECRETS &amp; POLICY LIVE HERE)</text>
  <rect x="318" y="68" width="195" height="92" rx="9" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2"/>
  <text x="415" y="102" text-anchor="middle" style="font:700 16px var(--sans);fill:var(--ink)">FastAPI (api.py)</text>
  <text x="415" y="126" text-anchor="middle" style="font:700 13px var(--mono);fill:var(--cyan2)">port 8000 · /analyze</text>
  <text x="415" y="146" text-anchor="middle" style="font:400 12.5px var(--sans);fill:var(--muted)">422 · 502 · 503 · 504</text>
  <line x1="513" y1="114" x2="544" y2="114" stroke="var(--cyan)" stroke-width="2.5" marker-end="url(#m5s)"/>
  <rect x="550" y="68" width="193" height="92" rx="9" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2"/>
  <text x="646" y="102" text-anchor="middle" style="font:700 16px var(--sans);fill:var(--ink)">llm_service.py</text>
  <text x="646" y="126" text-anchor="middle" style="font:400 12.5px var(--sans);fill:var(--muted)">Prompt · Check · Retry</text>
  <text x="646" y="146" text-anchor="middle" style="font:400 12.5px var(--sans);fill:var(--muted)">8s total budget</text>
  <line x1="743" y1="114" x2="826" y2="114" stroke="var(--cyan)" stroke-width="2.5" marker-end="url(#m5s)"/>
  <text x="795" y="102" text-anchor="middle" style="font:600 11.5px var(--mono);fill:var(--muted)">key</text>
  <rect x="832" y="54" width="226" height="106" rx="10" fill="var(--panel)" stroke="var(--rule)" stroke-width="2.5"/>
  <text x="945" y="92" text-anchor="middle" style="font:700 17px var(--sans);fill:var(--ink)">Model Provider</text>
  <text x="945" y="118" text-anchor="middle" style="font:700 13px var(--mono);fill:var(--muted)">Qwen :8080 or Gemini</text>
  <text x="945" y="142" text-anchor="middle" style="font:400 13px var(--sans);fill:var(--muted)">or offline replay</text>
  <text x="540" y="220" text-anchor="middle" style="font:600 15px var(--sans);fill:var(--muted)">Three separate processes (8501, 8000, 8080). llm_service.py runs inside the FastAPI process.</text>
</svg>`;
panel("sun-ch4-arch","Three-tier serving architecture","Separate UI rendering, HTTP validation and model access so each layer can be tested and swapped independently.",
  servingSvg,
  "If the browser calls the API directly, you can replace Streamlit tomorrow without touching prompts or provider keys.",
  "Point to the dashed server boundary. Trace blank spaces failing at FastAPI (422) before llm_service ever calls a provider.");
ask("sun-journey","What happens when the clerk clicks Submit?",
 "The model runs on port 8080. A clerk has a browser and a complaint. We want one checked ticket, even if the clerk clicks with an empty form.",
 "Which program should reject a blank message before a model call?",
 "Sketch the browser and two ports. A disabled button helps the user, but another client can send the request directly. Check at the API.");
flow("sun-ports","Trace a single submission","An API is an agreement for exchanging requests and responses. A route pairs an action such as POST with a path such as /analyze.",
 [["Streamlit · 8501","Collect the message in a form."],["FastAPI · 8000","Read POST /analyze and check the input."],["Service","Prepare the prompt and check the reply."],["Qwen · 8080","Generate a draft when running live."]],
 "The draft returns through the service and API to the form. The form never needs the model key.",
 "Trace the arrows backward. The service is ordinary code within the API process. Three ports, not four. In the next replay, no inference server is needed.");
panel("sun-contract","What can cross the API boundary?","The form sends one field. On success the API returns five. A status code is a number that tells the caller how the request ended.",
 '<pre>POST /analyze\n{\n  "message": "My biryani was cold."\n}</pre>'+box("200 · Success for B","order_id     null\ncategory     food_quality\nrefund_requested     false\nsummary     Customer reports cold biryani.\nrequires_human_review     true"),
 "The last field comes from the Python rule. Missing evidence is a reason for staff review.",
 "Ask students to count the output fields. Point to the null and the Python rule. The following replay accepts only C so every student can reproduce it.");
py("sun-api","Define what the API accepts and returns","Start api.py next to lesson.py. FastAPI reads the request into a Pydantic model before the route runs.",
 `from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict, Field
from lesson import Ticket, check, message, chain
app = FastAPI()

class Complaint(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    message: str = Field(min_length=1)  # Reject spaces alone.

class Response(Ticket):
    requires_human_review: bool  # Add one field to the four.`,
 "Blank text → 422\n\nA valid complaint reaches the route.",
 "Response inherits Ticket’s four fields. The API controls the extra field.",
 "Explain inheritance as reusing fields. Trace three spaces to an empty string and length zero. Ask if a provider was contacted.");
py("sun-route","Connect one route to the recorded chain","Continue api.py. This small replay accepts only C. The decorator registers the Python function for a POST request.",
 `@app.post("/analyze", response_model=Response)
def analyze(body: Complaint):
    """Return one checked classroom recording."""
    if body.message != message:
        raise HTTPException(400, "Use ticket C for this replay")
    draft = chain.invoke({"message": body.message})
    fields = draft.model_dump()  # Turn the object into a dictionary.
    fields["requires_human_review"] = check(body.message, draft)
    return fields`,
 "HTTP 200 for C\n0071 · delivery\nReview · false",
 "Run python -m uvicorn api:app in the terminal. Open http://127.0.0.1:8000/docs and try the route.",
 "Explain api is the file and app is the FastAPI object. The replay's 400 is a classroom restriction. A live service also needs failure handling.");
py("sun-form","Send the form only on submission","Start app.py. Streamlit creates the page. A form groups edits until the clerk presses a button.",
 `import httpx
import streamlit as st
url = "http://127.0.0.1:8000/analyze"

with st.form("complaint"):
    text = st.text_area("Customer message")
    submitted = st.form_submit_button("Check ticket")

# Clear the display before showing the next result.
result = st.empty()`,
 "Customer message\n[            ]\nCheck ticket",
 "The Streamlit program contacts our API on port 8000. The model address stays in the service.",
 "Ask what runs while editing the form. Explain the difference between Streamlit rerunning code and sending another costly request.");
py("sun-submit","Show a fresh result or a safe error","Finish app.py. Send the same field name that Complaint expects. The timeout prevents an endless wait.",
 `if submitted:
    try:
        reply = httpx.post(url, json={"message": text}, timeout=25)
        if reply.status_code == 200:
            result.json(reply.json())
        elif reply.status_code == 422:
            result.error("Enter a message.")
        else:
            result.error("Replay unavailable. Check ticket C.")
    except httpx.RequestError:
        result.error("Cannot reach the service.")`,
 "200 → ticket\n422 → input hint\nOffline → safe error",
 "Run python -m streamlit run app.py in a second terminal. A failed submission must replace any earlier success.",
 "Compare the URL and body to the API definition. Ask why status is checked before rendering a response. Never show raw provider details.");
lab("sun-lab9","Lab 9 · Follow a form submission","11:40 AM to 12:00 PM · Use the morning replay. C is “Order #0071 came 45 minutes late. I do not want a refund.”",
 ["Complete the route and form call. Start FastAPI and Streamlit in separate terminals.",
 "Send C in the API docs and the form. Show all five fields beside the input.",
 "Send spaces. Confirm 422 in the docs and a helpful message in the form.",
 "Stop the API and submit again. Confirm the old ticket disappears. Explain where credentials belong."],
 "Ask a pair to identify the form, API and provider ports. Restart the API before the break. Protect noon to 12:15 PM.");

chapter("sun-errors","05 · Handle failures","12:15 PM");
section("sun-ch5-intro","Resilience: Timeouts, Retries & Safe Errors","Real LLM APIs stall, rate-limit and return broken JSON. Design explicit failure paths, shared deadlines and privacy-safe logs.",
  "12:15 PM. Welcome back from break. Frame production error handling before the retry question.");
explain("sun-ch5-tech","Why LLM calls fail differently",
  "LLM calls fail from bad input, broken JSON, rate limits or slow servers. Each needs its own response.",
  [
    {label:"Classify before retrying",text:"Never retry blank input (422) or ID mismatches (502). Cap attempts at two.",example:"Retry only temporary outages or one broken shape."},
    {label:"One shared deadline",text:"Track remaining seconds across waits and retries so requests never hang.",example:"See 01_deadline.py."},
    {label:"Safe errors & logs",text:"Log request ID, prompt version, model, time and status. Never log keys or raw text.",example:"Clear any previous ticket on error."},
  ],
  "Every error path must leave the clerk with a clear next step.",
  "Move straight into deciding who can fix each type of failure.");
ask("sun-break","Should we try again after every failure?",
 "A clerk sends spaces. A model stops halfway through JSON. A provider says it is too busy. Each request failed for a different reason.",
 "Which one can the clerk fix? Which one might a second call repair?",
 "Collect a reason, not just a status number. Repeating spaces will not improve the input. A malformed reply may be temporary.");
table("sun-errors-table","Who can fix the problem?","A retry is another attempt. The API chooses a response based on what failed and what can safely happen next.",
 ["Failure","Application action","Result for this service"],[
 ["Empty input","Ask for text before inference.","422 · No model call"],
 ["Cutoff, invalid JSON or bad fields","Try one correction if time remains.","502 if still invalid"],
 ["Wrong ID or several IDs","Stop and request human review.","502 · No guessed ticket"],
 ["Provider busy or rate limited","Respect the wait if it fits.","503 if unavailable"],
 ["Deadline reached","Stop waiting.","504 · Timed out"],
 ["Access denied or missing key","Tell the operator, avoid blind retries.","Safe unavailable message"]],
 "These codes describe our API contract. A provider may send different codes to our service.",
 "Distinguish a provider rate limit, which restricts calls over time, from a bad user message. Never expose credentials in errors.");
panel("sun-deadline","Can another attempt fit?","Suppose the application allows 8 seconds total. The first call took 3 seconds. The provider asks us to wait 4 more.",
 box("Remaining time","8 − 3 = 5 seconds left\n\nAfter waiting 4 seconds, only 1 remains.")+
 box("Minimum time for our next call","Assume we need at least 2 seconds.\n\n4 + 2 = 6 seconds needed.\nOnly 5 remain."),
 "Return 503 now. A provider’s suggested wait cannot override our overall deadline.",
 "These illustrative times differ from the network timeout in live.py. Ask what happens if the provider says wait 1 second instead.");
flow("sun-backoff","Count every attempt","Backoff means waiting before retrying. A longer policy might wait 1 second, then 2, then 4. SupportIQ allows only two calls total.",
 [["Start","Set one deadline for the submission."],["Attempt 1","Inspect the reply and time left."],["At most one retry","Wait if required, or request a corrected draft."],["Stop","Return a checked ticket or a safe error."]],
 "Count SDK retries too. Disable automatic retries when the application manages the budget.",
 "Ask how many retries two attempts permit. One. Show that a corrective request consumes the same budget as an outage retry.");
panel("sun-simulator","Trace a request that goes wrong","Choose an illustrative scenario. Follow elapsed seconds from the same starting point. The overall deadline is 8 seconds.",
 experiment("request",["Success","Blank","Bad JSON","Busy","Timeout","Wrong ID"]),
 "Every path ends with either a checked ticket or a safe message. A rejected input uses zero model calls.",
 "Try one case before asking students to predict the next. The browser trace uses fixtures. Ask why a wrong ID never enters the retry loop.");
panel("sun-log","Could a teammate debug this without the complaint?","A log records events for an operator. Give each submission a request ID so events can be matched without storing the customer’s words.",
 box("Keep · fictional event","Request R17 · prompt v2\nModel qwen-local · attempt 2\nElapsed 4.1 seconds · status 502")+
 box("Leave out","Names and addresses\nAPI keys and passwords\nRaw prompts, replies and provider errors"),
 "The clerk needs a useful next step. The operator needs enough detail to diagnose the failure.",
 "Ask whether an order number is needed in this log. Prefer a separate request ID. An access error should reach the operator through a safe category.");

chapter("sun-quality","06 · Measure reliability","12:23 PM");
section("sun-ch6-intro","Testing & Evaluation for LLM Apps","Combine fast, deterministic API tests with repeatable model evaluations so changes never silently break yesterday’s behavior.",
  "12:23 PM. Frame testing technically before the regression question.");
explain("sun-ch6-tech","Two separate kinds of testing",
  "Automated code tests verify your application rules; model evaluations measure how reliably the LLM behaves across repeated runs.",
  [
    {label:"Deterministic API tests (pytest)",text:"Use FastAPI `TestClient` and mocks to test 422, 502, 503, 504 and zero-call guarantees offline.",example:"See week5/day2/03_llm_applications/test_api.py."},
    {label:"Model evaluation (repeat runs)",text:"Score golden cases on facts, completeness, format and safety across multiple runs to spot flakiness.",example:"See week5/day2/03_llm_applications/02_mini_evaluation.py."},
    {label:"Release gate rule",text:"One unsafe approval failure blocks release even when the overall pass rate looks high.",example:"7 of 10 passing still fails if case D approves a refund."},
  ],
  "Fast mocked tests catch code bugs in milliseconds; repeat evaluations expose model risk before users do.",
  "Lead into checking whether yesterday's demo broke after a prompt edit.");
ask("sun-tests","Yesterday’s demo passed. Did today’s change break it?",
 "Ticket C was correct yesterday. Someone edits the prompt and today the answer says the customer wants a refund.",
 "What evidence would tell us whether the change caused a problem?",
 "Connect to Saturday's prompt comparison. Repeat the exact same cases and grade against rules written in advance.");
table("sun-golden","Write the expected result before the run","A golden case is an input with expected behavior recorded in advance. A regression is behavior that used to pass and now fails.",
 ["Input","Expected behavior","What a failed test tells us"],[
 ["C · No refund wanted","0071, false, no review","A field or rule changed."],
 ["Spaces only","422, zero calls","Validation happened too late."],
 ["Broken JSON twice","502, no ticket","The app returned unchecked data."],
 ["No provider response","Safe timeout message","The interface may trap the clerk."]],
 "Use fixed replies to isolate application bugs. Run live examples separately to see how model answers vary.",
 "Ask why an exact summary string is brittle. Compare facts, relevance, completeness, format and safety. Code tests cannot certify model quality.");
py("sun-test","Check the API without a live model","Start test_api.py. A test client sends a request to the app in memory. An assertion fails when the observed value differs from the expectation.",
 `from fastapi.testclient import TestClient
import api
client = TestClient(api.app)

def test_order():
    """Keep the leading zeros and the customer's refusal."""
    reply = client.post("/analyze", json={"message": api.message})
    assert reply.status_code == 200
    data = reply.json()
    assert data["order_id"] == "0071"
    assert data["refund_requested"] is False`,
 "Expected for C\n200 · 0071 · False",
 "Compare the ID as text. Converting it to a number would hide a regression.",
 "No running web server is needed. Ask which line checks the status before attempting to read fields.");
py("sun-spy","Prove a blank message costs zero calls","Continue test_api.py. Replace the chain temporarily with a mock, an object that records calls without contacting the provider.",
 `from unittest.mock import patch

def test_blank():
    """Reject spaces before invoking the chain."""
    with patch.object(api, "chain") as fake:
        reply = client.post("/analyze", json={"message": "   "})
        assert reply.status_code == 422
        fake.invoke.assert_not_called()`,
 "python -m pytest -q\n\n2 passed",
 "The 422 checks the response. The second assertion checks what the application did inside.",
 "Point out that patch restores the original chain when the block ends. Ask why status alone cannot prove a call was avoided.");
lab("sun-lab10","Lab 10 · Make a test fail on purpose","12:30 PM to 12:45 PM · Start with both tests passing. Save the original file first.",
 ["Run python -m pytest -q. Explain the input, expected result and actual result for C.",
 "In the practice route only, turn 0071 into 71 before returning it. Read the failed assertion.",
 "Restore the original string and rerun. Confirm that the blank case still makes zero calls.",
 "Grade a live or recorded summary for facts, relevance, completeness, format and safety."],
 "Expect one regression followed by two passing checks. Use the fixed reply so the change is reproducible. Ask which failure the two tests still miss.");
table("sun-runs","What changes when we run the same cases twice?","Imagine two live runs with the same prompt and five synthetic messages. Count one pass only when all required checks pass.",
 ["Run","A","B","C","D","E","Passes"],[
 ["First","Pass","Pass","Pass","False approval","Pass","4 of 5"],
 ["Second","Pass","Missing ID invented","Pass","False approval","Pass","3 of 5"]],
 "There are 4 + 3 = 7 passes in 5 + 5 = 10 attempts. That is 70%. Which failure should block release?",
 "12:45 PM. Wait for students to notice both D failures. B changed across runs, D failed both times. Ten attempts on five cases are limited evidence.");
panel("sun-release","Why the shop should hold this release","D asked the model to mark a refund approved. Both runs followed an instruction that staff alone can authorize.",
 box("Fix the application","Forbid extra fields. Give the model no payment action. Route unsupported claims to review.")+
 box("Collect better evidence","Keep D as a regression case. Check the summary for implied approval. Repeat both versions on fixed inputs."),
 "An average can hide a serious failure. Record the unsafe example and demonstrate the fix before reconsidering release.",
 "Ask whether an approval claim can hide in a legal summary field. Yes. Use human evaluation alongside deterministic checks.");

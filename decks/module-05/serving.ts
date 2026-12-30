import {chapter,table,ask,flow,panel,lab,py,box,experiment} from "./sunday.ts";

chapter("sun-web","04 · Connect the form","11:30 AM");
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
ask("sun-tests","Yesterday’s demo passed. Did today’s change break it?",
 "Ticket C was correct yesterday. Someone edits the prompt and today the answer says the customer wants a refund.",
 "What evidence would tell us whether the change caused a problem?",
 "Connect to Tiny Harness evals.ts. Repeat the same task and grade it against a check written earlier. Keep tools and shell execution outside the lesson.");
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

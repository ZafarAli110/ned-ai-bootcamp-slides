import {chapter,table,ask,flow,panel,lab,py,section,explain,box,experiment} from "./sunday.ts";

chapter("sun-chain","02 · Build a chain","9:30 AM");
section("sun-ch2-intro","LangChain Runnables & Pipelines","Compose prompt templates, model wrappers and output parsers into one reusable step sequence you can inspect and test.",
  "9:30 AM. Frame LangChain technically before the duplicated-code prompt. Reconnect to Saturday's Ticket class.");
explain("sun-ch2-tech","What a LangChain pipeline actually does",
  "A chain links reusable steps (runnables) with `|` so each output feeds the next step.",
  [
    {label:"Three building blocks",text:"`ChatPromptTemplate` fills slots, `ChatOpenAI` calls the model, and `PydanticOutputParser` checks fields.",example:"chain = prompt | chat_model | parser"},
    {label:"Same checks as Python",text:"A framework organizes calls; keep source verification in plain Python.",example:"Run check(source, draft) outside the pipe."},
    {label:"Offline-first testing",text:"Wrap a replay function with `RunnableLambda` to test without a key.",example:"See 05_mini_chain.py."},
  ],
  "Use LangChain to swap models cleanly, never to hide your validation rules.",
  "Contrast ordinary Python functions with LangChain's pipe syntax on the exact same ticket C fixture.");
ask("sun-repeat","What happens when two screens need the same ticket?",
 "One developer copies yesterday’s script into a form. Another copies it into a reporting tool. Only one copy gets the fix for #0071.",
 "Where could we put the rule so both screens use the same check?",
 "Have students sketch two callers and one function. A function accepts an input and gives a result back to the caller.");
flow("sun-service","A service the two screens can share","A service is code that performs a task for a caller. Our task is to turn one message into a checked ticket.",
 [["Input","A customer’s words arrive as a string."],["Prepare","Put the words beside the shop rules."],["Generate","Ask for a draft with four fields."],["Check","Read the fields and compare them with the source."]],
 "Both screens can call the same function. If a check fails, neither should display the draft as a verified record.",
 "Draw a boundary around these steps. Put model settings outside it. Ask where one would fix a missing zero.");
panel("sun-sample","Keep the reply fixed while we compare code","A fixture is a saved example used to repeat a test. Here it stands in for a model reply.",
 box("Ticket C · source","Order #0071 came 45 minutes late. I do not want a refund.")+
 '<pre>{\n  "order_id": "0071",\n  "category": "delivery",\n  "refund_requested": false,\n  "summary": "45 minutes late. No refund wanted."\n}</pre>',
 "With identical text on both paths, differences come from our code. We will try live generation separately.",
 "Ask why two fresh model calls could obscure a parser bug. Point out that the review flag is absent on purpose.");
py("sun-model","Declare the shape once","Start lesson.py. A schema states the fields and values we accept. Saturday’s Ticket class checks the four model fields.",
 `from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, StrictBool

class Ticket(BaseModel):
    # Reject new fields and trim spaces before checking length.
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    order_id: str | None = Field(pattern=r"^[0-9]+$")
    category: Literal["delivery", "food_quality", "other"]
    refund_requested: StrictBool
    summary: str = Field(min_length=1)`,
 "A digit string or None.\nOne allowed category.\nA real boolean.\nA nonempty summary.",
 "A missing number is represented by null in JSON. The field must still be present.",
 "Ask why a quoted false fails and why 71 still passes. Review the anchors and digit pattern.");
py("sun-recorded","Read a saved model reply","Continue lesson.py. A Python string can hold JSON text. Pydantic reads it and checks each field.",
 `message = "Order #0071 came 45 minutes late. I do not want a refund."
raw = ('{"order_id":"0071","category":"delivery",'
       '"refund_requested":false,'
       '"summary":"45 minutes late. No refund wanted."}')

# The input is text. The result has named Python fields.
ticket = Ticket.model_validate_json(raw)
print(type(raw).__name__, type(ticket).__name__)
print(ticket.order_id, ticket.refund_requested)`,
 "str Ticket\n0071 False",
 "The Python object gives us a field named order_id. We can now compare its characters with the message.",
 "Read the two types aloud. Explain that adjacent strings are joined. Ask which line checks the source. None does yet.");
py("sun-policy","Compare the source and apply shop policy","Continue lesson.py. For this exercise every order number starts with #. Send multiple matches to staff.",
 `import re
def check(source, draft):
    """Reject mismatches and decide whether staff must review."""
    ids = re.findall(r"#([0-9]+)", source)
    claimed = [] if draft.order_id is None else [draft.order_id]
    if ids != claimed:
        raise ValueError("Check the order number")
    return draft.refund_requested or draft.order_id is None

print(check(message, ticket))`,
 "False\n\nC has one matching ID and no refund request.",
 "A mismatch stops the function. A missing number on both sides produces a valid draft that needs review.",
 "Track [] versus [] for B. Ask why an exception and a True review flag lead to different displays. Real identifiers require a format agreed with the shop.");
py("sun-direct","Connect ordinary Python functions","Continue lesson.py. First build the messages, then use a saved response so everyone reads the same text.",
 `rule = "Draft a ticket using only the customer message."
def replay(messages):
    """Return the recorded reply only for ticket C."""
    if messages[-1]["content"] != message:
        raise ValueError("No recording for this message")
    return raw

request = [{"role": "system", "content": rule},
           {"role": "user", "content": message}]
draft = Ticket.model_validate_json(replay(request))
print(draft.category, check(message, draft))`,
 "delivery False",
 "The last list entry holds the user’s words. A new message needs its own recording or a real model call.",
 "Trace the nested calls from inside out. Ask students to replace the single expression with two lines.");
table("sun-runnable","What does LangChain add?","LangChain connects reusable steps. A runnable is a step we can call with invoke to turn an input into an output.",
 ["Job","Ordinary Python","LangChain"],[
 ["Prepare the request","Build the list of messages.","Fill a chat prompt template."],
 ["Get the reply","Call a client or replay function.","Use a chat wrapper or a replay step."],
 ["Read and check fields","Ticket.model_validate_json(raw)","Use a Pydantic output parser."],
 ["Enforce shop policy","Call check(message, draft).","Call the same Python function."]],
 "A wrapper gives us a common way to call different models. A parser reads an answer and returns usable values.",
 "Ask what did not move into LangChain. A framework cannot infer how this shop handles a refund request.");
py("sun-template","Inspect the prompt before calling a model","Continue lesson.py. A template is fixed text with a named space to fill. Try a customer message with literal braces.",
 `from langchain_core.prompts import ChatPromptTemplate
prompt = ChatPromptTemplate.from_messages([
    ("system", rule),
    ("human", "{message}"),
])
# The slot name is message. Its value stays customer text.
prepared = prompt.invoke({"message": "My {order} is cold."})
print(prepared.messages[1].content)`,
 "My {order} is cold.",
 "A brace inside the supplied value stays text. Passing an empty dictionary leaves the required message slot unfilled.",
 "Ask students to predict the result of prompt.invoke({}). A missing slot raises KeyError before a model call. The human role maps to user.");
py("sun-fake","Wrap the same saved reply as a message","Continue lesson.py. A chat model normally returns a message object. This replay copies that shape.",
 `from langchain_core.messages import AIMessage
from langchain_core.runnables import RunnableLambda

def replay_chat(prepared):
    """Adapt the prepared prompt to our one saved example."""
    text = prepared.messages[-1].content
    return AIMessage(content=replay([{"content": text}]))

chat_model = RunnableLambda(replay_chat)
answer = chat_model.invoke(prompt.invoke({"message": message}))
print(type(answer).__name__, answer.content[:12])`,
 'AIMessage {"order_id":',
 "RunnableLambda makes our function callable through invoke. The content field holds the JSON text.",
 "Explain [:12] as a short preview. Ask who supplied the reply. No network call occurred.");
py("sun-pipe","Follow a value through the pipe","Continue lesson.py. Read the vertical bars from left to right. Each one hands the result to the next step.",
 `from langchain_core.output_parsers import PydanticOutputParser
parser = PydanticOutputParser(pydantic_object=Ticket)

# Fill the prompt, obtain a reply, then check its fields.
chain = prompt | chat_model | parser
result = chain.invoke({"message": message})
print(result == draft)
print(result.order_id, check(message, result))`,
 "True\n0071 False",
 "The two paths agree on C. This fixed sequence follows our code. Module 7 covers models choosing actions.",
 "Ask which object receives the AIMessage. Compare the ordinary replay and wrapper on exactly the same fixture.");
panel("sun-trace","What reaches each step?","Select a point in the recorded ticket C example. Predict the type before you reveal it.",
 experiment("chain",["Input","Prompt","Chat reply","Parser","Shop rule"]),
 "After parsing we have a Ticket. We still need the original message to check the order number.",
 "Ask why the original string must remain available outside the chain. Keep pointing out the difference between an AIMessage and its content.");
panel("sun-paths","Two ways to get a Ticket","Choose the path that matches the reply type. Both paths still need the evidence check.",
 box("A · Text returned","Chat message → JSON text\n→ Pydantic output parser\n→ Ticket\n→ check the source")+
 box("B · Structured output supported","chat.with_structured_output(Ticket)\n→ invoke with the messages\n→ Ticket\n→ check the source"),
 "A Ticket already has fields. Feeding it back into a text parser asks the parser to read the wrong kind of input.",
 "Ask students to locate Saturday’s two paths. Show the live structured path after the break. Do not assume every endpoint supports it.");
ask("sun-missing","What if the reply omits category?",
 "The response has a number, refund request and summary. The JSON closes correctly. The category field is absent.",
 "Will the template, the model wrapper, the parser or the shop rule stop this run?",
 "Take a vote. Ask what the plain Python path does. Reveal only after the class names the first failing step.");
py("sun-fail","A readable record can fail validation","Continue lesson.py. Remove exactly one field from the same reply, then pass it directly to the parser.",
 `import json
from langchain_core.exceptions import OutputParserException

broken = json.loads(raw)
del broken["category"]
try:
    # Convert the changed dictionary back to JSON text.
    parser.invoke(json.dumps(broken))
except OutputParserException:
    print("Needs a complete ticket")`,
 "Needs a complete ticket",
 "The parser requires category. The direct Pydantic call also rejects this record, with a ValidationError.",
 "Ask what happens if somebody removes the parser instead. The chain would return an unchecked message. Removing a check never fixes the missing field.");
lab("sun-lab7","Lab 7 · Repair a chain","10:10 AM to 10:30 AM · Use lesson.py and ticket C. Run both paths on the same saved text.",
 ["Predict each output type. Build a chain that ends after chat_model and inspect the result.",
 "Restore the parser. Try a missing category in both paths and record the first failure.",
 "Restore the field. Write a fresh invocation from a blank line and compare the ID and review flag.",
 "Try a missing template slot. Which failure happens before the replay runs?"],
 "Collect a two-column trace. Expect a missing slot at preparation, a missing category at parsing and an invented ID at the source check. Break until 10:45 AM.");

chapter("sun-provider","03 · Change models","10:45 AM");
section("sun-ch3-intro","Model Providers & Vendor-Neutral Config","Swap between local Qwen, Gemini and Microsoft Foundry using environment variables while keeping prompts, schemas and safety checks frozen.",
  "10:45 AM. Welcome back from break. Frame provider abstraction technically before the hosted-model prompt.");
explain("sun-ch3-tech","Decoupling business logic from model vendors",
  "Your ticket schema, prompt rules and Python policy should not care whether a laptop or a cloud datacenter generated the reply.",
  [
    {label:"Configuration drives the destination",text:"Switch `MODEL_URL`, `MODEL_NAME` and `MODEL_KEY` to point the exact same client at a new endpoint.",example:"Local Qwen, Gemini and Foundry share the chat format."},
    {label:"No hidden SDK retries",text:"Set `max_retries=0` and an explicit `timeout` so your app controls every retry and deadline.",example:"See week5/day2/02_model_providers/live.py."},
    {label:"Record real measurements",text:"Track latency, token counts, cost and capability gaps (such as missing JSON-schema support).",example:"Never compare a replay time against a live call."},
  ],
  "A different model can improve speed or quality, but it must never change who approves refunds.",
  "Connect directly to Lab 8 and the local vs hosted trade-off table.");
ask("sun-swap","The shop wants to try a hosted model",
 "A clerk still submits a complaint and expects a checked ticket. The team can run Qwen locally or send the message to another provider.",
 "Which lines should change? Which rules must stay exactly the same?",
 "Ask pairs to list settings and business rules separately. A different provider must not change who can approve refunds.");
flow("sun-process","What has to be running locally?","The model file stores learned numbers. llama-server (from llama.cpp) loads them and listens on port 8080.",
 [["File","Qwen3.5-4B-Q4_K_M.gguf on disk."],["Server","llama-server loads weights into memory."],["Client","Python sends a message to port 8080."],["Reply","Check the result before showing it."]],
 "A first request can include startup work. See week5/LIVE.md for llama.cpp install and Hugging Face download links.",
 "Point to llama.cpp loading weights into memory and listening on port 8080. Distinguish a refused connection from a server still starting up.");
table("sun-config","Keep connection details in configuration","Configuration is a set of values supplied when the app runs. The same code can read different values on different machines.",
 ["Environment variable","Local example","Gemini via Google AI Studio"],[
 ["MODEL_URL","http://127.0.0.1:8080/v1","Google’s compatibility address"],
 ["MODEL_NAME","qwen-local","gemini-3.1-flash-lite"],
 ["MODEL_KEY","local-only on the keyless server","Read GEMINI_API_KEY privately"]],
 "Keep private credentials on the server. Commit a blank example file and keep the real environment file out of Git.",
 "Review Day 1 terminal setup. Never pass a real key to a local demo URL. Only use an approved endpoint and synthetic data.");
flow("sun-foundry","Microsoft Foundry on paper","In Microsoft Foundry a deployment makes a model available under a configured name. An endpoint is the address for requests.",
 [["Catalog","Find a text model."],["Deployment","Read the assigned name."],["Access","Check the address and sign-in method."],["Request","Trace case A to the endpoint."]],
 "Check whether the provider supports a schema, temperature and token counts. Missing capabilities belong in the comparison.",
 "Keep this conceptual. Ask where a Gemini key belongs. Only the Google request should carry it.");
panel("sun-gemini","Repeat Saturday’s setup for case A","In Google AI Studio choose a free tier project, check its limits and create a private API key. Use fictional data.",
 box("Bootcamp repository","Save GEMINI_API_KEY in week5/.env.\n\nRun day2/02_model_providers/live.py from week5. Use --gemini for Google or --live for Qwen.")+
 box("Six downloaded files","Run python live.py --gemini in a terminal. Paste the key at the hidden prompt.\n\nUse python live.py --live for Qwen."),
 "In the repository, omit both flags for replay. In the download, lesson.py provides the replay.",
 "Adults with access can reuse Saturday’s key. No need to enable billing. Never share keys. Distinguish the download from the course scripts. The server and interface still use recordings.");
py("sun-select","Choose a destination before sending","Start the downloaded live.py. Python reads the flag you typed after the file name.",
 `import os
import sys
from getpass import getpass

if sys.argv[1:] == ["--gemini"]:
    url = "https://generativelanguage.googleapis.com/v1beta/openai/"
    model = "gemini-3.1-flash-lite"
    key = getpass("Private Gemini key: ")
elif sys.argv[1:] == ["--live"]:
    url = os.environ["MODEL_URL"]
    model = os.environ["MODEL_NAME"]
    key = os.environ["MODEL_KEY"]
else:
    raise SystemExit("Use --gemini or --live. Replay with lesson.py.")`,
 "No network call.\n\nCheck the destination before sending.",
 "Use a private terminal that hides your input. Stop if it warns that the key will be visible.",
 "Read the branch aloud. The hosted key never enters the local branch. For Qwen use Saturday’s terminal settings. Stop projection before entering secrets.");
py("sun-live","Build a real chat client","Continue live.py next to lesson.py. Use the values from the selected branch. A timeout limits the wait for a network operation.",
 `from langchain_openai import ChatOpenAI
from lesson import Ticket, check

# Keep automatic retries off so our app counts every attempt.
chat = ChatOpenAI(
    base_url=url, model=model, api_key=key,
    temperature=0, max_retries=0, timeout=20,
)`,
 "No request yet.\n\nlesson.py guards demo_1() with __main__.",
 "Different sign-in methods may require a different client. Keep the check function unchanged.",
 "Show that importing Ticket and check from lesson.py stays quiet because demo_1() is inside if __name__ == '__main__':. A network timeout alone is not an overall deadline.");
py("sun-instructions","Keep the same evidence and rules","Continue live.py. Use this fictional complaint and prompt for every provider.",
 `source = ("Order #4821 came 45 minutes late. "
          "My biryani was cold. I want my money back.")
rules = (
    "Draft a ticket. Delays take priority as delivery. "
    "Cold food alone is food_quality. Otherwise use other. "
    "Keep ID digits without # or use null if absent. "
    "Only affirmative refund requests count. Never approve. "
    "Summarize the customer's facts."
)
request = [("system", rules), ("human", source)]`,
 "Case A\n\nPredict the category, ID and review flag before sending.",
 "The same complaint has both a delay and cold food. Our shop’s priority rule settles the tie.",
 "Ask why removing the priority rule would change the experiment. Underline the supplied evidence.");
py("sun-timing","Time the complete request","Continue live.py on a server that supports JSON schema output. Latency means the elapsed time from asking to receiving a reply.",
 `import time
extract = chat.with_structured_output(Ticket, method="json_schema")
start = time.perf_counter()
draft = extract.invoke(request)
seconds = time.perf_counter() - start

# A checked shape still needs evidence.
print(draft.order_id, draft.category)
print(check(source, draft))
print(round(seconds, 2), "seconds")`,
 "Expected\n4821 delivery\nTrue\n\nMeasure seconds locally.",
 "Read the summary too. A correct number alone cannot establish whether all facts survived.",
 "Show one warm request and record the first call separately. A new provider may need the text parser path. Never report a replay as live speed.");
table("sun-diagnose","Did we get a trustworthy ticket?","Use the same complaint A on both providers. These are practice outcomes. Pick the next step for each one.",
 ["Observation","Where to look","What to do"],[
 ["HTTP 403","Project access","Check permissions privately."],
 ["HTTP 429","Project quota","Pause. Use the recorded reply."],
 ["Complete JSON with 4827","Evidence check","Reject it. A says 4821."],
 ["Correct ID but no cold food","Summary check","Mark the missing fact."]],
 "Even if both providers pass, plant one wrong digit in a copy. Verify that Python rejects it.",
 "Demonstrate the planted error in the bootcamp replay with --fault. Do not attribute it to a model. If schema support fails, inspect the recorded parser path. Grade failed calls separately.");
table("sun-choice","Which result is better for this shop?","Illustrative comparison for A. Both runs use the same rule and input. Suppose the hosted service charges $2 per million input tokens and $6 per million output tokens.",
 ["Observation","Local Qwen example","Hosted example"],[
 ["Summary","Retains delay and cold food","Drops the cold food"],
 ["Elapsed time","3.2 seconds","1.4 seconds"],
 ["Cost","Laptop time and electricity","100 input and 50 output tokens"],
 ["Data destination","This laptop","Approved remote service"]],
 "Hosted estimate = (100 × $2 + 50 × $6) ÷ 1,000,000 = $0.0005. One faster reply cannot establish better quality.",
 "Ask what matters if the clerk must see every issue. Prices and observations are fictional. Mention that model and hardware changed together.");
lab("sun-lab8","Lab 8 · Change only the connection where possible","11:10 AM to 11:25 AM · Keep A, the prompt version and checks fixed. Use only approved synthetic inputs.",
 ["Run the local client. Record the first call separately from a repeat.",
 "Try Gemini on the free tier. Record the model, limits and supported settings.",
 "Compare fields, summary, seconds, token use, cost and where the text traveled.",
 "Mark unavailable measurements. A saved response tests code only."],
 "Use the final five minutes for the choice slide. If a hosted run is unavailable, review the fictional comparison without reporting it as measured.");
ask("sun-decision","Which setup would you recommend?",
 "A small support desk needs accurate complaints, predictable waiting times and a permitted destination for customer text.",
 "Write four sentences covering quality, latency, cost and privacy. Which decision stays with staff?",
 "11:25 AM to 11:30 AM. Require evidence and one limitation. Refund approval remains a staff decision. Ask how a browser can call the same service.");

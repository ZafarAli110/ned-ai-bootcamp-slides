import {chapter,table,ask,flow,panel,lab,py,box,experiment} from "./sunday.ts";

chapter("sun-chain","02 · Build a chain","9:30 AM");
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
ask("sun-swap","The shop wants to try a hosted model",
 "A clerk still submits a complaint and expects a checked ticket. The team can run Qwen locally or send the message to another provider.",
 "Which lines should change? Which rules must stay exactly the same?",
 "Ask pairs to list settings and business rules separately. A different provider must not change who can approve refunds.");
flow("sun-process","What has to be running locally?","The model file stores learned numbers. A running server loads them and listens for requests on a numbered port.",
 [["File","Qwen3.5-4B weights on disk."],["Server","llama.cpp loads the weights into memory."],["Client","Python sends a message to port 8080."],["Reply","Check the result before showing it."]],
 "A first request can include startup work. Compare repeated requests after the server is ready.",
 "Use the Tiny Harness server startup as a reference. Show the health check. A refused connection differs from a server still loading. Do not give the model shell access.");
table("sun-config","Keep connection details in configuration","Configuration is a set of values supplied when the app runs. The same code can read different values on different machines.",
 ["Environment variable","Local example","Hosted example"],[
 ["MODEL_URL","http://127.0.0.1:8080/v1","Compatible provider base address"],
 ["MODEL_NAME","qwen-local","Assigned model or deployment name"],
 ["MODEL_KEY","local-only on the keyless server","Private credential if required"]],
 "Keep private credentials on the server. Commit a blank example file and keep the real environment file out of Git.",
 "Review Day 1 terminal setup. Never pass a real key to a local demo URL. Only use an approved endpoint and synthetic data.");
flow("sun-foundry","Where does a hosted request go?","In Microsoft Foundry a deployment makes a model available under a configured name. An endpoint is the address for requests.",
 [["Catalog","Find a text model."],["Deployment","Read the assigned name."],["Access","Check the address and sign-in method."],["Request","Use the deployment’s example client on case A."]],
 "Check whether the provider supports a schema, temperature and token counts. Missing capabilities belong in the comparison.",
 "Show an authorized deployment when available. Keep credentials hidden. If access is unavailable, walk through the diagram and label the live comparison pending.");
py("sun-live","Build a real chat client","Start live.py next to lesson.py. Use Saturday’s local settings or a compatible deployment. A timeout limits the wait for a network operation.",
 `import os
from langchain_openai import ChatOpenAI
from lesson import Ticket, check

# Keep automatic retries off so our app counts every attempt.
chat = ChatOpenAI(
    base_url=os.environ["MODEL_URL"],
    model=os.environ["MODEL_NAME"],
    api_key=os.environ["MODEL_KEY"],
    temperature=0, max_retries=0, timeout=20,
)`,
 "No request yet.\n\nImporting lesson.py also runs its practice prints.",
 "Different sign-in methods may require a different client. Keep the check function unchanged.",
 "For reusable code move Ticket and check into their own file. This exercise imports the morning practice file, including its trace. A network timeout alone is not an overall deadline.");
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
 "Switch to an approved hosted configuration if available. Record model and supported settings.",
 "Compare fields, summary, seconds, token use, cost and where the text traveled.",
 "Mark unavailable measurements. A saved response tests code only."],
 "Use the final five minutes for the choice slide. If a hosted run is unavailable, review the fictional comparison without reporting it as measured.");
ask("sun-decision","Which setup would you recommend?",
 "A small support desk needs accurate complaints, predictable waiting times and a permitted destination for customer text.",
 "Write four sentences covering quality, latency, cost and privacy. Which decision stays with staff?",
 "11:25 AM to 11:30 AM. Require evidence and one limitation. Refund approval remains a staff decision. Ask how a browser can call the same service.");

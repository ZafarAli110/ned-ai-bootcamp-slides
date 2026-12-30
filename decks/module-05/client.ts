import {chapter,table,ask,flow,panel,lab,py,box,control} from "./format.ts";

chapter("access","03 · Reach a model","10:45 AM");
ask("local","Can Python ask a file a question?",
 "The laptop contains a file of Qwen’s learned numbers. Our program wants the digits from order #4821.",
 "What has to run between the Python program and those numbers?",
 "Show the file name without opening it. Ask what happened when students loaded a checkpoint in Week 4. They needed a running program.");
flow("server","Running Qwen on a laptop","A server is a program that waits for requests and sends replies. A client is the program that asks.",
 [["Model file","Qwen3.5-4B stores learned numbers."],["Load","llama.cpp reads the file into memory."],["Request","Our Python client sends the question."],["Response","The server sends back the answer."]],
 "The model file can stay on disk when the server stops. A new request will then fail.",
 "Point to the first two stages of Tiny Harness startup. Use the recorded response if the server is loading.");
panel("bits","Why can a 4B model fit on a laptop?","Quantization stores many learned numbers using fewer bits. A bit has two possibilities, 0 and 1.",
 box("A simplified four-bit code","2 × 2 × 2 × 2 = 16 possible codes\n\n0000, 0001, 0010, …, 1111")+
 box("A rough size calculation","4 billion values × 4 bits = 16 billion bits\n\n8 bits in a byte → about 2 GB"),
 "Our Qwen download is about 2.7 GB. Formats store extra information, and running the model needs more memory.",
 "Ask why the file size cannot predict seconds per reply. Explain that real blocks can use different storage widths. Keep the arithmetic approximate.");
table("hosting","Who runs the model?","Open weights means the learned values are available under a license. Hosting describes where the model runs.",
 ["Question","Local Qwen","Hosted model"],[
 ["Where does the request go?","A program on this laptop.","A provider’s computer."],
 ["What must we arrange?","A compatible file and enough memory.","Access, credentials and a usage budget."],
 ["What affects speed?","Hardware and input size.","Network, server load and input size."],
 ["What should we check?","License and local logs.","Provider terms and data handling."]],
 "A provider can host an open-weight model too. Compare accuracy on the same task.",
 "Ask which setup can work after disconnecting the network. Distinguish access to weights from where inference happens.");
panel("address","Where does Python send the question?","An application programming interface (API) defines how two programs exchange requests and responses.",
 '<div style="display:grid;gap:18px"><div class="formula">http://127.0.0.1:8080/v1/chat/completions</div><div style="display:flex;gap:16px">'+box("127.0.0.1","This computer")+box("8080","The port selects the listening service.")+box("/v1/chat/completions","The path selects the chat operation.")+'</div></div>',
 "This address is the endpoint for a chat request. POST is the HTTP method we use to send the message.",
 "Read the address left to right. In a cloud notebook this computer means the notebook host, so use a provisioned endpoint or replay.");
panel("wire","What crosses the connection?","JSON is a text format for named values and lists. Here are selected fields from a local request and reply.",
 '<pre>POST /v1/chat/completions\n{\n  "model": "qwen-local",\n  "messages": [{\n    "role": "user",\n    "content": "Reply with only the digits in order #4821."\n  }]\n}</pre>'+box("HTTP 200 · Success","First answer\n4821\n\nFinish reason\nstop"),
 "The model name selects a deployment or local alias. The message carries the actual question.",
 "Read braces as a record and brackets as a list. Ask where a file or earlier turn appears. Neither has been included here.");
table("keys","Which settings belong outside the code?","An API key is a credential. An environment variable gives a running program a named setting.",
 ["Setting","Local classroom example","Hosted setup"],[
 ["MODEL_URL","http://127.0.0.1:8080/v1","Provider’s compatible base address"],
 ["MODEL_NAME","qwen-local","Assigned model or deployment name"],
 ["MODEL_KEY","local-only for this keyless server","Private provider credential"]],
 "Keep real keys in a private environment. Commit only blank examples. Never print a key or paste it into chat.",
 "Explain that a .env file is a local text file, ignored by Git and loaded explicitly. The dummy string is only for a keyless loopback server. Never reuse a hosted key locally.");
panel("environment","Prepare a local Python session","Use an activated Python 3.12 environment. Install the libraries once. Start the supplied Qwen server separately.",
 '<pre>python -m pip install openai langchain-openai pydantic\n\n# macOS or Linux\nexport MODEL_URL=http://127.0.0.1:8080/v1\nexport MODEL_NAME=qwen-local\nexport MODEL_KEY=local-only</pre>'+box("Windows PowerShell", '$env:MODEL_URL = "http://127.0.0.1:8080/v1"\n$env:MODEL_NAME = "qwen-local"\n$env:MODEL_KEY = "local-only"'),
 "Run Python in this terminal. The local server must use the same port and model name.",
 "Use the preconfigured lab environment. The keyless loopback example uses a dummy string. Do not mix the local endpoint with hosted credentials.");
py("configure","Read the connection settings","Start client.py. A software development kit (SDK) gives Python functions for making requests.",
 `import os
from openai import OpenAI

# Read the three settings from the running environment.
client = OpenAI(
    base_url=os.environ["MODEL_URL"],
    api_key=os.environ["MODEL_KEY"],
)
model = os.environ["MODEL_NAME"]
print(model)  # Never print the key.`,
 "qwen-local\n\nA missing setting raises KeyError before any call.",
 "Use this client only with a compatible endpoint. The SDK adds the chat path to the base address.",
 "Show the equivalent network request. Have the class identify which setting may appear in a screenshot. If needed, use the recorded call.");
py("send","Send one request","Continue client.py. A user message contains the words supplied by the person asking.",
 `import time
question = "Reply with only the digits in order #4821."
messages = [{"role": "user", "content": question}]
# Measure time from sending to receiving the whole reply.
start = time.perf_counter()
reply = client.chat.completions.create(
    model=model, messages=messages,
    temperature=0, max_tokens=16,
)
print(round(time.perf_counter() - start, 2))`,
 "Elapsed seconds\n\nTime your own run. A cold start may include setup work.",
 "Keep the question fixed for the comparison. Measure a first run and a repeat after the model is loaded.",
 "Ask where the temperature and output cap are set. The clock difference is latency, the wait from request to reply.");
py("inspect","Read the answer inside the response","Continue client.py. The response can contain several answers. Python counts from zero.",
 `# Select the first answer, then inspect its parts.
first = reply.choices[0]
print(first.message.content)
print(first.finish_reason)

# The server may also report the token counts.
if reply.usage:
    print(reply.usage.prompt_tokens)
    print(reply.usage.completion_tokens)`,
 "4821\nstop\n25\n5\n\nLocal Qwen run",
 "The server counted 25 input tokens and 5 generated tokens. Formatting and stopping tokens can count too.",
 "Ask whether 4821 alone explains five generated tokens. Show the finish reason. These counts came from this server and template.");
flow("foundry","A hosted request in Microsoft Foundry","A deployment makes a chosen model available to an application under a configured name.",
 [["Catalog","Find a model suited to text."],["Deployment","Select an available deployment and its name."],["Access","Read its endpoint and approved sign-in method."],["Test","Send the same synthetic question through its SDK."]],
 "Check the returned digits, finish reason and wait time. Record any unsupported settings.",
 "Demonstrate on the authorized deployment. Hide keys. Use the deployment's sample if it needs a different SDK. Without access, trace the flow and mark the hosted call pending.");
panel("cost","What would 1,000 calls cost?","Assume fictional prices of $1 per million input tokens and $4 per million output tokens. Use 100 input and 25 output tokens per call.",
 box("One call","Input   100 × $1 ÷ 1,000,000 = $0.0001\nOutput   25 × $4 ÷ 1,000,000 = $0.0001\n\nTotal   $0.0002")+
 box("1,000 identical calls","1,000 × $0.0002 = $0.20\n\nLonger replies change the bill."),
 "Use your provider’s prices and actual counts for a real estimate. Local models consume hardware time and power.",
 "Ask what doubles if output alone grows to 50 tokens. Output cost doubles, combined cost becomes $0.0003. Do not substitute these rates for live pricing.");
lab("lab-two","Lab 2 · Choose a model for the shop","11:25 AM to 11:45 AM · Run the same synthetic question twice on one provider.",
 ["Keep the model and question fixed. Change only a supported output limit.",
 "Record both replies, finish reasons, seconds and token counts. Estimate cost.",
 "Try the approved hosted endpoint. Compare that run separately with local Qwen.",
 "Write four sentences about answer quality, latency, cost and privacy."],
 "If offline, use Lab 1 and the local usage trace. Mark timing and hosted evidence unavailable. Ask why comparing two different models cannot isolate temperature.");

chapter("conversation","04 · Build a conversation","11:45 AM");
ask("roles","What does the model see in a chat?",
 "A support clerk types “Which order?” The previous screen showed order #4821.",
 "Does the new request include that number just because it appears on screen?",
 "Ask students to draw the outgoing request. Let them disagree until they inspect the message list.");
table("messages","Who said each line?","A message pairs a role, which names the speaker, with content, which holds the words.",
 ["Role","Content sent in order","Why include it?"],[
 ["system","Answer using only the supplied facts.","Set the application’s instructions."],
 ["user","My order is #4821.","Provide a fact."],
 ["assistant","I see order #4821.","Include the earlier model reply."],
 ["user","Which order?","Ask a follow-up question."]],
 "A chat template formats the roles and words into a single sequence for the model to read.",
 "Ask which line came from the developer. In Tiny Harness llm.ts section 2, point out the special markers. No tool definitions belong in this request.");
panel("memory","Which request contains the evidence?","Compare two versions of the same follow-up. Inspect the sent words before you predict the answer.",
 '<div data-history style="width:96%"><div style="display:flex;gap:20px">'+box("Visible chat","User · My order is #4821.\nAssistant · I see order #4821.\nUser · Which order?")+box("Sent in this request",'<span data-sent>User · Which order?</span>')+'</div><button '+control+' aria-pressed="false">Include prior turns</button></div>',
 "With only “Which order?” the request contains no identifier. A lucky guess would still lack evidence.",
 "Toggle prior turns. The model endpoint in this example is stateless. Explain that a chat app can store and resend history. Never mix customers.");
py("history","Build the next request in Python","Continue client.py with one customer’s history. Use a recorded earlier answer to reproduce the experiment.",
 `history = [{"role": "user", "content": "My order is #4821."}]
# Preserve what the assistant actually said last time.
history.append({"role": "assistant",
                "content": "I see order #4821."})
history.append({"role": "user", "content": "Which order?"})
answer = client.chat.completions.create(
    model=model, messages=history, temperature=0,
)
print(answer.choices[0].message.content)`,
 "Look for 4821.\n\nExact wording can vary.",
 "Remove the first two entries and compare the evidence in the outgoing list. Count the extra tokens when history returns.",
 "Ask which earlier line also leaks the answer if only the first entry is removed. Both must be omitted in the control.");
py("stream","Watch an answer arrive in pieces","Continue client.py. Streaming lets the program receive parts of a response while generation continues.",
 `stream = client.chat.completions.create(
    model=model, messages=messages, stream=True,
    temperature=0, max_tokens=16,
)
parts = []
for event in stream:
    if event.choices:  # Some events carry no text.
        parts.append(event.choices[0].delta.content or "")
print("".join(parts))  # Combine the received pieces.`,
 "4821\n\nA piece can contain several characters.",
 "Display pieces as they arrive if useful. Check the final finish reason before using the combined text as data.",
 "Explain delta as the new part. Show an empty event. Ask whether seeing 48 is enough. A production stream also needs cutoff handling.");
panel("files","Can the model read tickets.csv?","Imagine a file beside client.py. Compare what the program sends in each request.",
 box("Only the name","“How many hours did DMS-101 take in tickets.csv?”\n\nThe file contents are missing.")+
 box("One supplied row","“ticket,team,hours\nDMS-101,web,6\nHow many hours did DMS-101 take?”\n\nThe row supports 6 hours."),
 "The application supplied the row. A filename alone gives this model no file access.",
 "Return to the opening Tiny Harness prediction. Use llm.ts section 8 as the reference. Ask how a pasted row differs from granting filesystem access.");
flow("wrapper","What can LangChain reuse?","A prompt is the text and instructions we send. LangChain is a Python library for connecting the steps of a request.",
 [["Prompt template","Fill a reusable instruction with a new question."],["Chat model wrapper","Call a model through a common Python interface."],["Output parser","Read the result into a value our code can use."]],
 "After lunch we will test two prompts on identical complaints.",
 "Trace the mapping to messages, create and message.content. Ask which step should reject an incomplete answer.");
lab("lab-three","Lab 3 · Repair a follow-up question","12:30 PM to 1:00 PM · Start with a clean Python file and one fictional customer.",
 ["Recreate the connection and one request. Predict which field contains the reply.",
 "Ask “Which order?” alone. Add the earlier user and assistant turns, then rerun.",
 "Compare the sent text, returned evidence and token counts. Try a different order.",
 "Write the fields SupportIQ should return and two actions it must never take."],
 "Use saved message lists for replay. Require a student to explain why appending history changes the input. Look for invented IDs and refund approval as forbidden behavior. Lunch and prayer from 1:00 PM to 2:00 PM.");

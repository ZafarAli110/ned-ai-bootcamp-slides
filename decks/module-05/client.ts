import {chapter, table, panel, lab, py, shell, explain, box, control} from "./format.ts";

chapter("access","02 · Reach a model & memory","10:45 AM");
explain("ch2-intro","An API is simple: messages in, reply out","Python sends a JSON list of role-tagged messages to an HTTP endpoint and reads back text, tokens, and finish_reason.",
  [
    {label:"Local Qwen first",text:"Runs on your laptop via llama.cpp for /tokenize, real logprobs, and total privacy.",example:"http://127.0.0.1:8080/v1"},
    {label:"Gemini API second",text:"Swap URL, model, and key on the exact same OpenAI client to compare a hosted model.",example:"gemini-3.1-flash-lite"},
    {label:"Offline fallback",text:"Streamlit apps fall back to labeled snapshots when servers are offline.",example:"Zero broken demos."},
  ],
  "One OpenAI-compatible Python client talks to both local and hosted models.",
  "10:45 AM. Run Local Qwen first, then swap to Gemini.");
shell("local-qwen","Start Local Qwen3.5-4B with llama.cpp","Terminal 1 (loopback 127.0.0.1:8080)",[
  "# Install: brew install llama.cpp  (Win: winget install ggml.llamacpp)",
  "llama-server -hf unsloth/Qwen3.5-4B-GGUF:Q4_K_M \\",
  "  --host 127.0.0.1 --port 8080 --alias qwen-local \\",
  "  -c 4096 --jinja --chat-template-kwargs '{\"enable_thinking\":false}'",
  "",
  "# Terminal 2: install week5 dependencies",
  "python -m pip install -r week5/requirements.txt",
],"4-bit Qwen3.5-4B is ~2.7 GB. Check http://127.0.0.1:8080/health (200 = ready). Download: github.com/ggml-org/llama.cpp/releases",
  "No API key required. Leave Terminal 1 running.");
py("first-call","First Python call & three system roles","01_first_request.py: system instructions steer tone, length, and format.",
 `from openai import OpenAI
client = OpenAI(base_url="http://127.0.0.1:8080/v1",
                api_key="local-only", max_retries=0)
reply = client.chat.completions.create(
    model="qwen-local", temperature=0, max_tokens=80,
    messages=[
        {"role": "system", "content": "Answer YES or NO."},
        {"role": "user", "content": "Store plain passwords?"},
    ],
)
choice = reply.choices[0]
print(choice.finish_reason, choice.message.content)`,
 "stop NO",
 "Check finish_reason and set max_retries=0. Roles: Helper · Security reviewer · YES/NO.",
 "Local Qwen is default; add --gemini to switch to Google.");
table("gemini-swap","Local Qwen vs Gemini API","Put GEMINI_API_KEY in week5/.env (ignored by Git) or Colab Secrets.",
 ["Trade-off","Local Qwen (127.0.0.1:8080)","Gemini API (hosted)"],[
 ["Setup","~2.7 GB download, local RAM/CPU","2-min API key, zero download"],
 ["Privacy","Never leaves your laptop","Sent to Google (fictional text only!)"],
 ["Inspection","Live /tokenize, logprobs, /apply-template","Standard chat completions"],
 ["Cost & limits","Hardware/power, no rate limits","Free-tier quota (429 if exceeded)"]],
 "Never commit .env or print keys. Verify with git check-ignore week5/.env.",
 "Add --gemini on any Day 1 script or switch the Streamlit sidebar.");
panel("foundry-cost","Microsoft Foundry map & cost math","Same three settings apply to Azure AI-103 deployments.",
 box("Microsoft Foundry","1. Catalog: pick model\n2. Deployment: get name\n3. Endpoint + auth key\n4. Swap URL, model, key")+
 box("Fictional cost ($1/$4 per 1M)","100 in: 100 x $1 / 1M = $0.0001\n25 out: 25 x $4 / 1M = $0.0001\n\n1 call = $0.0002 · 1,000 = $0.20"),
 "Budget with real pricing and measured token counts.",
 "No Azure account required today.");
lab("lab-two","Lab 2 · Local Qwen vs Gemini API","Purpose: Compare latency, tokens, cost, and privacy across two real providers.",
 ["Open: streamlit run week5/day1/02_build_a_chatbot/app.py (Tab 1).",
 "Run 01_first_request.py (Local Qwen), then add --gemini.",
 "Write 2 sentences recommending one provider for a Karachi delivery desk."],
 "11:25 AM to 11:45 AM.");
panel("stateless","APIs are stateless (no built-in memory)","Toggle prior turns to see what Python actually sends.",
 '<div data-history style="width:96%"><div style="display:flex;gap:20px">'+box("What the user sees","User · My name is Zafar.\nAssistant · Nice to meet you, Zafar.\nUser · What is my name?")+box("Sent in this API request",'<span data-sent>User · What is my name?</span>')+'</div><button '+control+' aria-pressed="false" style="margin-top:14px">Include prior turns</button></div>',
 "Chatbot “memory” is just resending your Python list. Reset with /new between users.",
 "11:45 AM. Watch prompt_tokens grow every turn.");
py("history-stream","History list & live streaming","02_history_and_streaming.py: watch chunks arrive and verify finish_reason.",
 `history.append({"role": "user", "content": question})
stream = client.chat.completions.create(
    model=model, messages=history, stream=True, max_tokens=100,
)
parts = []
for event in stream:
    delta = event.choices[0].delta.content if event.choices else None
    if delta:
        parts.append(delta)
        print(delta, end="", flush=True)`,
 "Save only when finish_reason == 'stop'.",
 "Dropped or truncated streams must never enter conversation history.",
 "Run live against Local Qwen or add --gemini.");
panel("context-boundary","File boundary: tickets.csv","Unsent files are invisible; exact math belongs in Python.",
 box("Filename only","Model has zero disk access.\nGuesses every time (same wrong guess at temp=0).")+
 box("CSV pasted in prompt","ticket,team,hours\nDMS-101,web,6 ...\nExact Python average: 11.2 hours."),
 "Test both modes in 03_mini_chatbot.py or Ch 2 app Tab 3.",
 "Module 7 later introduces controlled tools.");
lab("lab-three","Lab 3 · Stateless Memory & File Boundary","Purpose: Prove APIs forget between calls and cannot see unsent files.",
 ["Ch 2 app Tab 2: toggle history off vs on, inspect JSON payload, test /new.",
 "Ch 2 app Tab 3: compare tickets.csv off vs on vs exact 11.2 hours.",
 "Run 02_history_and_streaming.py and 03_mini_chatbot.py; finish practice()."],
 "12:30 PM to 1:00 PM. Lunch and prayer follow until 2:00 PM.");

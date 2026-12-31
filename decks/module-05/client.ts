import {chapter,table,ask,flow,panel,lab,py,shell,section,explain,box,control} from "./format.ts";

chapter("access","03 · Reach a model","10:45 AM");
section("ch3-intro","Model Access, Gemini API & System Roles","Call Gemini free tier using the OpenAI-compatible SDK, protect secrets in .env or Colab Secrets, and steer behavior with system instructions.",
  "10:45 AM. Gemini API is the primary live classroom path (VS Code or Colab). Offline replay is instant fallback; local Qwen is optional trainer demo.");
explain("ch3-tech","How Python reaches an LLM over an API",
  "Your code sends a JSON message list to an HTTP endpoint and reads a JSON reply.",
  [
    {label:"Gemini first",text:"Google AI Studio offers free `gemini-3.1-flash-lite` access with no 2.7 GB download.",example:"Use `--gemini` locally or Colab Secrets."},
    {label:"Replay & local Qwen",text:"Omit flags for offline replay. Local Qwen (`llama.cpp`) is an optional trainer demo.",example:"Open weights run fully offline."},
    {label:"Four trade-offs",text:"Compare quality, latency, token cost and where customer data travels.",example:"Fictional text only on free tiers."},
  ],
  "Separate connection settings from code so you can swap providers cleanly.",
  "Stress that the OpenAI Python library speaks a shared format; the base_url chooses Google or localhost.");
table("hosting","Where does the model run?","Primary class path is Gemini API. Local Qwen (`llama.cpp`) and Colab T4 are optional open-weight alternatives.",
 ["Question","Gemini API (primary)","Local Qwen (optional demo)"],[
 ["Setup in class","2-minute free API key","Install llama.cpp + 2.7 GB download"],
 ["Where does text go?","Google’s servers (fictional text only)","Stays 100% on your laptop"],
 ["Works in Colab?","Yes, via Colab Secrets","T4 GPUs throttle on shared campus IPs"],
 ["Fallback","Offline replay with zero flags","Offline replay with zero flags"]],
 "For beginners, start with Gemini API + offline replay. Learn local open weights without stalling class setup.",
 "Distinguish open weights (license) from hosting location (where inference executes).");
panel("address","Where does Python send the question?","An API defines how two programs exchange requests and responses.",
 '<div style="display:grid;gap:14px"><div class="formula" style="font-size:0.95em">https://generativelanguage.googleapis.com/v1beta/openai/</div><div style="display:flex;gap:16px">'+box("Host","Google runs the model")+box("Path","/v1beta/openai/ chat format")+box("Local alt.","127.0.0.1:8080/v1")+'</div></div>',
 "The same OpenAI Python client works with Gemini, Microsoft Foundry and local llama-server.",
 "Read the URL left to right. Remind students no OpenAI paid subscription is needed.");
shell("week5-env-setup","Install Week 5 packages and activate .venv","Terminal (repository root)",[
  "# If you already have an active .venv (from Weeks 1 to 4):",
  "python -m pip install -r week5/requirements.txt",
  "",
  "# Or create a fresh Week 5 environment (macOS / Linux):",
  "python3.12 -m venv week5/.venv",
  "source week5/.venv/bin/activate",
  "python -m pip install -r week5/requirements.txt",
  "",
  "# Windows PowerShell:",
  "py -3.12 -m venv week5/.venv",
  ".\\week5\\.venv\\Scripts\\Activate.ps1",
  "python -m pip install -r week5/requirements.txt",
],"Always activate week5/.venv (or install week5/requirements.txt in your active .venv) so Python finds openai, langchain, pydantic, fastapi and streamlit.",
  "Give students 2 minutes to activate their environment before running --gemini.");
flow("gemini-account","Step 1 · Create a free Gemini API key","Google AI Studio manages access to Gemini. Use fictional classroom text only.",
 [["Sign in","Open aistudio.google.com with an eligible adult account."],["Project","Create or select a free-tier project. Leave billing off."],["API key","Click Create API key and copy it privately."],["Colab tip","In Colab, store GEMINI_API_KEY inside the Secrets panel."]],
 "Keys in the same project share one free-tier quota. Pause screen sharing before copying keys.",
 "Allow 5 minutes. Students under 18 or without access stay on offline replay seamlessly.");
panel("gemini-file","Step 2 · Store the key safely in week5/.env","An environment variable gives Python a private setting outside source code.",
 box("Create week5/.env once","Copy week5/.env.example to week5/.env.\n\nPaste your key after:\nGEMINI_API_KEY=")+
 box("Protect it with Git","Run: git check-ignore week5/.env\n\nGit must ignore .env. Never print keys or commit them."),
 "Commit blank .env.example files only. If a key leaks, revoke it immediately in AI Studio.",
 "Watch out for hidden .txt extensions on Windows Notepad.");
panel("gemini-route","Step 3 · Run with --gemini (or offline replay)","Every Day 1 script defaults to instant offline replay and supports --gemini.",
 '<pre>python week5/day1/02_build_a_chatbot/01_first_request.py\npython week5/day1/02_build_a_chatbot/01_first_request.py --gemini</pre>'+
 box("What model_settings.py does","--gemini  →  Google (gemini-3.1-flash-lite)\n--live    →  Optional local Qwen\nNo flag   →  Offline replay"),
 "Use fictional messages only on free hosted tiers. A 429 means pause and use replay.",
 "Walk through model_settings.py briefly to show why no key is hard-coded anywhere.");
py("gemini-client","Send one question from Python","See week5/day1/02_build_a_chatbot/01_first_request.py. Read the answer, finish reason and token usage.",
 `from openai import OpenAI
client = OpenAI(base_url=GEMINI_URL, api_key=key, max_retries=0)
reply = client.chat.completions.create(
    model="gemini-3.1-flash-lite",
    messages=[{"role": "user", "content":
               "In one sentence: what is a token?"}],
    temperature=0, max_tokens=80,
)
first = reply.choices[0]
print(first.finish_reason, first.message.content)`,
 "stop A token is a small piece of text (word, subword or symbol) mapped to an ID.",
 "Always check finish_reason and read reply.usage.prompt_tokens / completion_tokens.",
 "Point out max_retries=0 so apps control their own retry budget.");
table("system-roles","Same question, three system instructions","Prompt: “Should I store passwords in my database?” Change only the system role message.",
 ["Role label","System instruction","Typical reply"],[
 ["Generic helper","You are a helpful assistant.","Explains why plain text is unsafe and suggests hashing."],
 ["Security reviewer","Senior security reviewer. Max 2 sentences, name the technique.","Hash with a slow salted algorithm such as Argon2id or bcrypt."],
 ["Strict binary","Answer only with YES or NO.","NO"]],
 "The system message shapes tone, length and format before the user even speaks.",
 "Ported directly from tiny-harness llm.ts section 6. Run 01_first_request.py demo_2() or --gemini.");
panel("llama-setup","Optional trainer demo: Local Qwen + llama.cpp","Students do NOT need to download 2.7 GB in class. Full steps in week5/LIVE.md.",
 '<div style="display:grid;gap:14px;width:96%">'
 +'<div style="display:flex;gap:16px">'
 +'<div style="flex:1;padding:14px 18px;background:var(--panel);border-top:5px solid var(--cyan)"><b>1 · Install llama.cpp</b><div style="margin-top:8px"><a style="display:inline-block;margin-bottom:8px;color:var(--cyan2)" href="https://github.com/ggml-org/llama.cpp" target="_blank" rel="noopener">github.com/ggml-org/llama.cpp ↗</a><br>macOS: <code>brew install llama.cpp</code> · Win: <code>winget install ggml.llamacpp</code></div></div>'
 +'<div style="flex:1;padding:14px 18px;background:var(--panel);border-top:5px solid var(--cyan)"><b>2 · Download Qwen3.5-4B GGUF</b><div style="margin-top:8px"><a style="display:inline-block;margin-bottom:8px;color:var(--cyan2)" href="https://huggingface.co/unsloth/Qwen3.5-4B-GGUF" target="_blank" rel="noopener">huggingface.co/unsloth/Qwen3.5-4B-GGUF ↗</a><br>File: <code>Qwen3.5-4B-Q4_K_M.gguf</code> (~2.7 GB)</div></div>'
 +'</div>'
 +'<pre>llama-server -m Qwen3.5-4B-Q4_K_M.gguf --host 127.0.0.1 \\\n  --port 8080 --alias qwen-local -c 4096 --reasoning off</pre>'
 +'</div>',
 "Check http://127.0.0.1:8080/health, then pass --live. Trainer demos this offline on the projector.",
 "Optional at-home exploration proving open-weight models run fully offline with zero API calls.");
flow("foundry","Microsoft Foundry on paper","In Microsoft Foundry, a catalog lists models and a deployment exposes one under a configured name.",
 [["Catalog","Choose a text model."],["Deployment","Copy the assigned deployment name."],["Access","Read its endpoint and sign-in method."],["Swap","Update base_url, model and key."]],
 "Same three settings you just used with Gemini. No Azure account is required today.",
 "Conceptual link to AI-103. Ask which value picks the deployed model.");
panel("cost","What would 1,000 calls cost?","Assume fictional rates of $1 per million input tokens and $4 per million output tokens (100 in, 25 out per call).",
 box("One call","Input   100 × $1 ÷ 1,000,000 = $0.0001\nOutput   25 × $4 ÷ 1,000,000 = $0.0001\n\nTotal   $0.0002")+
 box("1,000 identical calls","1,000 × $0.0002 = $0.20\n\nLonger replies cost more per token."),
 "Use real provider pricing and measured token counts for production budgets.",
 "Ask what changes if output doubles to 50 tokens ($0.0003 per call).");
lab("lab-two","Lab 2 · First Gemini call & system roles","11:25 AM to 11:45 AM · Run week5/day1/02_build_a_chatbot/01_first_request.py.",
 ["Run offline first, then pass --gemini to send real requests.",
 "Compare all three system roles on password storage (tone, length, format).",
 "Inspect finish_reason, latency (seconds) and input/output token counts.",
 "Write estimate_cost(in_tok, out_tok) and check 100 in / 25 out = $0.0002."],
 "If rate-limited (429) or without a key, finish using offline replay and mark timings unavailable.");

chapter("conversation","04 · Build a conversation","11:45 AM");
section("ch4-intro","Stateless APIs, Chat History & Streaming","See why chatbot “memory” is just a Python list resent on every turn, watch streaming chunks arrive, and prove models cannot read files you did not send.",
  "11:45 AM. Ported from tiny-harness llm.ts sections 7 and 8.");
explain("ch4-tech","Why multi-turn chat lives in your app",
  "A chat completion endpoint is stateless: it remembers nothing between HTTP calls unless your program resends earlier messages.",
  [
    {label:"Role-based message list",text:"Every turn pairs a role (`system`, `user`, `assistant`) with `content` text in order.",example:"Append each user turn and completed reply to history."},
    {label:"Token growth & /new resets",text:"Resending history raises `prompt_tokens` and cost on every turn. Reset between users.",example:"Use `/new` in 05_mini_chatbot.py before switching topics."},
    {label:"Streaming & context boundary",text:"`stream=True` yields partial text chunks as decoding runs. Unsent files are invisible.",example:"Always inspect finish_reason; compute math in Python."},
  ],
  "If a fact or CSV file is not inside `messages`, the model cannot see it.",
  "Leads straight into the broken-memory experiment.");
ask("roles","Call 1: “My name is Zafar.” Call 2: “What is my name?”",
 "If Python sends Call 2 by itself as a fresh API request, will the model remember “Zafar”?",
 "What does the server actually receive on Call 2?",
 "Wait for students to predict. Emphasize the endpoint remembers nothing between calls.");
table("messages","Who said each line in a multi-turn request?","A message pairs a speaker role with content text.",
 ["Role","Content sent in order","Why include it?"],[
 ["system","You are a concise, friendly assistant.","Set instructions once at the top."],
 ["user","My name is Zafar.","Earlier user fact."],
 ["assistant","Nice to meet you, Zafar.","Earlier model reply."],
 ["user","What is my name?","New follow-up question."]],
 "The app stores this list in memory and resends all four entries on Call 2.",
 "Ported from tiny-harness llm.ts section 7.");
panel("memory","Toggle memory: inspect what actually reaches the model","Compare the outgoing message list with and without prior turns before predicting the answer.",
 '<div data-history style="width:96%"><div style="display:flex;gap:20px">'+box("What the user sees on screen","User · My name is Zafar.\nAssistant · Nice to meet you, Zafar.\nUser · What is my name?")+box("Sent in this API request",'<span data-sent>User · What is my name?</span>')+'</div><button '+control+' aria-pressed="false">Include prior turns</button></div>',
 "Without prior turns, the API sees zero evidence of any name. “Memory” is just resending the list.",
 "Toggle the button to show the exact message list growing. Connect to prompt_tokens cost growth.");
py("history","Fix broken memory in Python","See week5/day1/02_build_a_chatbot/03_conversation_history.py.",
 `history = [
    {"role": "system", "content": "You are a concise assistant."},
    {"role": "user", "content": "My name is Zafar."},
    {"role": "assistant", "content": "Nice to meet you, Zafar."},
    {"role": "user", "content": "What is my name?"},
]
reply = client.chat.completions.create(
    model=model, messages=history, temperature=0,
)
print(reply.choices[0].message.content)`,
 "Your name is Zafar.\n\nNotice prompt_tokens rises vs. Call 1 alone.",
 "Run 03_conversation_history.py --gemini to see Call 1 fail and Call 2 remember live.",
 "Remind students to reset history (/new) when switching customers so data never leaks across chats.");
py("stream","Watch chunks arrive live with streaming","See week5/day1/02_build_a_chatbot/04_streaming.py. Prompt: “Describe a cat in three sentences.”",
 `stream = client.chat.completions.create(
    model=model, stream=True, max_tokens=100,
    messages=[{"role": "user",
               "content": "Describe a cat in three sentences."}],
)
for event in stream:
    if event.choices and event.choices[0].delta.content:
        print(event.choices[0].delta.content, end="", flush=True)`,
 "Cats love warm sunny spots...\n\nAlways capture finish_reason before trusting output.",
 "Streaming improves perceived speed during decoding; check finish_reason == 'stop' at the end.",
 "Explain delta as the newly decoded text fragment since the last chunk.");
panel("files","Can the model read tickets.csv?","See week5/day1/02_build_a_chatbot/05_mini_chatbot.py (and tickets.csv beside it).",
 box("Filename only (not sent)","“What is the average time per ticket in tickets.csv?”\n\nIt can only guess (same wrong guess at temp=0).")+
 box("CSV pasted into the prompt","ticket,team,hours\nDMS-101,web,6\nDMS-102,api,14 ...\n\nExact Python average: 11.2 hours."),
 "A filename alone gives zero file access. Even with rows pasted in, compute exact sums in Python.",
 "Ported from tiny-harness llm.ts section 8. Foreshadows why Module 7 gives agents controlled tools.");
flow("wrapper","Preview: what LangChain wraps","LangChain is a Python library for connecting repeatable request steps cleanly.",
 [["Prompt template","Fill fixed rules with changing input."],["Chat wrapper","Call Gemini, Foundry or Qwen with one interface."],["Output parser","Validate replies into structured Python objects."]],
 "After lunch, we switch to structured prompts, safety testing and validated tickets for SupportIQ.",
 "Keep this as a brief bridge before lunch break (1:00 PM to 2:00 PM).");
lab("lab-three","Lab 3 · Broken memory -> fixed chatbot","12:30 PM to 1:00 PM · Use 03_conversation_history.py and 05_mini_chatbot.py.",
 ["Run 03_conversation_history.py (--gemini). Compare Call 1 vs Call 2 and prompt_tokens.",
 "Uncomment practice() and append the assistant + follow-up turns for your own name.",
 "Chat live in 05_mini_chatbot.py --gemini, type /new, then ask your name again.",
 "Inspect demo_1() on tickets.csv: why compute 11.2 hours in Python instead of guessing?"],
 "Lunch and prayer from 1:00 PM to 2:00 PM. Afternoon shifts to prompt engineering and SupportIQ.");

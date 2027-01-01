# Module 5 Saturday | Instructor guide

Trimmed to **40 crisp slides** (down from 100) aligned 1:1 with the 4 chapters and 4 **Streamlit mini-apps** in `ned-ai-bootcamp/week5/day1/`.

Build with `bun run build:all`. Open `dist/module-05-day-1/index.html`. Keys: `O` map, `N` notes, `A` outline, `Escape` releases a slider.

## Provider order
1. **Local Qwen3.5-4B (`llama.cpp`) default:** Exposes live `/tokenize`, `logprobs`, and `/apply-template` at `http://127.0.0.1:8080`. Download: https://github.com/ggml-org/llama.cpp/releases
2. **Gemini API (`--gemini`) second:** Switch on the same Python client or Streamlit sidebar.
3. **Offline Snapshot fallback:** Used by Streamlit apps and `--preview` / `--replay` / `--offline` modes.

## Schedule & mini-apps

| Time | Chapter | Mini-app | Lab |
| --- | --- | --- | --- |
| 9:00 AM to 10:30 AM | 01 · Inside an LLM | `week5/day1/01_llm_inference/app.py` | Lab 1 |
| 10:45 AM to 1:00 PM | 02 · Reach a Model & Memory | `week5/day1/02_build_a_chatbot/app.py` | Labs 2 & 3 |
| 2:00 PM to 4:00 PM | 03 · SupportIQ Prompts & Safety | `week5/day1/03_prompt_engineering/app.py` | Labs 4 & 5 |
| 4:00 PM to 5:00 PM | 04 · 3-Layer Ticket Validation | `week5/day1/04_structured_outputs/app.py` | Lab 6 + Exit |

Breaks: 10:30 AM to 10:45 AM and 3:00 PM to 3:15 PM. Lunch and prayer: 1:00 PM to 2:00 PM.

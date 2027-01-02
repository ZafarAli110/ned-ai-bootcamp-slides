# Module 5 Sunday | Instructor guide

[Saturday setup](README.md) · [Deck entry](../module-05-day-2.ts) · [Ticket search](similarity.ts) · [Qwen + LangChain & provider slides](chains.ts) · [API, UI, CLI & reliability](serving.ts) · [Project and assessment](sprint.ts)

All Day 2 hands-on labs run on **Local Qwen only** (`llama-server` on `http://127.0.0.1:8080`, model `qwen-local`). Provider replacement (Local Qwen vs Gemini API vs Microsoft Foundry) is **slides-only conceptual architecture** in Chapter 03.

Build with `bun run build:all`. Open `dist/module-05-day-2/index.html` locally. Press O for the chapter map, N for notes, and A for the course outline.

## Before class

1. Ensure `llama-server` (Local Qwen) is running in Terminal 1 (`http://127.0.0.1:8080/health` returns 200).
2. Test all three morning folders from the repo root:
   - `python week5/day2/01_similarity/02_mini_ticket_search.py` and `streamlit run week5/day2/01_similarity/app.py`
   - `python week5/day2/02_langchain_tickets/01_ticket_chain.py` (Demo 1 shows the real V1 hallucination on Case B vs the V2 fix; Demo 2 runs A, B, C and the planted `"4827"` guardrail)
   - `python week5/day2/03_ticket_api_app/cli.py` (auto-starts FastAPI on port `8000`, calls Local Qwen on port `8080`, stops FastAPI cleanly on exit)
   - `(cd week5/day2/03_ticket_api_app && python -m pytest -q test_api.py)`
3. Students without a local GPU can open the three self-reliant `*_colab.ipynb` notebooks inside each Day 2 folder.

## Pacing

| Time | Teaching move | Notes |
| --- | --- | --- |
| 9:00 AM to 9:40 AM | Opening `#0071` check + `01_similarity/` mini-project | 15-row `tickets.csv`, CLI (`02_mini_ticket_search.py`), local Streamlit demo (`app.py`), Colab CLI (`01_similarity_colab.ipynb`). |
| 9:40 AM to 10:30 AM | `02_langchain_tickets/` + Lab 7 | Show the live V1 hallucination on Case B (`category=delivery`), fix it with V2 (`category=food_quality`), and block `"4827"` in Python. |
| 10:45 AM to 11:15 AM | Provider replacement (slides only) | Conceptual table: `MODEL_URL`, `MODEL_NAME`, `MODEL_KEY` across Local Qwen, Gemini API, and Microsoft Foundry. No keys needed in class. |
| 11:15 AM to 12:15 PM | `03_ticket_api_app/` + Lab 8 | Single root command `python week5/day2/03_ticket_api_app/cli.py`, plus 2-terminal Streamlit UI and `pytest -q test_api.py`. |
| 12:30 PM to 1:00 PM | Failures, reliability & SupportIQ handoff | Shared 8s deadline, max 2 attempts, safe logs, mocked `test_api.py`, and golden-case release gate. |
| 2:00 PM to 4:30 PM | Class 5 · SupportIQ team sprint | 150 minutes across 7 checkpoints in `week5/day2/04_supportiq_starter/`. |
| 4:30 PM to 5:00 PM | Team demos, transfer & Module 6 RAG bridge | 3 demos (15 min), meeting action transfer (10 min), policy evidence bridge (5 min). |

Breaks run 10:30 AM to 10:45 AM and 12:15 PM to 12:30 PM. Lunch and prayer run 1:00 PM to 2:00 PM.

After changing a slide, run `bun run typecheck`, `bun run build:all`, `bun src/check.ts dist/module-05-day-2/index.html`, and `bun scripts/check-module5-sunday.ts`.

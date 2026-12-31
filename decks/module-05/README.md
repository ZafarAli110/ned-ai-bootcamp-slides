# Module 5 Saturday | Instructor guide

Build from the slides repository with `bun run build:all`. Open `dist/module-05-day-1/index.html`. O returns to the chapter map, N shows notes, A opens the course outline. Press Escape to release a focused slider before using keyboard shortcuts.

## Setup before the room opens

Use the [deck entry](../module-05-day-1.ts) and [chapter order](chapters.ts). Chapters 2 to 4 adapt the core model experiments from `llm.ts` (1-to-10 bias, temperature tallies, stopping, 3 system roles, stateless memory, and `tickets.csv`). Gemini API (`--gemini`) is the primary live classroom path with instant offline replay as fallback; local Qwen (`llama.cpp`, `--live`) is an optional trainer demo.

| Block | Practice | Notes |
| --- | --- | --- |
| 9:30 AM to 10:30 AM | 10:15 AM, Lab 1 | Use `unbelievable`, `ChatGPT!`, `100,000`, `def greet():` and `7 / 3 / 4` sampling. Run `04_mini_reply_budget.py` offline. |
| 10:45 AM to 1:00 PM | Lab 2 (11:25 AM), Lab 3 (12:30 PM) | Set up `week5/.env` privately for `--gemini` (or stay on offline replay). Show `01_first_request.py`, `03_conversation_history.py`, `04_streaming.py`, and `05_mini_chatbot.py`. |
| 2:00 PM to 5:00 PM | Labs 4, 5, 6 + exit task | Introduce SupportIQ structured extraction, prompt versions, injection defense, Pydantic validation and evidence checks. |

1. Stage a licensed Qwen3.5-4B Q4_K_M file outside Git. With llama.cpp installed, run the following from the folder holding the model. Port 8080 must be free. Keep it bound to loopback. Use a separate process for Python.

   ```sh
   llama-server -m Qwen3.5-4B-Q4_K_M.gguf --host 127.0.0.1 --port 8080 --alias qwen-local -c 4096 --reasoning off
   ```

2. In a fresh Python 3.12 environment install the versions tested with the deck.

   ```sh
   python -m pip install openai==3.76.1 langchain-openai==1.8.11 pydantic==2.14.4
   ```

3. Use the environment slide for local settings. Send the digits request at temperature zero before class. The local recording returned 48 at a cap of 2 and 4821 at 16. Token counts can change with model and template. Inspect the actual response. Keep the printed traces as backup.
4. Use [the Gemini setup](https://github.com/ZafarAli110/ned-ai-bootcamp/blob/main/week5/LIVE.md) during the access block. Budget five minutes for AI Studio and five for the same caps on Gemini 3.1 Flash-Lite. Check free tier eligibility and limits before class. Hide the screen for key creation. Students without access use the Qwen trace. Never put key material in slides. Trace Foundry on paper only.
5. Keep the Qwen recording, live observations and planted failures separate. If both models return 4821, change one digit on a copy. Ask which check catches the difference. Do not rerun until a preferred result appears.

## Run of show

| Teaching block | Stop for practice | Prompt, checkpoint and recovery |
| --- | --- | --- |
| 9:00 AM to 9:30 AM | Three handwritten records | Ask whether the customer can authorize a refund. Hold back the shop's priority rule until pairs disagree about A. |
| 9:30 AM to 10:30 AM | 10:15 AM, Lab 1 | Try 60 and 61 on the draw. Ask why the same draw maps to a different token after the next prediction. Replay `04_mini_reply_budget.py` offline. |
| 10:45 AM to 11:45 AM | 11:25 AM, Lab 2 | Have students trace the address with a finger. A loopback URL in Colab points to the runtime. Mark any unmeasured times blank. |
| 11:45 AM to 1:00 PM | 12:30 PM, Lab 3 | Remove both earlier messages. If the model guesses, point at the sent words. A correct guess cannot prove access. |
| 2:00 PM to 3:00 PM | 2:40 PM, Lab 4 | Keep example #0912 out of the five scored cases. Require evidence for the change from V1 to V2. |
| 3:15 PM to 4:00 PM | 3:40 PM, Lab 5 | Separate a factual error from a format error. Use the interactive C comparison if the provider fails. Preserve the untested cases for a later live run. |
| 4:00 PM to 4:45 PM | 4:25 PM, Lab 6 | Show an invented ID passing the schema. Rehearse a missing category, quoted boolean and length cutoff before class. |
| 4:45 PM to 5:00 PM | Individual exit | Reveal #0042 only after students submit their record and rejected example. Keep the closing meaning question for Sunday. |

Breaks run from 10:30 AM to 10:45 AM and 3:00 PM to 3:15 PM. Lunch and prayer run from 1:00 PM to 2:00 PM. Protect all 140 coding minutes. If behind, use the two recorded model replies and skip repeated live runs. Keep the source check and independent task.

## File boundaries and handoff

- Students work through `week5/day1/` scripts (`04_mini_reply_budget.py`, `01_first_request.py`, `02_langchain_template.py`, `ticket.py`, `03_two_output_paths.py`, `04_mini_ticket_checker.py`). Client and prompt files read the same environment. The recorded B path works without a model server.
- The visual controls use illustrative probabilities and simulated validation outcomes. The Python examples perform the actual checks. The 128-token budget and prices are teaching assumptions. The tokenizer table uses observed Qwen pieces without chat formatting.
- Collect the model-choice note, both prompts, ten comparison rows and one failed validation. Carry those into Sunday's tests. Preserve which evidence came from a replay.
- After changes run `bun run typecheck`, `bun run check:all` and `bun scripts/check-module5.ts`. Review both themes and the changed slide screenshots. The HTML deck and its interactions are self-contained. External course links and hosted inference require network access.

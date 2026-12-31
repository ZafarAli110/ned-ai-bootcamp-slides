# Module 5 Sunday | Instructor guide

[Saturday setup](README.md) · [Deck entry](../module-05-day-2.ts) · [Morning geometry](similarity.ts) · [Model comparison](chains.ts) · [Application labs](serving.ts) · [Project and assessment](sprint.ts)

Build with `bun run build:all`. Open `dist/module-05-day-2/index.html` locally. Press O for the chapter map, N for notes and A for the course outline. Release a focused slider with Escape before using navigation shortcuts.

## Before class

1. From slide 12, save all six Python downloads to one empty practice folder. The deck assembles them from the displayed code. The morning app deliberately handles a single saved response. Keep the separate afternoon project starter and private reference solution outside that folder.
2. Prepare a Python 3.12 environment using the install commands on slide 12. Test the exact files students receive. The model examples use Saturday’s settings. Preserve local credentials separately from any approved hosted account.
3. Run `python similarity.py` and `python lesson.py`. Expect the delay to rank first at about 0.949. The two code paths should agree on 0071, print False for staff review and catch the missing category. The lesson prints also appear when another file imports it. Explain this Python behavior before reading the server log.
4. In the download use `python live.py --live` for Saturday’s Qwen terminal settings or `python live.py --gemini` for a hidden key prompt. Close projection before entering secrets. In the bootcamp repository use [the private setup](https://github.com/ZafarAli110/ned-ai-bootcamp/blob/main/week5/LIVE.md). Run the repository live.py with --fault to reject a planted 4827 offline. Expect 4821, delivery and review True on A. Compare every summary with the source. Fictional prices are arithmetic practice.
5. Run `python -m pytest -q` from the practice folder. Start `python -m uvicorn api:app` and `python -m streamlit run app.py` in separate terminals. In the local form paste exactly “Order #0071 came 45 minutes late. I do not want a refund.” without the quotation marks. The response must retain 0071. Try spaces, then a different message. Stop the API and resubmit. No previous success should remain.
6. If the provider is down, skip the network call and use the recorded chain. Mark hosted comparisons as unverified unless actually run. The single-ticket replay intentionally rejects other messages with 400. It does not implement the team's live service, retries or expanded test suite.

## Pacing and recovery

| Time | Teaching move | Evidence or likely misconception |
| --- | --- | --- |
| 9:00 AM to 9:30 AM | Start with lost zeros. Use the two-dimensional sketch and reserve the last 10 minutes for the scale experiment. | Doubling length doubles the dot product while direction stays fixed. The toy coordinates are hand-assigned. |
| 9:30 AM to 10:30 AM | Spend 10 minutes on the function, 20 comparing paths, 10 breaking the reply and 20 on Lab 7. | A missing slot fails before the model. A plausible invented number can pass the schema. |
| 10:45 AM to 11:30 AM | Compare Qwen with Gemini and map Foundry on paper. Give Lab 8 the 15 minutes starting at 11:10 AM. End with a five-minute choice note. | Keep the message fixed and record changes to the model or available settings. The mock measures no provider latency. |
| 11:30 AM to 12:00 PM | Draw three ports in five minutes. Walk through the prepared files in five more. Reserve 20 minutes for Lab 9. | One API process contains the service function. The browser never needs the provider key. |
| 12:15 PM to 1:00 PM | Trace failures, run Lab 10 from 12:30 PM to 12:45 PM and grade the two illustrative runs. Review the brief before lunch. | Use the same cases repeatedly to spot flaky failures. One unsafe approval should stop release. |
| 2:00 PM to 4:30 PM | Use the seven checkpoint slides to run the full 150 minutes. | Keep the service, UI, validation and tests. Drop styling and optional provider work first. |
| 4:30 PM to 5:00 PM | Three demos, individual meeting-note extraction and the missing-policy question. | The source can support a request without proving entitlement. Save document retrieval for Module 6. |

Breaks run from 10:30 AM to 10:45 AM and noon to 12:15 PM. Lunch and prayer run from 1:00 PM to 2:00 PM.

## TA handoff

Prepare an independently runnable starter with schemas.py, llm_service.py, api.py, app.py, tests, blank configuration, README and a tracked model card. The six morning files serve as guided examples. For the project, provide sanitized samples, an initial smoke test and a configurable replay path. Keep at least one transfer case unseen. The team must explain the model choice, demonstrate missing input, malformed output and provider failure, and submit five or more representative tests. Use the weighted rubric in the deck.

After changing a slide run `bun run typecheck` and `bun run check:all`. The Sunday browser check saves the six downloaded files to `.tmp/sunday-examples/`. Run the Python tests there to verify the browser exports.

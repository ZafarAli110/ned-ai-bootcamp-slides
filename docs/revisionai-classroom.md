# RevisionAI classroom guide

## Try both roles on one laptop

From the slides root, after installing the root, worker and instructor dependencies and building the decks, run `bun --no-env-file instructor/rehearse.ts`. This starts both loopback servers. No production secrets, paid services or deployment are required. The command prints a temporary presenter login code.

1. Open [Student](http://127.0.0.1:4175/student) and [Instructor](http://127.0.0.1:4317/) in separate tabs. Use the terminal code on the instructor page. The student shortcut selects fictional account DEMO-13. Keep both tabs open.
2. In Revision → Privacy & progress, enable sync before giving feedback. On Data leakage at checkout, choose Still confused. Refresh the dashboard. The 12 seeded learners become 13 and the confused count for that topic moves from 6 to 7. Choose Got it and refresh to return the count to 6.
3. Create and start a Break poll. The rehearsal automatically casts five fictional votes per new poll. Select Live on the student page and vote. Expect six votes after a refresh. Change your vote and confirm the count stays six. Close and reveal in the presenter window. Select Refresh in Live if needed.
4. For the cache test, click Explain twice on the same slide at least five seconds apart. Refresh the instructor dashboard. Two recorded requests from a clean start give one miss and one hit. This simulation uses a fixed tutor response and example token count.
5. The QR points to the laptop loopback address in rehearsal. Use the Live button on this laptop. For a classroom phone test use a reachable slides site configured with the test Worker. The QR opens Live without signing anyone in.

The local server runs the Worker code with in-memory SQLite, a local cache and simulated AI. It does not run Cloudflare alarms or reproduce edge cache expiry. Use Control+C in the launching terminal to stop. Restart for a fresh state and new code. Do not run the separate presenter server on port 4317 at the same time.

## Start a lesson

Open a built Module 3 deck and select **Revision**. For the checkout example open Day 1, “What is data leakage?”. Use **Try it** to reveal when each piece of information becomes available. **Go deeper** opens the source slide and Python example. The topic picker offers the other two pilot topics, splitting and missing values, from every deck.

**Still confused** and **Got it** replace each other. A bookmark is independent. The revision queue puts explicit confusion plus a missed check first. The six-question diagnostic and three follow-ups are practice, not grading. Only the first attempt counts in each report. A correct follow-up removes the missed-check reminder. It leaves explicit feedback intact.

Local practice works from the downloaded HTML. Under **Privacy & progress**, guests can remember or clear progress on a private device. Signed-in roster members can opt into sync and load the server copy. Loading replaces unsynced local work. Reopen sync on a new deck or device. Withdrawal deletes the synced profile. A sync failure leaves the browser copy for this session. Slides and practice keep working when AI quota is exhausted.

## Read the tutor and dashboard

- The question badge counts fresh answers. The reply cap comes from the Worker. Groq replies are capped at 768 tokens. Other hosted defaults allow 1,024 output tokens for a routine answer and 1,536 for detailed work. The local rehearsal caps generation at 512. The daily student allowance is 200 fresh answers, subject to shared free capacity. Guide answers, cached responses and fallback excerpts use no student allowance.
- Daily output is the sum of provider-reported output counts for successfully charged replies. “3/5 replies measured” means two replies lack counts. Prompts, hidden work, provider retries, routing and retrieval are outside this indicator. It is neither billing data nor a measure of a personal AI subscription. Existing replies before installation have no historical token counts.
- A cache hit consumes no new answer tokens or daily question. The original answer may have come from another session. Age is time since insertion when available. The lifetime is the configured maximum. An entry can be unavailable sooner.
- **Refresh dashboard** shows hits, misses and their ratio for recorded edge cache lookups by the configured roster cohort since midnight UTC. Requests that missed and then failed or were quota denied count as misses. Retries are separate lookups. PIN and open sessions and unavailable caches are excluded. Background writes are best effort. Empty traffic has no hit rate. This is independent of provider-side caches.
- Confusion Radar summarizes today's synced activity in Karachi. Topic links return to the teaching slides. A question alone never counts as confusion. Small groups and complementary counts under five are hidden. Counts can overlap. The dashboard does not show conversations or named learners.

## Run a vote

1. Open the local presenter tool described below. Use **Open projector** to display the QR code and public results in a separate window. Keep the terminal and private dashboard off the projector.
2. Choose Break, Pace, Understanding, Predict or Custom. Edit the choices and duration. Choose **Create draft**, then **start**.
3. Students select **Live** in any online deck. The QR opens the Module 3 Live view. If necessary sign in through Ask AI, then reopen Live. No question is submitted. Students can change their vote before closing. Only an acknowledged vote is counted.
4. Wait for the timer or click **close**, then **reveal**. At least five participants are needed for a breakdown. Student devices can refresh after reveal. No vote is stored in the revision profile. Cancel discards ballots. Projection requires the local presenter server to keep running.

## Setup and rollback

The implementation is local until the Worker and Pages site are released. Use a test cohort first. The existing roster session must be working. Never put a presenter credential into Pages, slides, a QR code or a public workflow.

1. In worker/ install the locked dependencies and run **bun run gate**. Preserve the existing TutorGate migration. The additive revision-v1 migration creates LearningRoom and PollRoom. Deploy using the existing Worker release procedure with the new services initially off. Confirm compatibility with the existing binding configuration in the target environment.
2. Set a separate random **PRESENTER_TOKEN** Worker secret and set **PRESENTER_COHORT** to the exact roster cohort. Keep the existing roster signing secret stable. The local presenter needs the same presenter secret. Never reuse the roster admin token. Only one presenter cohort is configured at a time.
3. Set the desired Worker string switches to **1** in the release configuration and release that configuration. **CACHE_METRICS** records cohort cache lookups. **LEARNING_SYNC** enables roster sync. **LEARNING_ANALYTICS** enables the summary. **LIVE_POLLS** enables votes. Cache metrics are independent of personal revision opt-in. Inform learners about aggregate metrics before enabling. Use roster cohorts with the appropriate permissions. No historical records are imported.
4. From the slides root run **bun run build:all** with SLIDES_AI_URL set to the trusted Worker origin, or configure the URL in the existing tutor settings. For the current GitHub Pages workflow supply the URL to its build step if automatic configuration is desired. Serve from an allowed origin for network features. The Pages base URL used below must include the project subpath and trailing slash.
5. In instructor/ run **bun install --frozen-lockfile**. Supply CLASS_WORKER, CLASS_SLIDES and PRESENTER_TOKEN in the process environment using a private terminal or secret manager. Run **bun start**. Open http://127.0.0.1:4317 and enter the temporary code printed by the server. The local session expires in ten hours. Stop with Control+C. No presenter code or dependencies are copied to dist.
6. To disable a remote feature set its Worker switch to **0**. Allow deletion of synced data before disabling sync. To disable browser features rebuild with SLIDES_REVISION=0 or individually SLIDES_LIVE=0, SLIDES_FEEDBACK=0 and SLIDES_QUIZ=0. Keep migrations and unrelated tutor configuration intact.

Storage is cohort-scoped. Quiz answers and feedback are compact profile snapshots with 30-day inactivity expiry and daily cleanup. Duplicate request receipts expire after 30 days. Classroom cache counts rotate daily. The latest poll expires within 24 hours. Reveal and cancellation delete ballot rows. Polling, persistence and analytics use Worker resources even though they make no AI calls.

## Rehearse without providers

After installing dependencies in the root, worker/ and instructor/, run the following from the slides root with Chromium available to Playwright. The tests use local SQLite, a loopback presenter fixture and mocked browser responses. Close an existing presenter on port 4317 before running the presenter check.

~~~sh
bun run typecheck
bun run build:all
bun scripts/check-revision.ts
bun scripts/check-presenter.ts
(cd worker && bun run gate)
~~~

The reviewed practice bank and topic mappings live in worker/src/dto/learning.json. The earlier draft in docs is a planning artifact. When changing a question, give it a new stable ID and update the content version to preserve past results. Check the links and explanations with the trainer before classroom rollout.

## Bootcamp Guide and tutor memory

Open Guide in any built deck, or use the [local Guide](http://127.0.0.1:4175/module-03-day-1/#guide). The curriculum includes 13 modules with five sessions each. Expand the teaching team for the curriculum contact links. Try “I already know this” to check understanding and find a stretch task. The certification connections distinguish preparation from direct coverage. Use [Microsoft's study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-103) for current objectives.

1. Ask “What is R²?” on the student page. The worked answer and playground link come from the bundled material. They use zero AI requests. Try “What is a confusion matrix?” or “MAE vs MSE vs R²” as well.
2. Select Explain with AI to send the chosen course excerpt (up to 1,800 characters) and ask for a fresh example. The local rehearsal uses simulated replies. In a configured classroom this uses the normal provider router and allowance. Teach this with AI works from individual class details too.
3. Wait five seconds and ask “Why did you square it?” The history meter estimates the active discussion across slides. The browser keeps up to 16,000 characters. At that limit or after 30 active turns it keeps the latest exchange and short notes from up to six earlier turns. You can continue asking. The Worker selects recent messages and relevant passages again for each model attempt.
4. New chat, sign-out and reloading clear active context. Only the three fixed slide prompts without context can share cached answers. Private questions and follow-ups bypass shared caching. The browser compacts history without a separate model call.
5. Tap a rating below a tutor reply. Tap another to change it or the same one to remove it. Ratings use a 24-hour receipt. The dashboard reports 30-day totals by model, reply source and question type for groups with at least five distinct learners. The ratings table stores identifiers and response metadata without conversation text. Set TUTOR_FEEDBACK to 1 on the Worker to enable classroom ratings and keep SLIDES_FEEDBACK enabled during build.

## Chat history and privacy

**Our server does not store conversation history.** Questions and relevant context are processed for the current request. In a hosted classroom, providers receive prompts for inference and may have their own retention settings. Avoid personal data. Only the standard slide explanations are shared through the answer cache. A matched quote lets you check the source. Open a linked guide answer to read its worked example and try the associated playground when available.

Signed-in students may enable Save on this device. Saving is off by default. Enabling it saves the current chat and future replies to this browser’s local storage. The most recent 30 chats are retained per student, cohort and tutor URL. Local history survives sign-out and anyone using the same browser profile may be able to read it. Avoid shared devices. Unchecking stops future saves. Use History to delete one chat or Delete all to remove saved entries. The History tab shows five entries per page with browser-generated titles, newest first. Reading a saved chat never adds its content to a new prompt.

## Real local inference

Install llama.cpp with llama-server on PATH and provide an existing Qwen 3.5 GGUF file. After building, run this from the slides root.

```sh
bun --no-env-file instructor/rehearse.ts --local-model /path/to/Qwen3.5-4B-Q4_K_M.gguf
```

Open the student shortcut again after each restart. The local Worker uses the normal router, fixed presets, prompt builder and quota handling. The local model handles classification and generation. Repository matching uses the lexical fallback. Inference is on loopback port 18475 with prompt caching, logging and the llama.cpp web UI disabled. No Google credentials or hosted model bindings are loaded. The roster, poll votes and initial ratings are still fictional. Without the model option, rehearsal uses simulated responses.

## Refresh course sources

Run `python3 scripts/import-plans.py "/path/to/exported/html/folder"` against the weekend daily plans. Run `bun scripts/import-playgrounds.ts ../ned-ai-bootcamp` to refresh the offline lab copies and lesson index. Review changes to the summaries and teaching team in `src/guide/course.ts` and the examples in `src/guide/knowledge.ts`. Run `bun scripts/build-outline.ts`, `bun run build:all` and `bun scripts/check-revision.ts`. Students need only the built site.

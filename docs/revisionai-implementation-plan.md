# RevisionAI in NED slides
## Implementation handoff for Neon

**Outcome.** A learner can ask for help on a slide, try a worked example, do a short check and return later to a personal revision list. An instructor can see which concepts need another explanation and run a live vote such as “Break now or finish the example first?” The tutor keeps its current behavior and provider usage. This document specifies proposed work. It does not enable any features.

**Delivery decision.** Keep phases 1 to 5 in this repository. Use TypeScript for the browser, Bun tooling and Cloudflare Worker. Keep course content in versioned JSON with stable IDs. Python and PyTorch stay in the bootcamp repository for the Module 4 student experiment. That project can read the same JSON, but its model is not a dependency of the slides. Consider a separate service only when other courses need independent releases, ownership or data policies. No new Python service, vector database, model or runtime dependency on a subscription.

**Pilot.** Ship three Module 3 topics, nine reviewed questions, three interactive examples, a private instructor view and a separately switchable live vote. Expand coverage after a classroom rehearsal. Do not remove LeafLens or change the Module 4 assignment in this work.

### Jump to the work

[1. Topics and interactive examples](#phase-1-topic-registry-references-and-interactive-examples) · [2. Feedback](#phase-2-feedback-on-a-slide-or-tutor-answer) · [3. Revision queue and sync](#phase-3-my-revision-and-optional-sync) · [4. Quiz](#phase-4-reviewed-quiz-and-retest) · [5A. Instructor dashboard](#phase-5a-confusion-radar) · [5B. Live voting](#phase-5b-live-classroom-voting) · [Release checks](#verification-release-and-rollback)

**First working demo for review.** Open checkout, choose Still confused, try the timeline and save the topic. Move to another slide and reopen My Revision. Return to checkout and answer Q1. Show the same workflow with networking disabled. Next demonstrate the synced instructor summary and the break vote with two roles. Keep each step usable if the following phase is disabled.

### How to start

Read [AGENTS.md](../AGENTS.md) and [the Worker conventions](../worker/README.md). First confirm the branch contains the tutor changes. The local review found the Worker and some decks untracked and the slide runtime modified. Share the baseline privately with the implementer if needed. Check what Git actually tracks, exclude credentials, roster files and local caches, and keep pre-existing changes separate. Work in small reviewable changes on a branch. A push to main triggers the [Pages deployment](../.github/workflows/pages.yml). Worker deployment is separate.

1. Capture existing tutor behavior with mocked transports before touching the shared UI.
2. Implement the five phases below in order. The polls work in phase 5 can proceed independently after the authenticated classroom boundary exists.
3. Each change must include tests, flags, a disable path and a short verification record. Do not deploy from this handoff alone.

## Constraints that apply to every phase

- **Zero added AI usage.** No extra calls to /ask, the AI binding, decision router, repo retriever, reranker, embeddings, provider clients, AI Gateway, web search or quota gate. Do not extend the router prompt or tutor response. No AI during builds, quiz creation in the app, link lookup, analytics or tests. Existing explicit tutor submissions retain their normal costs. Worker requests and storage still have costs. Measure them separately.
- **No dependency on tutor success.** A learner can use Revision even with an empty AI allowance, absent Worker URL, closed tutor, failed answer, or no network. Live voting and cross-device sync require connectivity. Opening Revision must not call toggleAiPanel, which currently refreshes quota. Do not poll for learning state on page load.
- **Keep tutor semantics.** Leave /ask, /quota, authentication, routing order, prompts, shared answer cache, provider fallback, daily limits and existing presets intact. Never place personalized state in a shared reply. Use a sibling control outside slide main so revision content cannot enter getActiveSlideContext or alter exported slides. Avoid a document-wide observer. Make the extension fail independently.
- **Teaching rule.** A question indicates curiosity. Only explicit feedback means “Still confused.” A wrong response is evidence about that item. Keep these measures separate. No mastery scores, rankings, attendance judgments, grading of prose or automatic labels for students.
- **Privacy default.** Local practice without an account. Ask before syncing learning activity and clearly say what the instructor sees. Send only allowlisted IDs and choices. Never retain tutor questions, answers, free text, LMS IDs, tokens, or IP addresses in learning records or analytics logs. Poll votes are a separate purpose with separate storage. A learner may vote without syncing their revision history.
- **Safe defaults.** New build flags for revision content, tutor feedback, quizzes and live controls. Independent server switches for learning sync, instructor analytics and polls. Default all off. No storage or network activity from disabled features. Missing configuration hides only the unavailable option. Test new pages with an old Worker and old pages with the new Worker.

## Integration map

| Current seam | Proposed change |
|---|---|
| [Deck build](../scripts/build-all.ts) and [HTML builder](../src/build.ts) | Pass the published deck slug explicitly, validate the registry and embed only the necessary local records. Support standalone builds without a registry. Keep dist generated. |
| [Runtime](../src/runtime.ts) | Reuse slide navigation and current context through a narrow adapter. Capture deck and slide at submission, before any await. Add an optional after-render hook for successful fresh and cached answers. Never re-read the active slide to attribute a delayed answer. |
| [Theme](../src/theme.css) | Scope styles under a learning root and use existing theme variables. Keep both drawers, slide keys, focus, notes and exports usable. |
| [HTTP router](../worker/src/service/http/http-router.ts) and [composition](../worker/src/service/composition/service-container.ts) | Register learning and poll controllers with separate services. Follow existing DTO, Valibot parser, handler interface, implementation, persistence adapter and problem-details pattern. Keep new routes independent of tutor clients. |
| [Access control](../worker/src/business-logic/security/access-control.service.ts) | For synced learning and voting require active roster authorization. Derive the student key and cohort server-side. PIN and open sessions get local practice only. Never authorize a presenter by a learner token. |
| [Current ask handler](../worker/src/business-logic/handlers/tutor/ask/ask-tutor.command-handler.ts) | Reference only. Cache hits return before routing. Recording events in the provider or router would miss them. Do not put analytics here. |

Proposed directories are learning/content/, learning/schema/, src/learning/, worker/src/…/learning/ within each existing layer, and instructor/ for a local presenter tool outside dist. The current build transpiles individual files without bundling imports. Bundle only the new browser entry into a self-contained script with no external imports, or inject a single isolated closure. Do not replace the tutor build pipeline. Escape inline JSON including less-than characters, render content with textContent and never execute text from the tutor, students or poll author.

## Phase 1. Topic registry, references and interactive examples

**Goal.** Resolve the same concept across different slides without guessing from titles. A learner can open a trusted explanation even if the tutor is unavailable.

| Topic ID | Deck slug and slide IDs | Student action | Python file relative to ned-ai-bootcamp |
|---|---|---|---|
| m03.timing | module-03-day-1 / checkout, practice-three | Decide which facts are known at checkout | week3/day1/01_ml_foundations/03_mini_leakage_detective.py |
| m03.split | module-03-day-1 / split-rules, split-code | Allocate 20 orders to training, validation and test | week3/day1/01_ml_foundations/02_splits_baselines_and_leakage.py |
| m03.preprocessing | module-03-day-2 / missing-hours | Fill a missing study time with a training median | week3/day2/05_features_pipelines_and_tuning/01_imputing_encoding_scaling.py |

Verify against [Day 1](../decks/module-03-day-1.ts) and [Day 2 chapter five](../decks/day2-chapter-five.ts). The content contract below is illustrative. Keep display strings editable without changing IDs.

~~~json
{
  "schemaVersion": 1,
  "contentVersion": "m03-v1",
  "topicId": "m03.timing",
  "title": "What can we know at checkout?",
  "slides": [
    {"deck": "module-03-day-1", "id": "checkout", "primary": true},
    {"deck": "module-03-day-1", "id": "practice-three", "primary": false}
  ],
  "prerequisites": [],
  "summary": "Use only facts available when the prediction is made.",
  "practiceMinutes": 4,
  "widgetId": "checkout-timeline",
  "resourceIds": ["timing-code", "timing-playground"],
  "questionIds": ["Q1", "Q4", "R1"]
}
~~~

- Validate unique stable IDs, one primary slide per topic, existing targets, acyclic prerequisites, version consistency, supported widget IDs and resolvable quiz/resource IDs at build time. Key by deck slug plus slide ID. An overview or slide with several topics offers a picker. Unmapped slides offer manual selection or hide topic actions. Never silently assign the whole chapter.
- Each resource has id, kind, label, whatToLookFor, locator, offline summary, estimated minutes, review status and review date. Show a compact **Go deeper** card with a slide, an exact Python example and a guided activity. Offer an optional reviewed external primary source after those. Separate “Recommended reading” from model citations. Do not imply the model used a supplied reference.
- For example, link [Leakage Detective](https://github.com/ZafarAli110/ned-ai-bootcamp/blob/main/week3/day1/01_ml_foundations/03_mini_leakage_detective.py) with “Find actual_prep_mins. Could the customer know it before paying?” The companion ML playground README lists playground/ml/index.html#foundations-7 and #features. Verify the hosted base and actual navigation before publishing. Use a configured allowlist of hosts and safe relative paths. Do not turn arbitrary model text into links. No automatic remote fetches. Label network-only resources, include an offline worked example and provide a useful fallback if a target is missing.
- Within the deck use goTo. Across decks resolve the relative sibling index.html plus fragment under the Pages project path. Test opening the exact slide after runtime initialization and restoring the learner's position on return. A single downloaded HTML file must still work if sibling files are absent. Keep printed and PDF content unchanged.

### Interactive response cards

Beneath a successful tutor message and in My Revision show **Try it**. This opens a curated local widget associated with the selected topic, independent of the answer text. Show a prediction before revealing the result. Each widget has Reset, an explanation, a static fallback and an optional link to the full playground.

| Widget | Initial question | Change and expected result |
|---|---|---|
| checkout-timeline | Customer is paying. Can we use estimated prep time, actual prep time and distance? | Select fields, then reveal the timeline. Actual prep becomes known after cooking. Changing the display time does not make it valid for the original checkout prediction. |
| split-orders | With 20 orders and a 60% / 20% / 20% split, how many are in each group? | Reveal 12 / 4 / 4 labeled rows. Move one order between training and validation. Preserve 20 total and keep the four test rows locked. |
| training-median | Training hours are 2, 5 and 8. What replaces a blank in the next batch? | Reveal 5 hours. Change an observed new-batch value from 7 to 20. The fitted median stays 5. Explain why. |

Do not run generated JavaScript, Python, HTML or iframes. A static text answer must survive a widget error. Support keyboard operation, visible focus, screen-reader labels, reduced motion, 375 px and desktop, and light and dark AA contrast. Escape closes the inner card first. Arrow keys in a control must not advance slides.

**Exit test.** Three topics open the expected slides, code and working examples. All three examples produce the specified values offline. Invalid mappings fail the build with the offending ID. With flags off the original deck works unchanged.

## Phase 2. Feedback on a slide or tutor answer

1. Add a small independent **Revision** control beside the tutor launch control. Inside it show the topic name, Change topic, Got it, Still confused, Save for revision, Try it and Go deeper. Enable Test myself when phase 4 is available.
2. Attach the same actions as a sibling below successful tutor answers including cache hits. Skip errors, sign-in prompts, copy notifications and off-topic redirects. Do not scrape message HTML. Use the submitted slide snapshot. The existing automatic busy retry can re-read the active slide. If the context changed, require topic confirmation for that response instead of changing the tutor retry contract.
3. Got it and Still confused replace each other. Save is an independent toggle. An undo produces a new state, never another copy of a bookmark. Got it cannot erase quiz results. Changing the suggested topic affects that card only. A retry of a write must reuse its event ID.
4. Maintain a local state reducer first. No automatic recording merely because someone opened a slide or asked a question. The dashboard must describe explicit feedback, not total question traffic. If a later release needs question counts, add a separately consented, text-free metric.
5. Keep learning UI isolated on account changes. Clear private panels, in-memory drafts, pending writes and any personal cards on sign-out. Avoid leaving old controls attached to messages for the next student. Treat existing tutor transcript cleanup as a separate reviewable fix. Do not rewrite existing tutor history as part of learning analytics.

**Exit test.** A cached answer, fresh answer and offline slide all support the same local actions. Changing slides during a delayed response preserves correct attribution. Repeated Save clicks, two tabs and undo yield the expected final state. Opening feedback never submits a question.

## Phase 3. My Revision and optional sync

**Learner flow.** Open My Revision from any deck. Show a list of topics with the reason each is present, estimated practice time, source slide, worked example, exercise and next check. Allow filtering by module and removing a bookmark. Offer a five-minute session that opens the first appropriate activity. End with a fresh check. Empty state offers a diagnostic, not a claim that the learner has mastered the course.

**Deterministic ordering.** First show topics with both an unresolved confusion flag and a missed check, then a missed check alone, then explicit confusion, then saved topics. Within a group use most recent relevant action then topic ID for stability. Collapse duplicate topics, show all reasons, and sum practice time once per topic. A later correct retest for a topic clears the missed-check reminder only. An independent bookmark or confusion flag remains until changed. Preserve original and retest counts separately. A wrong retest keeps the reminder open. A learner may dismiss a reminder without falsifying their record. Never use dwell time, speed or AI confidence to infer mastery.

**Local mode.** Default to memory on a shared browser. Offer “Remember on this device” with an explicit clear button for local-only use. Use a versioned namespace outside tutor keys, never raw trainee IDs. Disable persistence gracefully if storage is blocked. Do not silently merge guest activity into a signed-in account. Explain that a standalone file may only have session history. For synced users clear local views on sign-out and discard late responses for the old account.

**Sync mode.** Explicit opt-in for roster members. Use active session authorization and cohort membership on every request. No dependence on a client-supplied student ID, poll choice count or cohort. Check current roster cohort, including after reassignment. If identity is unavailable, keep local practice. Show saving, saved, local only and retry states. On 401 stop syncing, do not sign the tutor out. On temporary failure keep working locally and offer manual retry. Do not repeatedly replay events from stale sessions. Give each topic a server revision. Reject stale updates with a conflict and offer refresh, preserving the student's unsaved choice. Never retry the AI request to repair a learning write.

### Persistence and API contract

Propose a separate SQLite-backed LearningRoom Durable Object, one per cohort, with its own binding and additive migration. It persists across UTC days. Do not add records to daily class quota objects or auth-pins. Keep one source of truth for each topic state. Use typed persistence interfaces so tests can run against in-memory SQLite. Keep content in versioned static JSON at build time and bundle a validated scoring subset into the Worker. Do not require a sibling repo at deploy time.

| Table | Minimum data and constraints |
|---|---|
| learner_topics | Primary key learnerKey plus topicId. Store feedback, saved, last revision, updatedAt and optional dismissed reminder version. Derive learnerKey server-side from the active roster key scoped to this feature and cohort. |
| learning_events | Unique learnerKey plus eventId, normalized payload fingerprint, topic, deck, slide, kind, state, server timestamp. No arbitrary strings. Index topic and time. |
| quiz_attempts | Unique learnerKey plus attemptId and questionId, item version, stage, choice ID, computed correctness and submittedAt. Keep first attempt identifiable. |
| sync_preferences | Opt-in version, timestamp and withdrawal. Delete synced records on request. Do not send event data before agreement. |

Proposed limits for the pilot are 30 days for detailed activity, current summaries and outcomes through cohort end plus 30 days, and a manual reset. Confirm with the course owner before enabling sync. Implement scheduled deletion and test it with a fake clock. Provide a local clear function, server deletion and sync withdrawal. Exclude identifiers, tokens, choice values and request bodies from logging. Use private no-store responses, bounded payloads, independent rate limits, existing allowed-origin checks and typed problem details. Return 503 on missing bindings with no effect on the tutor.

| Route under /learning | Contract |
|---|---|
| POST /preferences | Explicit opt-in or withdrawal. Withdrawal stops writes. |
| POST /events | Receive the event below. Validate topic and slide against the manifest. Apply event and state update atomically. Same ID and payload returns the original result. Same ID with changed payload is a conflict. |
| GET /progress | Return only the current learner's states, outcomes and revisions. Use one shared pure ranking function locally for My Revision. Avoid a second network request for recommendations. |
| DELETE /progress | Clear this learner's records, revoke sync, cancel local retries and confirm deletion. |
| POST /quiz/submit | Accept attemptId, questionId, version and optionId. Compute the result from the reviewed bank. Never trust a submitted score. |

~~~json
{
  "eventId": "08b2de53-5549-471c-8657-758530cd2805",
  "contentVersion": "m03-v1",
  "expectedRevision": 2,
  "deck": "module-03-day-1",
  "slideId": "split-code",
  "topicId": "m03.split",
  "kind": "feedback",
  "value": "confused"
}
~~~

Use a strict union for feedback values understood, confused and clear, and for bookmark values true or false. Reject unknown fields. For an explicit cross-topic correction validate the selected topic independently and mark the source as manual. Support event origin without a slide for a dashboard action. Enforce server time and a server-side content allowlist.

**Exit test.** A saved topic survives a day change for an opted-in roster member. A second device receives the same state. A guest, another student or an old cohort cannot retrieve it. Turning off sync leaves local practice and the tutor working.

## Phase 4. Reviewed quiz and retest

**Content handoff.** The bootcamp workspace contains a draft in .ai-plan/revisionai/quiz.csv. It is a local planning file. Use the [portable draft question bank](revisionai-quiz-draft.json) included with this handoff and move reviewed records into learning/content/ before release. The slides repository ignores CSVs. Treat drafts as practice content requiring trainer review. Map timing, split and preprocessing to the three topic IDs above. Use the local answer key and reviewed explanations, with no generative calls. If AI is ever used to draft future items, keep that editorial activity outside builds and outside the product.

| Topic | Diagnostic | Fresh retest |
|---|---|---|
| Checkout timing | Q1 and Q4 | R1, parcel dispatch |
| Model selection | Q2 and Q5 | R2, final evaluation |
| Fitted preprocessing | Q3 and Q6 | R3, median distance |

- Store questionId, version, topicId, stage, prompt, options with stable IDs, correctOptionId, explanation, resourceId and review status. Validate one answer, distinct options, no duplicate IDs, known resource, no repeated retest prompts. Reject unreviewed records from the release bundle. Version changes must not rewrite historical scores.
- **Test myself** presents one diagnostic for the current topic. **Start diagnostic** presents all six, one at a time. Wait for an explicit submission. Before that point, do not reveal the answer in the visible UI, accessible labels or open hints. Let a learner skip. Show skipped separately. Avoid highlighting what the tutor may have implied as the right answer.
- Show the selected option, correct choice, explanation and relevant interaction after submission. Count first attempts only for the initial report. Example with all six answered, 2/2, 1/2 and 1/2 gives 4/6. A skipped item is not a wrong answer. For five attempted display “4 correct of 5 attempted, 1 skipped.” Repeating Q2 cannot improve the initial report.
- Retests follow revision. Show first attempt and retest side by side. After a retest, label repeats as practice. A perfect result on one follow-up does not establish mastery.
- This is low-stakes practice. Offline answer keys are visible in the downloaded contents. Use server-derived results for synced summaries. If the server has a different content version, return an explicit version error and keep local practice available. No high-stakes grading claims.

**Exit test.** All nine keys match the reviewed explanations. Tests cover perfect, mixed, skipped, duplicate, offline and stale-version submissions, retest ordering and ties. No tutor request occurs, including on incorrect answers.

## Phase 5A. Confusion Radar

Run the presenter interface as a separate instructor-only local Bun tool outside the public Pages output. A local server bound to loopback reads the instructor credential from its environment and proxies only a narrow allowlist of dashboard and poll commands to a fixed Worker origin. Require a protected local session, same-origin checks and request forgery protection. Keep credentials out of browser JavaScript, local storage, QR codes, URLs, recordings and dist. Use a separate scoped instructor credential for allowed cohorts and actions. Do not grant PIN or roster administration to the presenter. Reuse the existing server-side authorization pattern, not a public admin token field. Fail closed on missing auth.

**GET /admin/learning/summary** accepts an authorized cohort, module and bounded time window. Return aggregates only. Default to today's class in Asia/Karachi, storing timestamps in UTC. Show last refresh, synced participation, module and filter. Use explicit refresh or modest polling only while the dashboard is visible. Include a presenter-safe projection with no identifiers or private controls.

| Metric | Definition |
|---|---|
| Participants | Distinct opted-in roster members with an event or attempt in the window. Excludes local-only users. |
| Still confused | Distinct members whose latest explicit feedback for a topic in the window is confused. Switching to Got it removes them from that count. |
| Saved | Distinct participants with an active bookmark on the topic. Count each once. |
| Diagnostic results | First response per participant per item version. Show correct and attempted item counts. Retests are separate. |
| Suggested revisit | Rank by distinct unresolved confusion, then distinct learners who missed an initial item. Show reasons and direct slide links. Never combine overlapping groups by addition. |

Pilot privacy default is suppression below five distinct contributors per topic. Hide small cells and complementary values that would reveal them. Do not expose records or drill-downs by person. Suppress rankings when data is insufficient. Label counts as participating learners only. A low number of responses is not evidence of understanding.

**Acceptance fixture.** Twelve learners consent. Eight mark split confusing, two of those later mark Got it, six participants also save it. The internal unresolved count is six regardless of bookmark overlap. Display it only when complementary groups cannot be inferred. The remaining feedback breakdown is suppressed where necessary. A learner who retries the same wrong question three times contributes one initial attempt. A second cohort sees none of these counts.

## Phase 5B. Live classroom voting

**First demonstration.** The instructor opens Live poll, selects the **Break now?** template, sets 45 seconds and presses Start. Project the join instruction and a countdown. Students open **Live** on any deck and tap one option. Late arrivals can join while open. Show only the participation count during voting. Once closed, the instructor presses Reveal to project the results.

| Break now or finish the example first? | Example votes | Share of votes |
|---|---:|---:|
| Break now | 31 | 62% |
| Finish this example first | 14 | 28% |
| Either works for me | 5 | 10% |

Show “50 votes received.” Do not count silent students as votes or change the timetable automatically. The instructor makes the call. The projected view must never show who voted for which option. Explain to students that the system uses a temporary participant key to prevent duplicate ballots. Do not promise cryptographic anonymity.

**Other presets.** Pace check with Slower, About right and Faster. Quick check with Repeat, Another example and Move on. Prediction poll with a reviewed question before a worked example. A custom question can have two to five plain-text options. Cap prompts at 180 characters and choices at 60. Reject blank and duplicate labels. No student free text. Do not save break preferences, poll answers or pace votes in revision profiles, assessment results or attendance records.

### Flow and boundaries

1. Use one active poll per cohort with an unguessable poll ID. The instructor chooses a cohort and a 15 to 180 second duration. Show a short join link or a locally generated QR code pointing to the trusted slides site with a public poll identifier only. A link cannot grant access. No third-party QR service. Direct **Live** nav works without a camera.
2. For the first release require the existing active roster session to vote. No additional tutor question or account creation. If the class uses only a shared PIN, clearly label the roster requirement and allow a show-of-hands fallback. A separate future guest mode could count devices, not unique students. Never treat an IP address as an individual ballot.
3. Persist the poll in a separate PollRoom Durable Object per cohort, independent of daily quota and learning data. State transitions are draft → open → closed → revealed, with cancel allowed before reveal. Only one poll may open at once. Use server time for closesAt, enforce expiry on every read and write, and schedule closure and cleanup. Handle refresh and instructor disconnect. No further votes after closing. Re-running creates a new poll ID.
4. Derive a different opaque voter key per poll on the server using the authorized identity and a dedicated secret. Persist only poll ID, scoped voter key, choice ID and revision. Enforce a unique poll plus voter constraint. One ballot per voter. Allow a replacement before close. Use atomic writes, a request ID and expected revision to prevent double counts and stale retries. Repeating a request returns the same receipt. Never include voter keys in public results.
5. While open, students see the countdown, their own choice, a receipt and the option to change. No choice distribution until Reveal. A vote is “received” only after acknowledgement. On timeout check current status before retry. When offline show “Vote not confirmed.” Never queue offline votes for later. At the deadline disable voting. If nobody voted, display “No votes received.” Calculate percentages from valid ballots and show equal totals as a tie.
6. Suppress public breakdowns for polls with fewer than five participants. Never expose individual ballots through instructor endpoints. Delete vote rows on reveal or cancellation after finalizing totals, with a hard cleanup after 24 hours even for abandoned polls. Expire poll summaries after 24 hours by default. Keep logs free of choice and identity pairs.

| Proposed route | Caller and behavior |
|---|---|
| POST /admin/polls | Authorized instructor creates a draft in a permitted cohort. |
| POST /admin/polls/:id/action | Start, close, reveal or cancel with version check. Reject invalid transitions. |
| GET /admin/polls/:id | Instructor receives status, server time, total participation and aggregate results after close. |
| GET /polls/current | Roster member sees their cohort's current prompt, deadline, own receipt and allowed results. No arbitrary cohort lookup. |
| POST /polls/:id/vote | Submit choiceId, requestId and expectedRevision. Reject another cohort, invalid choices, stale writes and closed polls. |

**Traffic budget.** Start with manual discovery when the learner opens Live. The presenter refreshes every two seconds while open. Students fetch on entry, vote, and check results at close. If waiting for reveal, refresh every five seconds with jitter for up to 30 seconds and then offer Refresh. Stop when hidden, closed and revealed, cancelled, offline or unmounted. Do not add a timer to every deck. For 80 learners, a 45-second poll with one entry, one vote, one close check each and 23 presenter reads uses about 263 requests before auth, retries, control requests and any reveal wait. Six extra reads each would add 480. Measure requests, storage operations and latency in staging before scaling. No AI calls. Avoid WebSockets until a measured need for push delivery.

**Rehearsal.** Simulate 80 concurrent participants with local fake identities. Include network retries, a change of vote, refresh, simultaneous close, late votes, a different cohort, a tie and zero responses. Assert totals equal accepted unique ballots. Rehearse with two phones and one projector plus at least three simulated voters to meet the five-vote display threshold. If connectivity fails, close the poll and use hands. Do not block slide navigation.

## Verification, release and rollback

### Automated gates

- Establish the current baseline before changes. Run the repository commands below. The current check:all script does not explicitly list every deck. Check all affected generated decks individually too. Use mocked services and block live AI traffic during browser tests.
- Add a Worker test double that fails if any learning or poll route touches the quota gate, router, AI binding, provider, search, retrieval or tutor cache. Run a mixed session and compare provider calls, quota deltas and /ask payloads against the same explicit tutor question sequence with flags off. Learning-only usage must add exactly zero AI requests. Do not infer this from the student badge alone.
- Regression cases include cached preset, fresh answer, off-topic redirect, sign-in, sign-out, PIN fallback, rate limit, automatic busy retry, unavailable Worker and provider failure. Verify local practice still works after a 429. A failed sync must not affect the next /ask.
- Test strict DTOs, authorization, data deletion, migration and concurrency with real in-memory SQLite and a controlled clock. Verify no instructor secrets, private records or roster files are in dist. Verify teacher view authorization independently of CORS.
- Check desktop and 375 px layouts in both themes, focus order, keyboard controls, long answers and screen-reader announcements. Smoke test file URLs, local HTTP, deployed subpath navigation, refresh and offline reload of a downloaded deck. Inspect all changed slides, notes, code contrast and print output. Record limitations and measured performance.

~~~sh
bun run typecheck
bun run check
bun run check:all
bun src/check.ts dist/module-03-day-2/index.html
bun src/check.ts dist/module-04-day-1/index.html
bun src/check.ts dist/module-04-day-2/index.html
(cd worker && bun run gate)
~~~

### Merge and rollout order

| Change | Deliverable | Stop condition |
|---|---|---|
| 0 | Baseline tests and disabled switches | Existing tutor behavior cannot be reproduced locally |
| 1 | Registry, references and three local widgets | Broken link, changed slide text or lost keyboard navigation |
| 2 | Independent Revision control and answer feedback | Wrong attribution, extra AI call or tutor regression |
| 3 | Local queue, optional sync, schema and cleanup | Cross-account visibility or duplicate writes |
| 4 | Reviewed diagnostic and retest | Wrong score, leaked retest during diagnostic or stale content mismatch |
| 5A | Instructor summary | Personal data, misleading denominator or unauthorized access |
| 5B | Break poll, pace check and projection | Incorrect counts, late vote accepted or unbounded refresh traffic |

Deploy backward-compatible Worker routes disabled first, then the static pilot build. Enable a test cohort and one module before expanding. Keep public Pages and Worker releases independently reversible. If any learning issue appears, disable its server switch, disable the browser feature in the next static build and restore the last known good Pages artifact when necessary. Old downloaded copies must tolerate unavailable endpoints. Preserve unrelated tutor bindings, migrations, cache and data. Never roll back by dropping student records. Confirm retention jobs still run.

**Definition of done.** Provide the changed file list, fixture and content checks, browser screenshots for both themes, poll rehearsal totals, observed request counts with AI delta zero, and exact disable steps. Document any checks not run. Hand the trainer a one-page guide covering how to open My Revision, start a break vote, reveal results, read the denominators and clear local progress.

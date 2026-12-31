# NED AI Tutor · System architecture

**PSEB / NED University AI Engineering Bootcamp** · Production snapshot, 22 December 2026

The tutor lives inside the course slides. A student can ask about the current slide, switch to another bootcamp topic, or work through an assignment. The browser remembers the conversation. A Cloudflare Worker checks access, finds relevant course material and decides whether a prepared explanation or an AI model should answer.

## 01 · System map

```text
Course team
  ├─ Slides repo → Bun build → GitHub Actions → GitHub Pages
  └─ Lessons, labs and projects → Course index → Cloudflare Vectorize
                                      ↓ bundled text       ↓ matches
Student browser  ⇄  Cloudflare Worker  ⇄  Workers AI + Vectorize
                         │
                         ├─ TutorGate → SQLite access and usage records
                         ├─ Edge cache → reusable slide answers
                         ├─ Model clients → Google, Groq, Cloudflare, OpenRouter
                         └─ Observability → events, invocation logs and traces
```

| Production snapshot | What it means |
|---|---|
| 3 published modules · 16 mini-projects | Published lessons and guided practice form the teaching scope. |
| 117 indexed repository files | Code and lab material complement the slides. |
| 568 vectors · 384 numbers each | The searchable collection also includes slides, guides and project passages. |
| 200 fresh answers per student per UTC day | A usage ceiling. The class also shares a 15,000-answer ceiling and provider limits. |
| Logs and traces enabled | Operational records persist in Cloudflare. Separate classroom analytics are disabled. |

**A student journey.** On a Git and FastAPI slide, a student asks “What is EDA?” The tutor compares five delivery times. Steps calculates the median and mean. Python demonstrates the same data in code. This slide explicitly returns to Git and FastAPI.

[Open the slides](https://zafarali110.github.io/ned-ai-bootcamp-slides/) · [Slides and Worker source](https://github.com/ZafarAli110/ned-ai-bootcamp-slides) · [Course code](https://github.com/ZafarAli110/ned-ai-bootcamp)

---

## 02 · Browser and access

**Delivery.** TypeScript describes each deck. Bun builds self-contained HTML with styles, navigation, presenter notes and the tutor panel. GitHub Pages serves the course landing page and decks. Downloaded decks can display slides offline. Online sign-in and generated replies require the Worker.

**Student experience.** Chat uses the current deck, slide title, identifier and visible lesson text. History reopens saved conversations. Guide provides course explanations and lab help. Revision supports practice, diagnostics and a review queue. The renderer handles Markdown, code blocks, ordered steps and KaTeX mathematics in live and saved replies.

### Two ways to sign in

| Path | What happens |
|---|---|
| LMS Trainee ID | An administrator syncs the roster. The Worker normalizes the submitted ID, checks a keyed digest against active enrollment and issues a signed session token. Later requests check the token and active status. This verifies roster membership without an LMS password challenge. |
| Guest PIN | An authorized instructor issues a shared or single-device PIN. The default lifetime is 12 hours. The Worker checks the PIN hash, expiry and device binding where applicable. Guest credentials use browser session storage. |

**Administration.** The CLI command `bun run guest-pin` displays the new PIN once. Use `bun run guest-pin --list` for issued records. The instructor’s Mac reads an issuer credential from Keychain. Cloudflare checks it server-side. The scoped credential can issue and list PINs. Roster changes and revocation require separate authority. The public source contains the client code. Possessing that code grants no issuer permission.

### What stays on the device

Student history saves by default and can be disabled in History. The browser uses local storage, with PBKDF2 key derivation and AES-GCM encryption for saved chat payloads. History is scoped to the tutor endpoint, cohort and trainee. Sign-in state and identifying storage keys also reside in the browser. Students on shared computers should disable saving, clear saved chats and sign out.

A guest does not get the same persistent student archive. The browser still sends relevant recent turns to the Worker to answer follow-ups. A provider may process those turns along with the current question.

---

## 03 · How a question becomes a lesson

**1. Validate the request.** The Worker checks the browser origin, validates the request body with Valibot and resolves the student session or guest PIN. The HTTP layer passes a typed request to the tutor handler. Business rules are separate from storage, model clients and HTTP responses.

**2. Resolve the topic.** The Worker looks for a named subject, a project, a correction or a follow-up. Explain, Steps, Pitfalls, Visualize and Python continue the conversation when history exists. This slide starts from the visible slide. A project selection supplies its own assignment context.

**3. Check for a prepared response.** Catch-up plans, the introductory EDA lesson and supported mini-project hints can return directly. The tutor can help a late starter plan missed modules without calling a generation model. Custom examples and open questions can take the model route.

**4. Reuse safe answers.** Only recognized, context-free presets qualify for the shared edge cache. Its configured lifetime is 24 hours. Concurrent identical requests can share work. Personal questions and follow-ups bypass this cache. A cache hit does not consume a fresh answer.

**5. Classify the question.** Rules and IBM Granite 4.0 H Micro on Workers AI help identify concepts, mathematics, debugging, requests for complete homework and unrelated questions. The router chooses easy, medium or complex handling. Rules provide a fallback if classification fails. Off-topic redirects release the reserved answer.

**6. Teach in small steps.** The prompt asks for beginner language, concrete examples and checks for understanding. Project guidance uses the relevant specification and starter files. For NextWatch, a useful first step is to inspect the input columns and predict what one row means. The tutor can then ask for the student’s attempt before moving on. Mini-project safeguards can replace a large generated implementation with a hint. These checks cannot guarantee that every generated reply withholds every solution.

### Worked example from the EDA guide

Five delivery times are 20, 25, 20, 30 and 90 minutes. Sorting gives 20, 20, **25**, 30, 90. The middle wait is 25 minutes. Adding the times gives 185 minutes. Dividing by five gives a mean of **37 minutes**. The lesson asks students to check the 90-minute delivery before changing it. A real delay and a recording error require different actions.

---

## 04 · The decision model

**IBM Granite 4.0 H Micro** runs on Cloudflare Workers AI as `@cf/ibm-granite/granite-4.0-h-micro`. Its job is to classify a question. The Worker uses that classification to choose a teaching approach, a reply budget and a sequence of eligible answer models.

### When does Granite run?

1. **Skip unnecessary calls.** Prepared course replies and cache hits can finish before classification. The router recognizes fixed prompts and obvious error traces directly. A traceback takes the complex debugging route.
2. **Protect familiar course questions.** For recognized bootcamp terms the router can apply local rules immediately. This reduces the risk that a short technical question gets dismissed as unrelated.
3. **Classify ambiguous wording.** The Worker sends Granite the question and the resolved topic, falling back to the slide title. It requests at most 40 output tokens and waits up to 4.5 seconds. A missing service, timeout, invalid JSON or unknown classification triggers the rule-based fallback.

### What comes back?

An illustrative decision for a debugging question looks like this.

```json
{"tier":"complex","intent":"code_debug"}
```

| Field | Allowed values and consequences |
|---|---|
| Difficulty | `easy`, `medium`, `complex`. Complex questions receive the detailed answer budget. |
| Intent | `concept`, `code_debug`, `math`, `homework_fishing`, `off_topic`. The last two identify requests for a finished assignment and unrelated requests. |
| Decision source | The Worker adds `fast_path`, `granite_micro` or `rule_fallback` for production diagnostics. This is separate from the model that writes the answer. |

**Correction example.** A student says “I meant neural networks” while a data leakage slide is open. If the conversation resolver identifies a correction with a topic, the handler can override an off-topic classification and continue as a medium concept question. Math and debugging receive detailed handling even when the classifier initially rates them easy.

[Decision router](https://github.com/ZafarAli110/ned-ai-bootcamp-slides/blob/7ff878f/worker/src/rest-clients/routing/hybrid-decision-router.client.ts) · [Provider order](https://github.com/ZafarAli110/ned-ai-bootcamp-slides/blob/7ff878f/worker/src/business-logic/policies/provider-cascade.policy.ts)

---

## 05 · Hybrid search and evidence

Retrieval-augmented generation (RAG) means finding relevant course passages before asking a model to explain something. It lets the tutor use the bootcamp’s actual files while still explaining concepts beyond the current slide.

### Preparing the collection

1. Build indexes from published slides, repository examples, labs, project specifications, mini-projects and guide entries. Filter instructor-solution paths and recognizable trainee IDs and email addresses from indexed snippets.
2. Combine each title and snippet into a passage of up to 1,400 characters. Derive an identifier from its path and content so changed text gets a different identifier.
3. Workers AI runs BGE Small English v1.5 to turn each passage into 384 numbers called an embedding. The indexing script prepares batches of 24 for Vectorize. The database holds passage identifiers and vectors. The Worker bundle holds the readable course text.

### Searching during a conversation

| Stage | Operation |
|---|---|
| Exact wording | Keyword search finds names, code identifiers, slide titles and other literal matches. |
| Similar meaning | Embed up to 1,000 characters of the lookup. Request ten Vectorize neighbors. Keep scores of at least 0.65 with a current passage ID. |
| Merge | Reciprocal rank fusion gives each result a vote based on its place in each list. A passage found twice receives both votes. |
| Rerank | BGE Reranker Base scores up to ten candidates against the question. The handler requests four results. Keyword matches provide a fallback if semantic services fail. |
| Select | Project-specific material takes priority for assignments. Prompt size determines how many passages fit. The model receives text, not the vectors. |

**Evidence labels.** The Worker checks whether a proposed quote occurs in the selected passage. A matched excerpt supports the quoted words. It does not certify the entire explanation, code or calculation. General AI and uncertain replies should be checked against the linked material. These labels are evidence descriptions, not calibrated probabilities.

**Scope.** Production web search is disabled. The retrieval collection contains course material. Student conversations are not added to the course vector index by this pipeline.

---

## 06 · Model selection and capacity

The live health endpoint identifies Gemini 3.1 Flash Lite as primary. The Worker builds a list of eligible models for each request. The following order comes from the routing policy. A configured route can still be skipped because of eligibility, a missing credential, a budget limit or a temporary outage.

| Request | Preferred sequence, from left to right |
|---|---|
| Standard | Gemini 3.1 Flash Lite → 3.5 Flash Lite → Google Gemma 4 31B → 26B → Groq Qwen 3.8 27B → Cloudflare Gemma 4 26B → Groq GPT-OSS 20B → 120B → OpenRouter Free |
| Complex, math or debugging | Gemini 3.1 → 3.5 → Google Gemma 31B → Qwen 27B → GPT-OSS 120B → Google Gemma 26B → Cloudflare Gemma 26B → GPT-OSS 20B → OpenRouter Free |
| Standard near the daily limit | At 80% usage, the two Gemini routes still lead. Google Gemma 26B and Qwen precede Google Gemma 31B. Complex routing takes precedence. |

**Provider boundaries.** Google routing checks for a Pakistan request location and screens for common identifiers and secret patterns. An optional student allowlist can further restrict access. These checks cannot establish age or consent, or detect every sensitive message. Other eligible providers may still receive the prompt. AI Gateway is enabled. External provider gateway routing is off. Local models, personal Copilot subscriptions and Google Pro credits are outside this production routing policy.

**Dynamic context.** The browser keeps up to 16,000 characters of recent context, roughly 4,000 tokens. The Worker rebuilds each provider’s prompt from the original request. It protects the question and instructions, reduces optional passages and slide text, then fits recent turns. History ceilings are 16,000 characters for Gemini, 3,200 for Groq and 5,600 for other cloud routes. Actual history can be shorter. Standard replies allow 1,024 output tokens and detailed math, debugging or complex replies allow 1,536.

**Capacity and recovery.** TutorGate reserves usage before generation and settles successful answers. Provider attempts have separate budgets because failed calls can still consume capacity. Rate limits and selected outages trigger cooldowns. Eligible routes rejoin automatically. If generation fails, a relevant course excerpt may be returned with an uncertainty label. The browser retries transient failures and offers manual Retry. Free-tier routing cannot guarantee availability or prove account billing status.

---

## 07 · Logs, traces and privacy

**Verified in Cloudflare.** Worker observability, invocation logs, persistent logs and persistent traces were enabled. The configured sampling rate was 100% for both logs and traces. This describes the sampling settings. It does not establish retention duration or guarantee that every record is delivered.

A log records an event. A trace helps follow timing across parts of a request. Invocation records cover Worker executions, including requests that finish before model generation. The application also emits structured JSON events.

| Event | What an operator can investigate |
|---|---|
| `ask_ok` | Provider, model, slide, intent, difficulty, routing source, overflow state, queue time, provider time, total duration, output tokens, cache status, authentication method, question length, source count and a shortened student key. |
| `ask_cache_hit` | A reusable response was available. Cache states include hit, miss, private and unavailable. |
| `ask_provider_fallback` | A model returned an empty reply, hit a quota, timed out or reported an upstream error. Inspect provider, model, error type and duration. |
| `ask_off_topic_redirect` | The tutor redirected a request to the course. |
| `ask_all_providers_failed` | The model chain failed without a usable recovery answer. |
| `request_rejected`, `request_failed`, `unhandled_error` | HTTP failures include status and problem type where available. The error mapper records a request instance and trace ID. Unexpected errors can include an exception message. |

**Example investigation.** If a student reports a slow answer, compare total duration with queue and provider time. Look for a fallback in the same time window. A provider 429 followed by a successful response indicates recovery. A student’s remaining quota alone cannot explain a shared upstream limit.

**Privacy boundary.** The normal success event stores question length and a 12-character key prefix. It omits the question and answer bodies. The prefix can still link events. Infrastructure metadata, exceptions and provider policies are separate considerations. Query-string redaction was off at inspection. Keep credentials and private text out of URLs and prompts. Avoid claiming zero data collection.

**Separate controls.** Tutor feedback, cache analytics, learning sync, learning analytics and live polls were disabled in the deployed bindings. Operational logging remains active independently of those features.

---

## 08 · Engineering and operations

### Services and state

| Component | Responsibility |
|---|---|
| GitHub Pages | Public HTML, browser-side presentation and tutor interface. No provider credentials are required in the page. |
| Cloudflare Worker | HTTP routing, validation, access checks, teaching rules, retrieval, prompt construction, provider calls, evidence checks and structured errors. |
| TutorGate Durable Object | SQLite tables for enrolled student digests, active status, PIN hashes and policy, student and class usage, pending reservations, provider budgets, cooldowns and measured output tokens. |
| LearningRoom and PollRoom | Optional classroom state for synced progress, ratings, classroom lookup counts, polls and ballots. These features have separate switches. |
| Edge cache and Vectorize | Short-lived reusable preset answers and a separate searchable course index. Neither is the student’s personal history archive. |

### Interfaces and release paths

- **Student API.** `POST /auth/student` signs in. `GET /quota` checks access and allowance. `POST /ask` processes questions. `GET /health` reports capabilities and configured services.
- **Administration.** Protected routes under `/admin/pin`, `/admin/pins` and `/admin/roster` separate access management from the student interface. Signing keys, provider credentials and issuer permissions belong on the server or authorized instructor device.
- **Frontend release.** A push to main triggers the Pages workflow. Bun installs locked dependencies and builds the site. GitHub Actions deploys the published artifact.
- **Worker release.** Run the Worker quality gate, deploy the intended Wrangler configuration and inspect the active version and bindings. The Pages workflow does not publish the Worker. Confirm observability after deployment because configurations can differ.
- **Content release.** Regenerate course indexes, review exclusions, update vectors and publish matching Worker text. Verify a known slide, a project question and a follow-up. A matching vector count alone cannot prove freshness.

### Verification and source map

Snapshot based on the [source revision](https://github.com/ZafarAli110/ned-ai-bootcamp-slides/tree/7ff878f), [live health response](https://ned-ai-slides-tutor.zafarali110.workers.dev/health), deployed bindings, Worker observability settings and Vectorize metadata. Model order describes code policy. Individual provider availability, billing and log retention were not audited.

[Browser implementation](https://github.com/ZafarAli110/ned-ai-bootcamp-slides/tree/7ff878f/src) · [Worker implementation](https://github.com/ZafarAli110/ned-ai-bootcamp-slides/tree/7ff878f/worker/src) · [Indexing and administration](https://github.com/ZafarAli110/ned-ai-bootcamp-slides/tree/7ff878f/worker/scripts)

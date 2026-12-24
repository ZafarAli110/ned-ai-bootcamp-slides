# NED AI Bootcamp Slide Tutor Worker

Powers the slide-aware **Ask AI (`Q`)** drawer inside the PSEB / NED University AI Engineering Bootcamp static slide decks.

## Architecture layout

No `domain/`, `common/`, `utils/`, or `helpers/` folders, and no barrel `index.ts` re-exports. Cross-layer imports use `#layer/*` aliases enforced by `oxlint` rules in `.oxlintrc.json`.

```text
worker/src/
  settings/                       # Env bindings & TutorSettings parser (depends on nothing)
  dto/                            # Valibot v.strictObject request schemas + contract response interfaces
  business-logic-abstractions/    # Handler interfaces + Symbol tokens, IClock, exceptions, client ports
  business-logic/                 # One handler per use case (executeAsync), policies, access control, SystemClock
  persistence/
    schema/                       # SQLite table DDL + DB entity row interfaces (tutor-gate.schema.ts)
    durable-objects/              # TutorGate SQLite Durable Object + DO client adapters
    cache/                        # Cloudflare Edge Cache adapter
  rest-clients/                   # Cloudflare AI Gateway, Workers AI, Google Gemma, OpenAI-compat, Router, BGE, Tavily
  service/
    controllers/                  # Thin read/write controllers delegating to handler abstraction interfaces
    problem-details/              # RFC 9457 application/problem+json mapper
    validation/                   # Valibot body parser (strict rejection of unknown fields)
    security/                     # Web Crypto SHA-256, HMAC-SHA256, constant-time session tokens
    observability/                # Structured JSON logger
    cors/                         # Origin allowlist headers
    composition/                  # Dependency wiring container
    http/                         # Thin HTTP router
  test-setup/                     # Shared fixed clock, fake logger, real in-memory bun:sqlite DO helper
  index.ts                        # Cloudflare Worker entrypoint exporting default + TutorGate
```

## Key Standards Enforced

- **Explicit DI & Handler Contracts:** Every handler implements `I*CommandHandler` or `I*QueryHandler` with a single `executeAsync` method. A contract test (`src/business-logic/__test__/every-handler-interface-is-implemented.test.ts`) fails if any handler interface lacks an implementation.
- **DTOs & Validation:** Request bodies are validated with `valibot` `v.strictObject` schemas (unknown fields are rejected with `400`).
- **RFC 9457 Problem Details:** All errors return `application/problem+json` with `type`, `title`, `status`, `detail`, `instance`, `traceId`, `timestamp`, plus UI-compatible `error` and typed extension members.
- **Classroom access** works with an anonymous browser identifier unless a roster or PIN policy is active. Existing LMS sign-in lets one student share an allowance across devices. Treat all identifiers as private. The model receives the teaching prompt without authentication headers or student keys.
## Hybrid course retrieval

The Worker resolves follow-ups against the conversation topic before searching. It combines weighted keyword matches and nearest neighbors from Cloudflare Vectorize using reciprocal rank fusion. Workers AI embeds the question with BGE Small English v1.5. The BGE reranker selects up to four passages before the prompt is resized for the selected model. A quotation must match a selected snippet to appear as evidence.

The release contains 109 mini-project and lab excerpts, 22 project and assignment passages, 117 published repository entries, 237 slide entries, 13 curriculum summaries and 75 guide passages. The curriculum includes later module descriptions. Draft decks, instructor solutions, rosters and chat histories stay out of the database. Vectorize receives 384-dimensional embeddings and content-dependent IDs. The Worker resolves each ID to its own bundled text. It ignores stale IDs and can still search by keyword if embeddings or Vectorize fail.

### Refreshing published course data

Use clean checkouts of both public main branches in sibling directories. Update the published module lists in both index builders only after a new module is public. Run these commands from `worker/` with the free Cloudflare account selected. Set `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` in the environment for the two REST scripts. Never commit them.

```bash
bun install --frozen-lockfile
bun scripts/build-repo-index.ts
bun scripts/build-project-index.ts
bun scripts/build-slides-index.ts
bun fmt src/repo-index.ts src/slides-index.ts src/project-index.ts src/mini-index.ts
bun run gate
# Create once per index. Use a fresh name for a replacement corpus.
bunx --bun wrangler vectorize create ned-slides-course-v1 --dimensions 384 --metric cosine
bun scripts/embed-course.ts
bunx --bun wrangler vectorize upsert ned-slides-course-v1 --file .wrangler/course.ndjson
bunx --bun wrangler vectorize info ned-slides-course-v1
# Wait for vectorCount to match the embedding count before evaluating.
bun scripts/check-hybrid.ts
```

When replacing the index, change the binding and the evaluation script together. Keep the previous index available for rollback. The evaluation uses six synthetic questions with expected source patterns. It checks retrieval, not the correctness of generated answers. Review the returned passages too. Check [Vectorize usage limits](https://developers.cloudflare.com/vectorize/platform/pricing/) and [Workers AI usage](https://developers.cloudflare.com/workers-ai/platform/pricing/) before rebuilding.

## Free classroom routing

Keep Cloudflare and Groq on free plans without paid overage. Use server-side secrets only. The Worker cannot detect a later change to the billing account. The SQLite ledger estimates usage, reserves capacity before calls, respects rate-limit cooldowns and resets with the UTC class day. Provider limits may reset at different times. Never substitute paid keys or enable automatic top-ups.

- Configure `GROQ_API_KEY` for Qwen 27B first. Large conversations over 5,600 history characters prefer Flash Lite when eligible. Each fallback repacks the question, topic, course passages and recent history. Production also uses Cloudflare Gemma and Groq GPT-OSS. Google Gemma remains disabled after repeated 503 responses. With OPENROUTER_FREE_ENABLED=1 and OPENROUTER_API_KEY, the last fallback is openrouter/free with zero price ceilings for input, output and requests. The shared ledger caps attempts at 20 per minute and 50 per UTC day. After a 429 it skips OpenRouter for at least a minute, honors longer Retry-After intervals and automatically tries again on the next eligible fallback. Web search, GitHub, Copilot, Mistral and NVIDIA are outside the cascade. Local rehearsal is isolated.
- Google is disabled by default even if `GEMINI_API_KEY` exists. Set `GOOGLE_FREE_PROJECT_CONFIRMED` to `1` only after confirming that the key belongs to an unbilled project with the expected free models and the class meets provider audience and data requirements. Keep it off for minors or if eligibility is unclear. The tutor makes no use of AI Pro, trial billing or Colab credits.
- A student can use up to 200 fresh answers daily, subject to a shared 15,000-answer ceiling and available upstream capacity. Anonymous limits apply per browser profile. The browser guide, shared cache hits and fallback course excerpts use no student allowance. When live routes fail, the Worker offers a relevant course excerpt when possible or reports unavailability.
- **Course excerpt matched** means a supplied course passage contains the quoted text verbatim. Check the explanation against it. **General AI answer** means there was no verified quote. **Low confidence** flags detected uncertainty. None of these labels establishes correctness.

The verified local production configuration is in ignored `worker/wrangler.tutor.jsonc`. From the worker directory, use `bunx --bun wrangler versions upload -c wrangler.tutor.jsonc` to stage a future release. Recheck plan and key suffixes before rollout. Production allows Gemini 3.5 and 3.1 Flash Lite only after adult professional training consent in Pakistan for this chat. Google may review free-tier inputs. Keep personal information out of questions.

### Capacity rehearsal

From the slides root run `bun worker/scripts/check-tutor-capacity.ts`. The offline simulation spreads 60 students asking 100 or 200 questions each over seven hours. It assumes 30% guide or cache hits, leaving 4,200 or 8,400 requests for fresh answers. It uses estimated tokens, ideal provider availability and no competing users. It does not model latency, account-wide infrastructure limits, retries or burst queues.

| Routes | Daily questions per student | Fresh requests | Sample prompts admitted | Fixed 2,400-token prompts admitted |
| --- | ---: | ---: | ---: | ---: |
| Groq, Cloudflare and OpenRouter | 100 | 4,200 | 534 | 376 |
| Same plus eligible Google free models | 100 | 4,200 | 1,475 | 1,335 |
| Groq, Cloudflare and OpenRouter | 200 | 8,400 | 535 | 375 |
| Same plus eligible Google free models | 200 | 8,400 | 1,479 | 1,340 |

The rest need a fallback. These are estimates of requests admitted by local counters, not measurements of successful live answers. From the slides root run `bun run build:all` then `bun worker/scripts/check-tutor.ts` to exercise the neural-network conversation in Chromium with simulated inference and a real in-memory SQLite gate.

## Quality Gate

```bash
cd worker
bun run gate
```

Runs Bun 1.5's built-in `bun fmt --check src scripts`, `bun lint --no-script src scripts` (enforcing `.oxlintrc.json` layer boundaries natively), `bun check --no-script -p tsconfig.json`, and `bun test src scripts` with zero external linter or TypeScript packages.

## Deploy & Secrets (Wrangler)

Using Wrangler directly with `--keep-vars` avoids Cloudflare Dashboard stale-tab rollbacks and preserves all existing environment variables (`GOOGLE_FREE_PROJECT_CONFIRMED`, `CF_ACCOUNT_ID`, key suffixes) and encrypted secrets:

```bash
cd worker
bunx --bun wrangler login        # once per machine
bun run deploy                   # runs wrangler deploy --keep-vars
bunx --bun wrangler versions upload -c wrangler.tutor.jsonc  # stage the reviewed local configuration

# Add encrypted secrets without pasting them in the Dashboard
bunx --bun wrangler secret put ADMIN_TOKEN
bunx --bun wrangler secret put CF_AIG_TOKEN   # optional: routes Google/Groq/OpenRouter through AI Gateway
```

## Security & Reliability Notes

- **Request deadline:** The provider cascade enforces a 30-second overall deadline per question and bounds every provider call (including Workers AI) to the remaining budget.
- **Local chat history:** Browser chat history is obfuscated in `localStorage` with an AES-GCM key derived from the Trainee ID, cohort, and tutor URL. This deters casual inspection of `localStorage` but is not strong encryption against someone with access to the same browser profile.

## Local LMS Roster Sync

`*.csv`, `*.xlsx`, and `worker/roster*` are gitignored. Hash and preview locally:

```bash
export TUTOR_URL="https://ned-ai-slides-tutor.zafarali110.workers.dev"

# Preview count and sample hash prefixes without sending anything
bun run scripts/sync-roster.ts roster-pseb-ai-khi-03.txt --cohort PSEB-AI-KHI-03 --dry-run

# Upload only SHA-256 hashes (set ADMIN_TOKEN in your shell environment first)
bun run scripts/sync-roster.ts roster-pseb-ai-khi-03.txt --cohort PSEB-AI-KHI-03 --mode replace_cohort
```

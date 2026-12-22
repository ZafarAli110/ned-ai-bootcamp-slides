# Gemini and Neon handoff

Work in ned-ai-bootcamp-slides. Read AGENTS.md and docs/revisionai-classroom.md first. Changes are local, uncommitted and partly untracked, including worker/, instructor/, src/guide/ and src/learning/. Preserve them. No deployment yet.

## What changed

- TypeScript slides now share a 13-module outline and revised curriculum PDF. Guide covers 65 sessions from the downloaded weekend plans, trainer and TA contacts, AI-103 relevance, challenges, FAQs and offline playground links. Local course answers cost zero AI calls.
- RevisionAI includes diagnostics, revision practice, confusion radar, live polls and instructor reporting for cache hits, output tokens and one-tap reply ratings.
- Tutor has fullscreen mode, compact shortcuts, a 2,400-character follow-up meter and a three-reply session limit including course answers. New session clears context. History is opt-in browser storage only, 30 chats per account, five per page, automatic local titles and deletion.

## Protect these decisions

- No conversation history on our server. Custom questions and follow-ups bypass shared cache. Only three fixed context-free presets are cacheable. Never log prompts, answers or provider error bodies. Hosted providers still process prompts. Review provider retention settings before release.
- Preserve the existing router, quotas and auth. Current output caps are 320 default and 512 Google. Ratings store metadata without chat text, last 30 days, minimum five distinct learners per reported group. TUTOR_FEEDBACK defaults off outside rehearsal.
- The local Worker runs real Qwen 3.5 4B via llama-server with lexical retrieval. No Gemini credentials. Roster, votes and initial ratings are simulated. Hosted models, reranking and failover remain untested.

## Resume

Student http://127.0.0.1:4175/student and instructor http://127.0.0.1:4317/ are running. Presenter code is temporary and changes on restart. Open /student again after restarting. For real inference run from the slides root

```sh
bun --no-env-file instructor/rehearse.ts --local-model ~/.cache/huggingface/hub/models--unsloth--Qwen3.5-4B-GGUF/snapshots/*/Qwen3.5-4B-Q4_K_M.gguf
```

Without --local-model replies are simulated. Do not launch a second server on the same ports.

Verified root typecheck, eight-deck build, desktop and mobile bun scripts/check-revision.ts, 31 Worker tests, real MSE follow-ups, ratings, saved history, pagination, voting and radar. Next run a staging-only review of hosted routing with Google disabled, confirm privacy and feature flags, and check the deployment workflow includes all untracked source and assets. Do not deploy without approval.

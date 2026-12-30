# NED AI Engineering Bootcamp Slides

[RevisionAI classroom guide](docs/revisionai-classroom.md) covers local practice, token and cache reporting, the instructor dashboard and live polls.

Public slide portal for the PSEB / NED University AI Engineering Bootcamp, built on [agent-slides](https://github.com/ZafarAli110/agent-slides).

Each deck compiles to a single self-contained HTML file, passes Playwright layout/overflow verification (`src/check.ts`), and deploys to GitHub Pages via `.github/workflows/pages.yml`.

## Slide tutor

Press **Q** on a published slide. Choose **Project** for the module walkthrough, or select a lab from **Mini-projects** and press **Ask**. Try asking about a function or line number next. Try the [Python walkthrough](https://github.com/ZafarAli110/ned-ai-bootcamp/blob/main/SLIDE_TUTOR.md) and see [how course retrieval works](worker/README.md#hybrid-course-retrieval). Check the linked evidence and run the examples before relying on a generated answer.

## Local Commands

```bash
bun install
bunx playwright install chromium

# Type-check src/, decks/, and scripts/
bun run typecheck

# Build all decks + landing page into dist/
bun run build:all

# Run the local live-preview server for all bootcamp decks
bun run dev

# Build and run Playwright overflow/word-budget checks on every deck
bun run check:all

# Open the landing page or a single deck locally
open dist/index.html
```

`bun run dev` opens the bootcamp portal at `http://localhost:4300`, rebuilds when a deck or source asset changes, and
reloads the browser. Use `bun run dev:template` to preview the root `slides.ts` example instead.

## Presenter Keyboard Shortcuts
- **Right / Left arrows:** Next / previous slide or reveal step
- **N:** Toggle presenter notes
- **O:** Slide overview
- **H:** Hide or show the presenter bar

## Module 3 Saturday

After `bun run build:all`, open `dist/module-03-day-1/index.html`. Press O for chapters and repository links, N for teaching notes and A for the course outline. See the [instructor guide](decks/day1/README.md) for timing, answers and offline setup.

## Module 4 · Deep learning

After `bun run build:all`, open `dist/module-04-day-1/index.html` and `dist/module-04-day-2/index.html`. The Day 1 deck covers PyTorch foundations and training/generalization. Day 2 covers CNNs, transfer learning, Transformers, ghost-text autocomplete and the TA-led AI Prediction Studio sprint. Teaching code lives in [`week4/`](https://github.com/ZafarAli110/ned-ai-bootcamp/tree/feature/module-4-deep-learning/week4).

## Adding a New Module Deck
1. Add a typed deck file under `decks/` (for example, `decks/module-02-day-1.ts`).
2. Register its slug and metadata in `DECKS` inside `scripts/build-all.ts`.
3. Add its check command to `check:all` in `package.json`.
4. Run `bun run typecheck && bun run check:all`.

## Publish to GitHub Pages
```bash
git add .
git commit -m "feat: add Module 1 bootcamp slides and Pages workflow"
gh repo create ZafarAli110/ned-ai-bootcamp-slides --public --source=. --push
```
Then in GitHub repo **Settings -> Pages**, set **Source** to **GitHub Actions**.

## Module 5 · Saturday

Open `dist/module-05-day-1/index.html` after `bun run build:all`. The [instructor guide](decks/module-05/README.md) covers local Qwen setup, six labs, replay options and the independent ticket check.

## Module 5 · Sunday

Open `dist/module-05-day-2/index.html` after `bun run build:all`. The [Sunday guide](decks/module-05/SUNDAY.md) covers the six embedded Python downloads, local Qwen, the recorded API exercise and the SupportIQ project.

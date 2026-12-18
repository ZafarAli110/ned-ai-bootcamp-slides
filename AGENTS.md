# agent-slides

A slide deck kept as data. `slides.ts` holds the content; `src/` turns it into one self-contained HTML file and checks
it. Read this file before changing anything; read `.claude/skills/slide-authoring/SKILL.md` before writing a slide.

## Commands

| Command                                    | What it does                                                                                          |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `bun run build`                            | `slides.ts` → `dist/index.html`                                                                       |
| `bun run dev`                              | live preview: serves the deck, opens it, rebuilds and reloads the page on every change                |
| `bun run show`                             | build, then open `dist/index.html` in the default browser                                             |
| `bun run check`                            | build, then check every slide in a real browser; fails on overflow or placeholder text                |
| `bun run shot <id>…` or `bun run shot all` | screenshots to `.tmp/shots/<id>.png`, every reveal step shown                                         |
| `bun run typecheck`                        | `tsc` over `slides.ts` and `src/`: a wrong layout or field is an error here                           |
| `bun run pptx`, `bun run pdf`              | export to `dist/deck.pptx` or `dist/deck.pdf`, one page per reveal step (`--final` for one per slide) |

## Rules

- **Never edit a built file.** `dist/` is generated. Change `slides.ts`, `src/theme.css` or `src/build.ts`.
- **Done means checked.** `bun run typecheck` and `bun run check` pass, and you have looked at the screenshot of every
  slide you changed. Layout bugs only show in a render; say what you looked at.
- **Never shrink type to make a slide fit.** Cut words, or split the slide. The checker names the fix.
- **One idea per slide**, a heading that names the subject, a one-sentence definition, an example for every point.
- **Plain words, easy to remember.** If a reader has to stop and work out what a sentence means, rewrite it; keep one
  word for one idea. The `slide-authoring` skill has the rule and examples.
- **Theme through variables.** Colours are CSS variables in `src/theme.css`; change them in `deck.theme`, never as
  a hex code inside a layout.
- **A new layout** is a type in `src/types.ts`, a `case` in `renderBody()` in `src/build.ts`, and its CSS in
  `src/theme.css`. Add an example slide that uses it, and check its screenshot.

## Where things are

`slides.ts` (your deck) · `src/types.ts` (every layout and field) · `src/build.ts` (renderer) · `src/runtime.ts`
(navigation, reveal steps, notes, in the browser) · `src/theme.css` (all styling) · `src/check.ts` (the checker) ·
`src/export.ts` (PowerPoint, PDF) · `assets/` (images for `screenshots` slides).

## Teaching slides from first principles

The Module 2 Day 1 review identified a recurring gap. Slides 14–16 introduced vectors, length and similarity without tracing the geometry and arithmetic. Slide 24 needed a sorted sample to explain quartiles. Slide 31 needed the resulting chart beside the code. A tidy grid of pointers can hide the steps a beginner needs to reconstruct a result.

- Open each module with an introduction, a class-by-class outline and a timetable for each day. Use 12-hour times with AM and PM. Reserve 1:00 PM to 2:00 PM for lunch and prayer. Keep the plans, slides, lab prompts and instructor notes in sync.
- Budget class time, breaks and protected practice first. Use as many readable slides as the explanation needs. Split a crowded idea across successive views. Never shrink text or impose a slide count to fit a chapter.
- Check the original daily plan and current chapter order. Give the day a question, a navigable chapter map, a recurring practical example and a final transfer task on fresh data. Introduce AI, ML, deep learning and the role of LLMs early in the first ML lesson. Start with familiar applications and connect previous lessons to the new skill. Introduce a model and an LLM before interpreting a 4B LLM label. Resolve each question while the example is still visible. Keep setup out of the opening and link to the course repositories at the first lab.
- Give each chapter a reason to exist. Start with a concrete problem. Ask for a prediction. Show the values with units, work through the reasoning, name and define the idea, then connect it to code, a real use and an independent exercise. End with a check for understanding and a question that leads into the next chapter.
- Define every new term before depending on it. Read equations aloud, name every symbol and show the substitution. Distinguish related terms by role. Hold other inputs constant when explaining one change. Explain why the tempting wrong answer fails.
- Choose a visual that shows the reasoning. Label axes, units, legends and controls. Show a calculation step by step, a chart beside its code or a before-and-after comparison. Match the explanation to the initial state. Use interactive controls where changing a value teaches something. Include an understandable static result.
- Let students discover the central pattern before explaining it. Show only the known examples, pause for their prediction and ask how they arrived at it. Reveal the answer on the next step, acknowledge their reasoning and connect it to the concept. Check earlier slides for spoilers.
- Check the journey across slides as well as each slide in isolation. Explain why the next step is needed. When simplifying a messy example, say what stays fixed and why, then bring the original cases back so students can see where their new rule succeeds or fails.
- Before a calculation, label what the example assumes, what the data records and what students must calculate. When a model later recovers a value used to create the example, show which inputs it actually received. A fitted value alone cannot establish a real-world cause.
- Read each slide in isolation during review. Name the setting, what each amount measures, its units and any assumptions needed to follow the calculation. For example, distinguish the delivery charge an online shop collects from the product price and the shop’s own delivery costs. Keep those terms consistent in code, output and diagrams.
- Keep the explanation on the student-facing slides so learners can review independently. Put questions, likely misconceptions, expected answers, pacing and fallbacks in presenter notes. Show commented runnable Python with readable output. Keep data, column names, units, splits, metrics and example results consistent across slides, notebooks, projects and playgrounds. Mark illustrative data clearly.
- Before delivery, run the example code, verify all linked files, test each interaction and inspect every changed slide in a browser. Check light and dark themes, text contrast, clipping, readable code, keyboard navigation and offline behavior. A passing overflow check alone missed almost invisible code during the Module 3 review. Record any unverified pieces explicitly.

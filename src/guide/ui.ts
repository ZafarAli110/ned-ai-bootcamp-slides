import { course, team, guideUrl, intro } from "./course";
import classes from "./classes.json";
import {
  concepts,
  faq,
  labEntries,
  findAnswer,
  normalize,
  type Entry,
} from "./knowledge";
type Module = (typeof course)[number];
type Actions = {
  current: () => string;
  open: (title: string) => void;
  ask: (question: string, context: string) => void;
  go: (id: string) => void;
  review: () => void;
};
const routes: Record<string, string> = {
  checkout: "ml#foundations-7",
  "split-code": "ml#foundations-5",
  "split-rules": "ml#foundations-5",
  dummy: "ml#foundations-6",
  mae: "ml#regression-4",
  "mse-rmse": "ml#regression-5",
  r2: "ml#regression-6",
  confusion: "ml#evaluation-2",
  "confusion-intro": "ml#evaluation-2",
  "live-cut": "ml#evaluation-3",
  accuracy: "ml#evaluation",
  "missing-hours": "ml#features",
  folds: "ml#tuning",
  depth: "ml#trees-3",
  forest: "ml#forest",
  "kmeans-code": "ml#clustering-2",
  "loss-mapping": "dl#backprop",
  backprop: "dl#backprop",
  "backprop-relay": "dl#backprop",
  "relu-curve": "dl#neuron",
  "curves-quadrant": "dl#curves",
  cnns: "dl#cnn",
  "conv-flashlight": "dl#cnn",
  "pronoun-heavy": "dl#attention",
  "pronoun-tired": "dl#attention",
  "next-token-chart": "dl#inference",
};
const anchors: Record<string, string[]> = {
  "11": ["cover", "class2-section", "class3-section"],
  "12": ["", "", "", "cover", "class5-sprint-kickoff"],
  "21": ["cover", "sec-class2", "sec-class3"],
  "22": ["", "", "", "cover", "sec-class5"],
  "31": ["module-intro", "cars"],
  "32": ["", "", "cover", "sec-4", "sec-5"],
  "41": ["cover", "generalize"],
  "42": ["", "", "cover", "transformers", "leaflens"],
};
function add<K extends keyof HTMLElementTagNameMap>(
  box: HTMLElement,
  tag: K,
  text = "",
) {
  const child = document.createElement(tag);
  child.textContent = text;
  box.append(child);
  return child;
}
function btn(box: HTMLElement, label: string, fn: () => void) {
  const b = add(box, "button", label);
  b.type = "button";
  b.onclick = fn;
  return b;
}
function link(box: HTMLElement, label: string, href: string) {
  const a = add(box, "a", label + " ↗");
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
}
function fold(box: HTMLElement, label: string, className = "") {
  const d = add(box, "details");
  if (className) d.className = className;
  add(d, "summary", label);
  return add(d, "div");
}
const svgNS = "http://www.w3.org/2000/svg";
function makeIcon(paths: string[], size = 16) {
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("class", "ai-icon");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.85");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  for (const d of paths) {
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", d);
    svg.append(path);
  }
  return svg;
}
function guideCard(
  parent: HTMLElement,
  title: string,
  sub: string,
  iconPaths: string[],
  fn: () => void,
  primary = false,
  idSuffix = "",
) {
  const card = add(parent, "button");
  card.type = "button";
  card.className = primary ? "guide-card is-primary" : "guide-card";
  card.setAttribute("aria-label", title);
  const iconWrap = add(card, "span");
  iconWrap.className = "guide-card-icon";
  iconWrap.append(makeIcon(iconPaths, 16));
  const copy = add(card, "span");
  copy.className = "guide-card-copy";
  add(copy, "strong", title);
  const desc = add(copy, "small", sub);
  if (idSuffix) {
    desc.id = "guide-desc-" + idSuffix;
    card.setAttribute("aria-describedby", desc.id);
  }
  card.onclick = fn;
  return card;
}
function moduleButton(parent: HTMLElement, m: Module, fn: () => void) {
  const b = add(parent, "button");
  b.type = "button";
  b.className = "guide-mod-btn";
  const num = add(b, "span", "M" + m.n);
  num.className = "guide-mod-num";
  add(b, "span", m.title);
  b.onclick = fn;
  return b;
}
export function labLink(box: HTMLElement, lab: string) {
  const [kind, hash] = lab.split("#");
  link(
    box,
    "Open interactive playground",
    "../playground/" + kind + "/index.html#" + hash,
  );
}
const repository = "https://github.com/ZafarAli110/ned-ai-bootcamp";
const explainers = [
  {
    slug: "part-1",
    badge: "Part 1 of 5",
    duration: "2:33",
    steps: 8,
    title: "Neural Networks & ReLU",
    summary:
      "QuickBite neuron math, weights & bias, why 1 linear neuron equals Linear Regression, ReLU switch, layers, and parameters.",
  },
  {
    slug: "part-2",
    badge: "Part 2 of 5",
    duration: "2:14",
    steps: 8,
    title: "Loss, Gradient Descent & Backpropagation",
    summary:
      "Squared error loss bowl, gradient slope, learning rate curves, backprop relay, and the 4-step PyTorch training loop.",
  },
  {
    slug: "part-3",
    badge: "Part 3 of 5",
    duration: "2:50",
    steps: 9,
    title: "Tokens, Embeddings & Cosine Similarity",
    summary:
      "Subword tokens, why roll numbers fail, embeddings, context training, 2D map, exact cosine math, and live semantic search.",
  },
  {
    slug: "part-4",
    badge: "Part 4 of 5",
    duration: "2:40",
    steps: 9,
    title: "Attention & Self-Attention",
    summary:
      "How LLMs resolve context using Query, Key, and Value vectors, dot products, softmax weights, value mixing, and multi-head attention.",
  },
  {
    slug: "part-5",
    badge: "Part 5 of 5",
    duration: "2:23",
    steps: 8,
    title: "Transformers & Next-Word Prediction",
    summary:
      "Position embeddings, Transformer blocks (Attention + ReLU + skip connections), probability bars, temperature, and generation loop.",
  },
  {
    slug: "llm-architecture",
    badge: "Full Overview",
    duration: "2:23",
    steps: 8,
    title: "Complete LLM Architecture (End-to-End)",
    summary:
      "Standalone walkthrough: Tokenizer, Position, Multi-Head Attention, LayerNorm, Residuals, MLP, LM Head logits, and KV Cache.",
  },
] as const;

export function installGuide(box: HTMLElement, host: Actions) {
  const [, number, day] = document.body.dataset.deck!.match(
    /module-0?(\d+)-day-(\d)/,
  )!;
  const current = course[Number(number) - 1]!;
  const saved = new Set<number>();
  const start = (label: string, showGuideBack = true) => {
    host.open(label);
    if (showGuideBack && label !== "Bootcamp Guide")
      btn(box, "‹ Bootcamp Guide", home);
  };
  function explain(parent: HTMLElement, entry: Entry) {
    if (entry.lab) labLink(parent, entry.lab);
    if (entry.module)
      btn(parent, "Explore this module", () =>
        modulePage(course[entry.module! - 1]!),
      );
    const askButton = btn(parent, "Explain with AI", () =>
      host.ask(
        "Teach me " +
          entry.title +
          " Use a different, real-world example beyond these notes. Show one small worked step, then ask me a check question.",
        entry.answer,
      ),
    );
    askButton.classList.add("explainAgain");
    askButton.title = "Uses one tutor request";
    add(parent, "small", "Uses one tutor request");
  }
  function detail(entry: Entry) {
    start("Course answer");
    add(box, "h2", entry.title);
    for (const [index, part] of entry.answer.split(/```text\n|```/).entries()) {
      if (!part.trim()) continue;
      if (index % 2 === 1) {
        add(box, "pre", part.trimEnd()).className = "guide-diagram";
      } else {
        add(box, "p", part.trim());
      }
    }
    explain(box, entry);
  }
  function modulePage(m: Module) {
    start("Module " + m.n);
    add(box, "h2", m.title);
    add(box, "p", m.summary + " " + m.why);
    const cert = add(box, "section");
    add(cert, "small", "Azure AI-103 link · " + m.level);
    add(cert, "p", m.azure);
    link(cert, "Microsoft AI-103 overview", guideUrl);
    const learn = add(box, "section");
    add(learn, "h3", "Learn · five classes");
    classes[m.n - 1]!.forEach((c, i) => {
      const f = fold(learn, i + 1 + " · " + c.title);
      add(
        f,
        "small",
        i === 4 ? "TA project · 150 minutes" : "Trainer-led class",
      );
      add(f, "p", c.goal);
      if (c.topics.length) {
        const list = add(f, "ul");
        for (const item of c.topics) add(list, "li", item);
      }
      if (c.practice) {
        add(f, "strong", "Class activity");
        add(f, "p", c.practice);
      }
      add(f, "strong", "What to show");
      add(f, "p", c.evidence);
      btn(f, "Teach this with AI", () =>
        host.ask(
          "Teach " + c.title + " from first principles with one fresh example.",
          c.goal,
        ),
      );
    });
    if (m.n <= 4) {
      for (const d of [1, 2])
        link(
          box,
          "Module " + m.n + " · Day " + d + " slides",
          "../module-0" + m.n + "-day-" + d + "/index.html",
        );
      if (m.n <= 3)
        link(
          box,
          "Course examples · online",
          repository + "/tree/main/week" + m.n,
        );
    }
    const v = add(box, "section");
    add(v, "h3", "Validate · already familiar?");
    add(v, "p", m.question);
    add(fold(v, "Check my reasoning"), "p", m.answer);
    add(v, "h3", "Challenge");
    add(v, "p", m.challenge);
    const save = btn(v, "", () => {
      if (saved.has(m.n)) saved.delete(m.n);
      else saved.add(m.n);
      label();
    });
    function label() {
      save.textContent = saved.has(m.n)
        ? "Remove from study list"
        : "Save for revision this session";
    }
    label();
  }
  function relevance() {
    const id = host.current();
    const all = Array.from(document.querySelectorAll(".slide"), (s) => s.id);
    const startIndex = anchors[number! + day!]!.findLastIndex(
      (key) => key !== "" && all.indexOf(key) <= all.indexOf(id),
    );
    const session = classes[current.n - 1]![startIndex]!;
    start("Why this topic?");
    add(
      box,
      "h2",
      document.getElementById(id)?.querySelector("h1,h2")?.textContent ||
        current.title,
    );
    const route = routes[id];
    const custom =
      id === "what-is-cosine-similarity"
        ? "A search system can rank documents by the direction of their vectors. You will use this in Module 6 when a student asks a question in different words."
        : id === "checkout"
          ? "A checkout estimate is useful only if you can make it before the food arrives. Identifying future clues helps avoid a misleading test score."
          : undefined;
    const entry =
      concepts.find((x) => x.lab === route && x.title.startsWith("What is")) ??
      labEntries.find((l) => l.lab === route);
    add(box, "p", custom ?? entry?.answer ?? session.goal);
    add(box, "p", current.why);
    if (route) labLink(box, route);
    const card = add(box, "section");
    add(card, "small", "Azure AI-103 link · " + current.level);
    add(card, "p", current.azure);
    link(card, "Microsoft AI-103 overview", guideUrl);
    add(box, "h3", "Apply it in class");
    add(box, "p", session.practice || session.evidence);
    btn(box, "I know this · validate and challenge", () => modulePage(current));
  }
  function search() {
    const wrap = add(box, "div");
    wrap.className = "guide-search-wrap";
    wrap.append(
      makeIcon(
        [
          "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z",
          "m21 21-4.35-4.35",
        ],
        16,
      ),
    );
    const input = add(wrap, "input");
    input.type = "search";
    input.placeholder = "Try R², confusion matrix, SQL or agents";
    input.setAttribute("aria-label", "Search course and playgrounds");
    const results = add(box, "div");
    results.className = "guideResults";
    input.oninput = () => {
      results.replaceChildren();
      const term = normalize(input.value);
      if (!term) return;
      const direct = findAnswer(term);
      const entries = [
        ...new Set([
          ...(direct ? [direct] : []),
          ...[...concepts, ...faq, ...labEntries].filter((x) =>
            normalize(x.title + " " + x.answer).includes(term),
          ),
        ]),
      ];
      for (const x of entries.slice(0, 7))
        btn(results, x.title, () => detail(x));
      course.forEach((m) => {
        if (
          normalize(m.title + " " + JSON.stringify(classes[m.n - 1])).includes(
            term,
          )
        )
          btn(results, "M" + m.n + " · " + m.title, () => modulePage(m));
      });
      if (!results.childElementCount)
        add(
          results,
          "small",
          "No exact course match. Try a shorter phrase or use Ask AI.",
        );
    };
  }
  function audioPage() {
    start("Visual Explainers");
    const hero = add(box, "div");
    hero.className = "guide-hero";
    add(hero, "h2", "Animated visual explainers");
    add(
      hero,
      "small",
      explainers.length +
        " beginner-friendly animated lessons synced to Chatterbox voice (0 AI tokens). Each video opens full-size.",
    );
    const hubRow = add(hero, "div");
    hubRow.className = "row";
    link(hubRow, "Open all 6 videos hub", "../explainers/index.html");
    const list = add(box, "div");
    list.className = "audio-list";
    for (const item of explainers) {
      const card = add(list, "a");
      card.href = "../explainers/" + item.slug + "/index.html";
      card.target = "_blank";
      card.rel = "noopener noreferrer";
      card.className = "audio-picker-card";
      card.style.textDecoration = "none";
      const meta = add(card, "div");
      meta.className = "audio-meta";
      const pill = add(meta, "span", item.badge);
      pill.className = "guide-mod-num";
      add(meta, "small", item.duration + " · " + item.steps + " steps");
      add(card, "strong", item.title);
      add(card, "small", item.summary);
    }
  }
  function home() {
    start("Bootcamp Guide");
    const hero = add(box, "div");
    hero.className = "guide-hero";
    const eyebrow = add(hero, "span", "PSEB / NED UNIVERSITY · 13 MODULES");
    eyebrow.className = "rev-eyebrow";
    add(hero, "h2", "What would you like to learn?");
    search();
    const grid = add(box, "div");
    grid.className = "guide-grid";
    guideCard(
      grid,
      "Why am I learning this?",
      "Connect this slide to real AI work",
      [
        "M9 18h6",
        "M10 22h4",
        "M12 2a7 7 0 0 0-4 12.74V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.26A7 7 0 0 0 12 2z",
      ],
      relevance,
      true,
      "why",
    );
    guideCard(
      grid,
      "I already know this · Module " + current.n,
      "Validate skills or try a challenge",
      [
        "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
        "m9 12 2 2 4-4",
      ],
      () => modulePage(current),
      false,
      "skip",
    );
    guideCard(
      grid,
      "Visual Explainers",
      "6 animated lessons · Chatterbox voice · 0 AI tokens",
      [
        "M2 6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6z",
        "m10 9 5 3-5 3V9z",
      ],
      audioPage,
      false,
      "audio",
    );
    const modules = fold(box, "Curriculum · 13 modules", "guide-accordion");
    for (const m of course)
      moduleButton(modules, m, () => modulePage(m));
    const topics = fold(box, "Concepts and playgrounds", "guide-accordion");
    for (const c of concepts) btn(topics, c.title, () => detail(c));
    link(topics, "ML playground · 57 lessons", "../playground/ml/index.html");
    const about = fold(
      box,
      "About the bootcamp · Teaching team",
      "guide-accordion",
    );
    add(about, "p", intro);
    const teamGrid = add(about, "div");
    teamGrid.className = "guide-team-grid";
    for (const t of team) {
      const card = add(teamGrid, "section");
      card.className = "guide-team-card";
      add(card, "small", t.role);
      add(card, "h3", t.name);
      link(card, t.email, "mailto:" + t.email);
      const r = add(card, "div");
      r.className = "row";
      link(r, "LinkedIn", "https://www.linkedin.com/in/" + t.linkedin + "/");
      link(r, "GitHub", "https://github.com/" + t.github);
    }
    const questions = fold(box, "Common questions", "guide-accordion");
    for (const q of faq) add(fold(questions, q.title), "p", q.answer);
    const careers = fold(box, "Careers and projects", "guide-accordion");
    for (const [role, ids] of [
      ["Machine learning engineer", [2, 3, 4, 9]],
      ["AI application developer", [5, 6, 7, 8]],
      ["Cloud AI engineer", [9, 10, 11]],
    ] as const) {
      add(careers, "h3", role);
      for (const n of ids)
        moduleButton(careers, course[n - 1]!, () =>
          modulePage(course[n - 1]!),
        );
    }
    btn(careers, "Prepare a portfolio", () => modulePage(course[12]!));
    if (saved.size) {
      add(box, "h3", "My study list");
      for (const n of saved)
        moduleButton(box, course[n - 1]!, () => modulePage(course[n - 1]!));
    }
    add(
      box,
      "small",
      "Based on the weekend daily plans. Course answers and practice tasks are local. Online references open in a new tab.",
    );
  }
  return { home, explain, detail };
}

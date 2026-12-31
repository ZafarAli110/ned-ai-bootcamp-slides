// Builds every bootcamp slide deck into dist/<slug>/index.html and generates dist/index.html for GitHub Pages.

import { cpSync, copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

interface DeckEntry {
  slug: string;
  module: string;
  day: string;
  title: string;
  summary: string;
  slidesCount: number;
}

export const DECKS: DeckEntry[] = [
  {
    slug: "module-01-day-1",
    module: "Module 1",
    day: "Day 1 · Saturday",
    title: "Python Core, Functions, Files & OOP",
    summary: "Classes 1 to 3: Python basics, control flow, collections, pathlib, JSON/CSV, try/except, @dataclass OOP, type hints, and venv/.env.",
    slidesCount: 44,
  },
  {
    slug: "module-01-day-2",
    module: "Module 1",
    day: "Day 2 · Sunday",
    title: "Git, pytest, Streamlit, FastAPI & SQLite",
    summary: "Classes 4 & 5: Git/PRs, venv/pip, pytest, ordered Streamlit basics -> Task UI, FastAPI + Pydantic, httpx binding, SQLite, and Sprint.",
    slidesCount: 31,
  },
  {
    slug: "module-02-day-1",
    module: "Module 2",
    day: "Day 1 · Saturday",
    title: "NumPy, Pandas, Data Cleaning & EDA",
    summary: "Classes 1 to 3: 3 Mini Applications (Phone Finder, Orders Cleaner, YouTube EDA) covering NumPy cosine similarity, Pandas, IQR validation, and honest charts.",
    slidesCount: 33,
  },
  {
    slug: "module-02-day-2",
    module: "Module 2",
    day: "Day 2 · Sunday",
    title: "SQL Joins, ETL Pipelines & NextWatch Sprint",
    summary: "Classes 4 & 5: Parameterized SQLite, WHERE vs HAVING, INNER vs LEFT JOIN, repeatable Python ETL, Store SQL Explorer, and the NextWatch capstone sprint.",
    slidesCount: 23,
  },
  {
    slug: "module-03-day-1",
    module: "Module 3",
    day: "Day 1 · Saturday",
    title: "Machine learning from first principles",
    summary: "Classes 1 & 2: AI/Classical ML map, 2-parameter pizza model, 80/20 & 60/20/20 splits, leakage, Linear & Logistic Regression, Trees and Forests.",
    slidesCount: 64,
  },
  {
    slug: "module-03-day-2",
    module: "Module 3",
    day: "Day 2 · Sunday",
    title: "Pipelines, K-Means, Responsible ML & DeliveryIQ",
    summary: "Classes 3 to 5: ColumnTransformer + Pipeline, GridSearchCV, K-Means clustering, joblib + Pydantic validation, fairness/drift, and the DeliveryIQ sprint.",
    slidesCount: 52,
  },
  {
    slug: "module-04-day-1",
    module: "Module 4",
    day: "Day 1 · Saturday",
    title: "Neural Networks, Training & CNNs",
    summary: "Classes 1 to 3: PyTorch foundations, training and generalization, CNNs, transfer learning, image preprocessing, class-wise evaluation and responsible image data.",
    slidesCount: 112,
  },
  {
    slug: "module-04-day-2",
    module: "Module 4",
    day: "Day 2 · Sunday",
    title: "Attention, Transformers & Deep Learning Project",
    summary: "Class 4: student marks and gradient descent, tokenization, embeddings, positional information, attention, pretrained inference, latency and serving. Class 5: TA-led reproducible neural-network or transfer-learning project with a Streamlit prediction UI.",
    slidesCount: 104,
  },
  {
    slug: "module-05-day-1",
    module: "Module 5",
    day: "Day 1 · Saturday",
    title: "Generative AI & LLM Engineering",
    summary: "Explore tokens, sampling, stateless chat and roles with Gemini or Qwen, compare prompts, and check structured replies with Python and Pydantic.",
    slidesCount: 100,
  },
  {
    slug: "module-05-day-2",
    module: "Module 5",
    day: "Day 2 · Sunday",
    title: "Build and test SupportIQ",
    summary: "Compare meanings, trace a LangChain workflow and build a tested ticket assistant with FastAPI and Streamlit.",
    slidesCount: 98,
  },
];

const root = resolve(import.meta.dir, "..");
const distDir = resolve(root, "dist");
mkdirSync(distDir, { recursive: true });

cpSync(resolve(root, "assets/playground"), resolve(distDir, "playground"), { recursive: true });
if (existsSync(resolve(root, "assets/explainers"))) {
  cpSync(resolve(root, "assets/explainers"), resolve(distDir, "explainers"), { recursive: true });
}
const outlinePdfSrc = resolve(root, "assets", "ai-engineering-curriculum-outline.pdf");
if (existsSync(outlinePdfSrc)) {
  copyFileSync(outlinePdfSrc, resolve(distDir, "ai-engineering-curriculum-outline.pdf"));
}

for (const entry of DECKS) {
  const srcPath = resolve(root, "decks", `${entry.slug}.ts`);
  const outPath = resolve(distDir, entry.slug, "index.html");
  mkdirSync(resolve(distDir, entry.slug), { recursive: true });

  const proc = Bun.spawnSync(["bun", "src/build.ts", srcPath, outPath], {
    cwd: root,
    env: process.env.GITHUB_ACTIONS === "true" ? {
      ...process.env,
      SLIDES_AI_URL: process.env.SLIDES_AI_URL ?? "https://ned-ai-slides-tutor.zafarali110.workers.dev",
      SLIDES_LIVE: process.env.SLIDES_LIVE ?? "0",
      SLIDES_FEEDBACK: process.env.SLIDES_FEEDBACK ?? "0",
    } : process.env,
    stdout: "inherit",
    stderr: "inherit",
  });
  if (proc.exitCode !== 0) {
    process.exit(proc.exitCode ?? 1);
  }
}

const firstSlug = DECKS[0]?.slug ?? "module-01-day-1";

const cardsHtml = DECKS.map(
  (d, idx) => `
      <a class="card ${idx % 2 === 0 ? "accent-cyan" : "accent-coral"}" href="./${d.slug}/">
        <div class="card-top">
          <span class="meta">${d.module} · ${d.day}</span>
          <span class="badge">${d.slidesCount} slides</span>
        </div>
        <h2>${d.title}</h2>
        <p>${d.summary}</p>
        <span class="cta">Open deck &rarr;</span>
      </a>`,
).join("\n");

const indexHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="color-scheme" content="light dark" />
  <script>try{const s=localStorage.getItem("color-scheme");if(s==="light"||s==="dark"){document.querySelector('meta[name="color-scheme"]').content=s;document.documentElement.dataset.theme=s;}}catch{}</script>
  <title>NED AI Engineering Bootcamp Slides</title>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap" />
  <style>
    :root {
      color-scheme: light dark;
      --navy: light-dark(#0F2B38, #101E21);
      --navy2: light-dark(#184354, #173238);
      --cyan: light-dark(#0B6E82, #63C2CE);
      --cyan2: light-dark(#0C5466, #9FDCE4);
      --coral: light-dark(#B84414, #DE8352);
      --warm: light-dark(#9A5A0A, #E2B172);
      --ink: light-dark(#0F172A, #D3DBD9);
      --heading: light-dark(#0F172A, #FFFFFF);
      --muted: light-dark(#334155, #A3B2B0);
      --paper: light-dark(#FFFFFF, #161D1F);
      --panel: light-dark(#EEF3F5, #1E2729);
      --rule: light-dark(#94A3B8, #5E7276);
      --border: light-dark(#CBD5E1, #354144);
      --outer: light-dark(#DCE4E7, #0B0F10);
      --outer-top: light-dark(#E8EEF0, #0E1416);
      --mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, monospace;
      --sans: "IBM Plex Sans", system-ui, "Helvetica Neue", Arial, sans-serif;
      --display: "Rajdhani", "IBM Plex Sans", system-ui, sans-serif;
    }
    :root[data-theme="dark"], :root:has(> head > meta[name="color-scheme"][content="dark"]) { color-scheme: dark; }
    :root[data-theme="light"], :root:has(> head > meta[name="color-scheme"][content="light"]) { color-scheme: light; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: var(--sans);
      color: var(--ink);
      background: radial-gradient(circle at 20% 0, var(--outer-top), var(--outer));
      line-height: 1.5;
      min-height: 100vh;
    }
    .wrap {
      max-width: 1180px;
      margin: 0 auto;
      padding: max(20px, env(safe-area-inset-top, 0px)) max(16px, env(safe-area-inset-right, 0px)) max(56px, env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-left, 0px));
    }
    .hero {
      position: relative;
      overflow: hidden;
      background: linear-gradient(124deg, light-dark(#FFFFFF, #101E21), light-dark(#F0F6F8, #0a2544) 62%, light-dark(#E2EFF3, #0e3358));
      border: 1px solid light-dark(#CBD5E1, #ffffff1c);
      border-radius: 2px;
      box-shadow: 0 24px 80px light-dark(#0F2E3422, #0F2E3440);
      padding: 24px 48px 56px;
      min-height: 460px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .chrome {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
      z-index: 2;
      margin-bottom: 42px;
    }
    .chrome-right {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .theme-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      border: 1px solid var(--border);
      background: light-dark(#FFFFFFDD, #0F2E34CC);
      color: var(--ink);
      padding: 6px 12px;
      font: 600 14px var(--mono);
      border-radius: 3px;
      cursor: pointer;
      text-decoration: none;
    }
    .theme-btn:hover {
      border-color: var(--cyan);
    }
    #themeToggle .theme-to-light, #themeToggle .theme-to-dark { display: none; }
    :root[data-theme="dark"] #themeToggle .theme-to-light, :root:has(> head > meta[name="color-scheme"][content="dark"]) #themeToggle .theme-to-light { display: inline; }
    :root[data-theme="light"] #themeToggle .theme-to-dark, :root:has(> head > meta[name="color-scheme"][content="light"]) #themeToggle .theme-to-dark { display: inline; }
    @media (prefers-color-scheme: dark) {
      :root:not([data-theme="light"]):not(:has(> head > meta[name="color-scheme"][content="light"])) #themeToggle .theme-to-light { display: inline; }
    }
    @media (prefers-color-scheme: light) {
      :root:not([data-theme="dark"]):not(:has(> head > meta[name="color-scheme"][content="dark"])) #themeToggle .theme-to-dark { display: inline; }
    }
    .brand-mark {
      display: flex;
      align-items: center;
      gap: 5px;
      font-style: normal;
      white-space: nowrap;
      color: var(--heading);
      font-family: var(--sans);
      text-transform: uppercase;
    }
    .brand-mark i {
      display: block;
      width: 4px;
      height: 17px;
      transform: skew(-17deg);
      background: var(--cyan);
    }
    .brand-mark i:nth-child(2) { background: var(--warm); }
    .brand-mark i:nth-child(3) { background: var(--coral); }
    .brand-mark b {
      font-size: 16px;
      letter-spacing: .08em;
      margin-left: 4px;
    }
    .brand-mark em {
      font-size: 16px;
      font-weight: 650;
      letter-spacing: .18em;
      font-style: italic;
    }
    .track-label {
      font: 15px var(--mono);
      letter-spacing: .1em;
      text-transform: uppercase;
      color: var(--muted);
    }
    .hero-copy {
      width: 64%;
      z-index: 2;
    }
    .eyebrow {
      margin: 0 0 12px;
      font-family: var(--display);
      font-size: 16px;
      font-weight: 700;
      letter-spacing: .17em;
      text-transform: uppercase;
      color: var(--cyan2);
    }
    h1 {
      margin: 0 0 18px;
      font-family: var(--display);
      font-weight: 700;
      font-size: clamp(2.1rem, 1.3rem + 4vw, 3.85rem);
      line-height: .96;
      letter-spacing: -.04em;
      color: var(--heading);
      text-wrap: balance;
    }
    .subtitle {
      margin: 0;
      font-size: 21px;
      line-height: 1.4;
      color: var(--muted);
      max-width: 58ch;
    }
    .kicker {
      margin: 28px 0 28px;
      border-left: 3px solid var(--coral);
      padding-left: 14px;
      font-size: 14px;
      letter-spacing: .11em;
      text-transform: uppercase;
      color: var(--muted);
    }
    .primary-btn {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 12px 22px;
      background: var(--cyan);
      color: light-dark(#FFFFFF, #08192b);
      font-family: var(--mono);
      font-size: 15px;
      font-weight: 600;
      text-decoration: none;
      border-radius: 2px;
      transition: background .15s ease, transform .15s ease;
    }
    .primary-btn:hover {
      background: var(--cyan2);
      transform: translateY(-1px);
    }
    .hero-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: center;
    }
    .secondary-btn {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 12px 20px;
      background: transparent;
      color: var(--cyan2);
      border: 1px solid light-dark(#0B6E8280, #63C2CE80);
      font-family: var(--mono);
      font-size: 15px;
      font-weight: 600;
      text-decoration: none;
      border-radius: 2px;
      transition: background .15s ease, border-color .15s ease, transform .15s ease;
    }
    .secondary-btn:hover {
      background: light-dark(#0B6E8214, #63C2CE1c);
      border-color: var(--cyan2);
      transform: translateY(-1px);
    }
    .tech-art {
      position: absolute;
      right: 0;
      top: 0;
      width: 37%;
      height: 100%;
      overflow: hidden;
      border-left: 1px solid light-dark(#CBD5E1, #ffffff18);
      background: linear-gradient(90deg, light-dark(#E8F2F6, #06172b33), light-dark(#D8EAF0, #07203d));
    }
    .tech-art:before {
      content: "";
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(light-dark(#0B6E8218, #52c8e713) 1px, transparent 1px),
        linear-gradient(90deg, light-dark(#0B6E8218, #52c8e713) 1px, transparent 1px);
      background-size: 36px 36px;
      mask-image: linear-gradient(90deg, transparent, #000);
    }
    .orbit {
      position: absolute;
      border: 1px solid light-dark(#0B6E8245, #61d4f04d);
      border-radius: 50%;
    }
    .o1 { width: 330px; height: 330px; right: -75px; top: 35px; }
    .o2 { width: 225px; height: 225px; right: -20px; top: 90px; }
    .o3 { width: 105px; height: 105px; right: 42px; top: 149px; border-color: var(--coral); box-shadow: 0 0 38px #C9642B44; }
    .signal {
      position: absolute;
      left: 44px;
      bottom: 96px;
      display: flex;
      gap: 9px;
      align-items: flex-end;
    }
    .signal i { width: 14px; background: var(--cyan); height: 32px; }
    .signal i:nth-child(2) { height: 62px; }
    .signal i:nth-child(3) { height: 45px; background: var(--warm); }
    .signal i:nth-child(4) { height: 91px; }
    .signal i:nth-child(5) { height: 73px; background: var(--coral); }
    .tech-art code {
      position: absolute;
      left: 42px;
      bottom: 48px;
      color: var(--muted);
      font: 14px var(--mono);
    }
    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin: 40px 0 18px;
      border-bottom: 1px solid var(--border);
      padding-bottom: 10px;
    }
    .section-head h2 {
      margin: 0;
      font-family: var(--display);
      font-size: 28px;
      letter-spacing: -.01em;
      color: var(--ink);
    }
    .section-head span {
      font: 14px var(--mono);
      color: var(--muted);
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
      gap: 18px;
    }
    .card {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 24px;
      background: var(--paper);
      border: 1px solid var(--border);
      border-top: 4px solid var(--cyan);
      border-radius: 2px;
      text-decoration: none;
      color: inherit;
      transition: border-color .15s ease, transform .15s ease, background .15s ease;
    }
    .card.accent-coral { border-top-color: var(--coral); }
    .card:hover {
      background: var(--panel);
      border-color: var(--cyan);
      transform: translateY(-2px);
    }
    .card.accent-coral:hover { border-color: var(--coral); }
    .card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }
    .meta {
      color: var(--cyan2);
      font: 700 13px var(--mono);
      letter-spacing: .1em;
      text-transform: uppercase;
    }
    .card.accent-coral .meta { color: var(--coral); }
    .badge {
      font: 13px var(--mono);
      color: var(--muted);
      background: var(--panel);
      border: 1px solid var(--border);
      padding: 2px 8px;
    }
    .card h2 {
      margin: 0;
      font-family: var(--display);
      font-size: 26px;
      line-height: 1.1;
      color: var(--heading);
    }
    .card p {
      margin: 0;
      color: var(--muted);
      font-size: 16px;
      flex: 1;
    }
    .cta {
      margin-top: 8px;
      font: 600 14px var(--mono);
      color: var(--cyan);
    }
    .card.accent-coral .cta { color: var(--coral); }
    .team-card {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 22px 24px;
      background: var(--paper);
      border: 1px solid var(--border);
      border-top: 4px solid var(--cyan);
      border-radius: 2px;
    }
    .team-card.accent-coral { border-top-color: var(--coral); }
    .team-card .meta {
      color: var(--cyan2);
      font: 700 13px var(--mono);
      letter-spacing: .1em;
      text-transform: uppercase;
    }
    .team-card.accent-coral .meta { color: var(--coral); }
    .team-card h3 {
      margin: 0;
      font-family: var(--display);
      font-size: 26px;
      line-height: 1.1;
      color: var(--heading);
    }
    .team-links {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-top: 4px;
      font: 14px var(--mono);
      color: var(--muted);
    }
    .team-links a {
      color: var(--cyan);
      text-decoration: none;
    }
    .team-card.accent-coral .team-links a { color: var(--coral); }
    .team-links a:hover { text-decoration: underline; }
    footer {
      margin-top: 44px;
      padding-top: 16px;
      border-top: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      color: var(--muted);
      font: 14px var(--mono);
    }
    @media (max-width: 860px) {
      .hero { padding: 20px 24px 36px; min-height: 0; }
      .hero-copy { width: 100%; }
      .tech-art { display: none; }
    }
    @media (max-width: 640px) {
      .chrome { flex-wrap: wrap; gap: 12px; margin-bottom: 28px; }
      .chrome-right { flex-wrap: wrap; gap: 8px; }
      .track-label { font-size: 12px; }
      .section-head { flex-wrap: wrap; gap: 6px 12px; }
      .hero-actions { flex-direction: column; align-items: stretch; }
      .hero-actions :is(.primary-btn, .secondary-btn) { justify-content: center; text-align: center; }
      .card { padding: 18px; }
      .team-card { padding: 18px; }
      .team-links a { overflow-wrap: anywhere; }
      .subtitle { font-size: 17px; }
      .hero { padding: 18px 18px 28px; }
    }
    @media (pointer: coarse) {
      .theme-btn, .primary-btn, .secondary-btn { min-block-size: 44px; }
    }
  </style>
</head>
<body>
  <div class="wrap">
    <section class="hero">
      <header class="chrome">
        <span class="brand-mark"><i></i><i></i><i></i><b>NED</b><em>AI BOOTCAMP</em></span>
        <div class="chrome-right">
          <span class="track-label">AI-103 TRACK · 13 MODULES</span>
          <a class="theme-btn" href="./${firstSlug}/#ask" title="Open AI Tutor"><span aria-hidden="true">✦</span> Ask AI</a>
          <button class="theme-btn" id="themeToggle" type="button" title="Toggle light or dark theme (T)"><span class="theme-to-light"><span aria-hidden="true">☀</span> Light</span><span class="theme-to-dark"><span aria-hidden="true">☾</span> Dark</span></button>
        </div>
      </header>
      <div class="hero-copy">
        <p class="eyebrow">PSEB / NED University · Weekend AI Engineering</p>
        <h1>AI Engineering Bootcamp</h1>
        <p class="subtitle">Interactive weekend decks aligned with the 13-module AI Engineering curriculum and Microsoft Certified: Azure AI Apps and Agents Developer Associate (AI-103).</p>
        <p class="kicker">Saturday &amp; Sunday, 9:00 AM to 5:00 PM · Inside any deck: arrows navigate · O overview · A outline · Q ask AI · N notes · T theme</p>
        <div class="hero-actions">
        <a class="secondary-btn" href="https://github.com/ZafarAli110/ned-ai-bootcamp" target="_blank" rel="noopener">Open code repository ↗</a>
          <a class="primary-btn" href="./${firstSlug}/">Start Module 1 · Day 1 &rarr;</a>
          <a class="secondary-btn" href="./${firstSlug}/#ask"><span aria-hidden="true">✦</span> Ask AI</a>
          <a class="secondary-btn" href="./module-01-day-1/#guide">Bootcamp Guide</a>
          <a class="secondary-btn" href="./explainers/index.html">Visual Explainers (6 Videos) &rarr;</a>
          <a class="secondary-btn" href="./ai-engineering-curriculum-outline.pdf" target="_blank" rel="noopener">Curriculum Outline (PDF) &rarr;</a>
        </div>
      </div>
      <div class="tech-art" aria-hidden="true">
        <div class="orbit o1"></div>
        <div class="orbit o2"></div>
        <div class="orbit o3"></div>
        <div class="signal"><i></i><i></i><i></i><i></i><i></i></div>
        <code>python &rarr; API &rarr; RAG &rarr; agents &rarr; Azure</code>
      </div>
    </section>

    <div class="section-head">
      <h2>Teaching Team</h2>
      <span>Lead Trainer &amp; Teaching Assistant</span>
    </div>

    <section class="grid" aria-label="Teaching Team">
      <article class="team-card">
        <span class="meta">Lead Trainer</span>
        <h3>Zafar Ali</h3>
        <div class="team-links">
          <span>Email: <a href="mailto:zafaralipro110@gmail.com">zafaralipro110@gmail.com</a></span>
          <span>GitHub: <a href="https://github.com/ZafarAli110" target="_blank" rel="noopener">github.com/ZafarAli110</a></span>
          <span>LinkedIn: <a href="https://www.linkedin.com/in/zafar-ali-14070a173/" target="_blank" rel="noopener">linkedin.com/in/zafar-ali-14070a173</a></span>
        </div>
      </article>
      <article class="team-card accent-coral">
        <span class="meta">Teaching Assistant</span>
        <h3>Mehdi Abbas</h3>
        <div class="team-links">
          <span>Email: <a href="mailto:mehdiabbas799@gmail.com">mehdiabbas799@gmail.com</a></span>
          <span>GitHub: <a href="https://github.com/Mehdi-Abbas" target="_blank" rel="noopener">github.com/Mehdi-Abbas</a></span>
          <span>LinkedIn: <a href="https://www.linkedin.com/in/mehdiabbas799/" target="_blank" rel="noopener">linkedin.com/in/mehdiabbas799</a></span>
        </div>
      </article>
    </section>

    <div class="section-head">
      <h2>Visual Explainers</h2>
      <span>6 narrated animated lessons · 0 AI tokens</span>
    </div>

    <section class="grid" aria-label="Visual Explainers">
      <a class="card accent-cyan" href="./explainers/index.html">
        <div class="card-top">
          <span class="meta">Option B · Parts 1 to 5 + Full Overview</span>
          <span class="badge">6 videos</span>
        </div>
        <h2>AI &amp; LLM Visual Explainer Series</h2>
        <p>Step-by-step beginner animations with narration covering Neural Networks &amp; ReLU, Loss &amp; Backprop, Tokens &amp; Cosine Similarity, Self-Attention, Transformers, and Complete LLM Architecture.</p>
        <span class="cta">Open visual explainers &rarr;</span>
      </a>
      <a class="card accent-coral" href="./playground/dl/index.html">
        <div class="card-top">
          <span class="meta">Module 4 · Offline Interactive Lab</span>
          <span class="badge">4 labs</span>
        </div>
        <h2>Deep Learning Playground</h2>
        <p>Adjust neuron weights and activations, step through backpropagation and SGD/Adam/AdamW, test 3&times;3 CNN filters and pooling, and explore causal self-attention and temperature sampling.</p>
        <span class="cta">Open DL playground &rarr;</span>
      </a>
    </section>

    <div class="section-head">
      <h2>Available Weekend Decks</h2>
      <span>${DECKS.length} decks published</span>
    </div>

    <section class="grid">${cardsHtml}
    </section>

    <footer>
      <span>Built with agent-slides</span>
      <span>Shortcuts inside decks: &rarr; / Space next · &larr; back · O overview · A outline · N speaker notes · T theme</span>
    </footer>
  </div>
  <script>
    (() => {
      const KEY = "color-scheme";
      const meta = document.querySelector('meta[name="color-scheme"]');
      const getStored = () => { try { const v = localStorage.getItem(KEY); return v === "light" || v === "dark" ? v : null; } catch { return null; } };
      const getSystem = () => matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      const apply = (v) => {
        if (meta) meta.content = v ?? "light dark";
        if (v) document.documentElement.dataset.theme = v;
        else delete document.documentElement.dataset.theme;
      };
      const toggle = () => {
        const cur = getStored() ?? (meta && (meta.content === "light" || meta.content === "dark") ? meta.content : getSystem());
        const target = cur === "dark" ? "light" : "dark";
        const sys = getSystem();
        try {
          if (target !== sys) { localStorage.setItem(KEY, target); apply(target); }
          else { localStorage.removeItem(KEY); apply(null); }
        } catch { apply(target); }
      };
      document.getElementById("themeToggle")?.addEventListener("click", toggle);
      addEventListener("keydown", (e) => { if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "t") toggle(); });
      addEventListener("storage", (e) => { if (e.key === KEY || e.key === null) apply(getStored()); });
    })();
  </script>
</body>
</html>
`;

writeFileSync(resolve(distDir, "index.html"), indexHtml, "utf-8");
writeFileSync(resolve(distDir, ".nojekyll"), "", "utf-8");
console.log(`Built ${DECKS.length} deck(s) + dist/index.html`);

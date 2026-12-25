// Builds a deck into one self-contained HTML file.
//
//   bun src/build.ts [slides.ts] [out.html]        defaults: ./slides.ts → dist/index.html
//
// The slides file exports `deck` (title, brand, theme, parts) and `slides` (an array of plain objects, one per slide),
// typed by src/types.ts.
// Each slide names a `layout`; renderBody() below turns it into HTML, and src/theme.css styles it.
// Add a layout: a `case` in renderBody() plus its CSS in src/theme.css, using the theme's variables.

import {miniProjects} from "./mini-projects.ts";
import {validateLearning} from "./learning/validate.ts";
import { basename, dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Deck, ListItem, Slide } from "./types.ts";

const here = import.meta.dir;
const slidesFile = resolve(process.argv[2] ?? "slides.ts");
const outFile = resolve(process.argv[3] ?? "dist/index.html");
const { deck, slides } = (await import(pathToFileURL(slidesFile).href)) as { deck: Deck; slides: Slide[] };
const assetDir = resolve(dirname(slidesFile), deck.assets ?? "assets");

const esc = (value: string | number = ""): string => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;");

// **bold** and `code`, nothing else: slides are short, and markup that grows into Markdown grows into documents.
const inline = (value = ""): string => esc(value)
  .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
  .replace(/`(.+?)`/g, "<code>$1</code>");

// Images are embedded as data, so the deck stays one file that works offline.
// They are read once, before rendering, so the renderer itself stays synchronous.
const images = new Map<string, string>();
for (const slide of slides) {
  if (slide.layout === "screenshots") {
    for (const shot of slide.shots) {
      const file = Bun.file(resolve(assetDir, shot.image));
      images.set(shot.image, `data:${file.type};base64,${Buffer.from(await file.arrayBuffer()).toString("base64")}`);
    }
  }
}
const embedImage = (file: string): string => images.get(file) ?? "";

// An item is a string, or { text, example } to add an e.g. line under it.
const list = (items: ListItem[] = []): string => `<ul class="clean-list">${items.map((item) => (typeof item === "string" ? `<li>${inline(item)}</li>` : `<li>${inline(item.text)}<em><span>e.g.</span>${inline(item.example)}</em></li>`)).join("")}</ul>`;

// The brand mark: the first word bold, the rest italic, after three slashes (e.g. "Acme Engineering").
const [brandFirst = "", ...brandRest] = (deck.brand ?? deck.title).split(" ");
const brand = `<span class="brand-mark" aria-label="${esc(deck.brand ?? deck.title)}"><i></i><i></i><i></i><b>${esc(brandFirst.toUpperCase())}</b><em>${esc(brandRest.join(" ").toUpperCase())}</em></span>`;

const takeaway = (slide: { takeaway?: string }, extra = ""): string => (slide.takeaway ? `<p class="explain-takeaway${extra}"><span>${esc(deck.takeawayLabel ?? "Why it matters")}</span>${inline(slide.takeaway)}</p>` : "");
const note = (slide: { note?: string }): string => (slide.note ? `<p class="slide-note">${inline(slide.note)}</p>` : "");
const definition = (slide: { definition?: string }): string => (slide.definition ? `<p class="explain-def">${inline(slide.definition)}</p>` : "");

// Shell colouring (`lang: "shell"`): the command word highlighted, `# comments` muted, the rest as typed.
function shellLine(line: string): string {
  const hash = line.search(/(^|\s)#/);
  const body = hash === -1 ? line : line.slice(0, hash);
  const comment = hash === -1 ? "" : line.slice(hash);
  const [, command = "", rest = ""] = body.match(/^(\S*)(.*)$/s) ?? [];
  return `${command ? `<span class="cmd">${esc(command)}</span>` : ""}${esc(rest)}${comment ? `<span class="cmt">${esc(comment)}</span>` : ""}`;
}

// Python colouring (`lang: "python"`): keywords in cyan, strings in warm, decorators in coral, `# comments` muted.
const PY_TOKEN = /([frbFRB]?(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|@\w+(?:\.\w+)*|\b(?:def|class|return|if|elif|else|for|while|in|not|and|or|is|None|True|False|try|except|finally|with|as|import|from|raise|pass|break|continue|yield|async|await)\b)/g;

function splitPythonComment(line: string): [string, string] {
  let quote: string | null = null;
  let escaped = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!;
    if (escaped) {
      escaped = false;
      continue;
    }
    if (quote) {
      if (ch === "\\") {
        escaped = true;
      } else if (ch === quote) {
        quote = null;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === "#") {
      return [line.slice(0, i), line.slice(i)];
    }
  }
  return [line, ""];
}

function pythonLine(line: string): string {
  const [codePart, commentPart] = splitPythonComment(line);
  PY_TOKEN.lastIndex = 0;
  let out = "";
  let lastIndex = 0;
  for (const match of codePart.matchAll(PY_TOKEN)) {
    const idx = match.index ?? 0;
    const tok = match[0];
    out += esc(codePart.slice(lastIndex, idx));
    if (tok.startsWith("@")) {
      out += `<span class="dec">${esc(tok)}</span>`;
    } else if (tok.endsWith('"') || tok.endsWith("'")) {
      out += `<span class="str">${esc(tok)}</span>`;
    } else {
      out += `<span class="kw">${esc(tok)}</span>`;
    }
    lastIndex = idx + tok.length;
  }
  out += esc(codePart.slice(lastIndex));
  if (commentPart) {
    out += `<span class="cmt">${esc(commentPart)}</span>`;
  }
  return out;
}

function codeLines(slide: Extract<Slide, { layout: "code" }>): string {
  if (slide.lang === "shell") {
    return slide.code.map(shellLine).join("\n");
  }
  if (slide.lang === "python") {
    return slide.code.map(pythonLine).join("\n");
  }
  if (!slide.diff) {
    return esc(slide.code.join("\n"));
  }
  // diff: each line starts with " " or "+"; "+" lines are drawn in the highlight colour
  return slide.code.map((line) => (line.startsWith("+") ? `<span class="add">${esc(` ${line.slice(1)}`)}</span>` : esc(line))).join("\n");
}

function renderBody(slide: Slide): string {
  switch (slide.layout) {
    case "workshop":
      // panelHtml comes from trusted deck authors, like an inline SVG.
      return `<div class="workshop"><p class="eyebrow">${inline(slide.eyebrow)}</p><h2>${inline(slide.title)}</h2><div class="ws-intro">${inline(slide.question)}</div><div class="ws-panel">${slide.panelHtml}</div><div class="ws-answer">${inline(slide.conclusion)}</div></div>`;
    // The title slide.
    case "cover":
      return `<div class="cover-copy"><p class="eyebrow">${inline(slide.eyebrow)}</p><h1>${inline(slide.title)}</h1><p class="subtitle">${inline(slide.subtitle)}</p>${slide.kicker ? `<p class="kicker">${inline(slide.kicker)}</p>` : ""}</div><div class="tech-art" aria-hidden="true"><div class="orbit o1"></div><div class="orbit o2"></div><div class="orbit o3"></div><div class="signal"><i></i><i></i><i></i><i></i><i></i></div>${slide.motto ? `<code>${esc(slide.motto)}</code>` : ""}</div>`;
    // A divider between parts of a talk.
    case "section":
      return `<div class="section-copy"><p class="eyebrow">${inline(slide.eyebrow)}</p><h1>${inline(slide.title)}</h1><p class="subtitle">${inline(slide.subtitle)}</p></div><div class="section-art" aria-hidden="true"><i></i><i></i><i></i><b>${String(slides.indexOf(slide) + 1).padStart(2, "0")}</b></div>`;
    // One statement worth landing whole; `accent` is the part of the title drawn in the highlight colour.
    case "big": {
      const title = slide.accent ? inline(slide.title).replace(inline(slide.accent), `<mark>${inline(slide.accent)}</mark>`) : inline(slide.title);
      return `<div class="big-layout"><div class="big-copy"><p class="eyebrow">${inline(slide.eyebrow)}</p><h2>${title}</h2>${slide.subtitle ? `<p class="subtitle">${inline(slide.subtitle)}</p>` : ""}</div></div>`;
    }
    // The workhorse: a subject as the title, a one-sentence definition, points each with an example, a takeaway.
    case "explain": {
      const points = slide.points ?? [];
      const cols = points.length > 3 ? 2 : points.length > 1 ? points.length : 1;
      return [
        `<div class="explain-head"><p class="eyebrow">${inline(slide.eyebrow)}</p><h1>${inline(slide.title)}</h1>${definition(slide)}</div><div class="explain">`,
        points.length ? `<div class="explain-points" style="--n:${cols}">${points.map((point) => `<article>${point.meta ? `<i>${inline(point.meta)}</i>` : ""}<b>${inline(point.label)}</b><p>${inline(point.text)}</p>${point.example ? `<em><span>e.g.</span>${inline(point.example)}</em>` : ""}</article>`).join("")}</div>` : "",
        takeaway(slide),
        note(slide),
        `</div>`,
      ].join("");
    }
    // A genuine two-sided distinction.
    case "compare":
      return `<div class="top${slide.definition ? " has-def" : ""}"><p class="eyebrow">${inline(slide.eyebrow)}</p><h2>${inline(slide.title)}</h2>${definition(slide)}</div><div class="split${slide.takeaway ? " with-takeaway" : ""}"><div><h3>${inline(slide.leftTitle)}</h3>${list(slide.left)}</div><div><h3>${inline(slide.rightTitle)}</h3>${list(slide.right)}</div></div>${takeaway(slide, " split-takeaway")}${note(slide)}`;
    // Steps in order, left to right; `groups` draws bands over runs of steps.
    case "sequence":
      return `<div class="top"><p class="eyebrow">${inline(slide.eyebrow)}</p><h2>${inline(slide.title)}</h2>${definition(slide)}</div>${slide.groups ? `<div class="seq-groups" style="--steps:${slide.steps.length}">${slide.groups.map((group) => `<span style="grid-column:span ${group.span}">${inline(group.label)}</span>`).join("")}</div>` : ""}<ol class="sequence${slide.groups ? " grouped" : ""}" style="--steps:${slide.steps.length}">${slide.steps.map((step, index) => `<li><span>${String(index + 1).padStart(2, "0")}</span><b>${inline(typeof step === "string" ? step : step.label)}</b>${typeof step !== "string" && step.text ? `<small>${inline(step.text)}</small>` : ""}${typeof step !== "string" && step.example ? `<em><span>e.g.</span>${inline(step.example)}</em>` : ""}</li>`).join("")}</ol>${takeaway(slide, " seq-takeaway")}${note(slide)}`;
    case "table":
      return `<div class="top compact"><p class="eyebrow">${inline(slide.eyebrow)}</p><h2>${inline(slide.title)}</h2>${definition(slide)}</div><table${slide.bigTable ? ' class="big"' : ""}><thead><tr>${slide.columns.map((column) => `<th>${inline(column)}</th>`).join("")}</tr></thead><tbody>${slide.rows.map((row) => `<tr>${row.map((cell) => `<td>${inline(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table>${takeaway(slide)}${note(slide)}`;
    // Teaching from a fragment of code or a terminal session; `callout` sits beside it.
    case "code":
      return `<div class="top"><p class="eyebrow">${inline(slide.eyebrow)}</p><h2>${inline(slide.title)}</h2></div><div class="code-wrap"><div class="terminal${slide.bigCode ? " big" : ""}"><div class="terminal-bar"><i></i><i></i><i></i><span>${esc(slide.window ?? "terminal")}</span></div><pre><code>${codeLines(slide)}</code></pre></div>${slide.callout ? `<p class="callout">${inline(slide.callout)}</p>` : ""}</div>`;
    // A live demo or a discussion: a claim, then labelled step cards, then an optional line under them.
    case "demo":
      return `<div class="big-layout demo-layout"><div class="big-copy"><p class="eyebrow">${inline(slide.eyebrow)}</p><h2>${inline(slide.title)}</h2>${slide.subtitle ? `<p class="subtitle">${inline(slide.subtitle)}</p>` : ""}${slide.steps ? `<ol class="demo-steps">${slide.steps.map((step) => `<li><span>${inline(step.label)}</span><b>${inline(step.text)}</b></li>`).join("")}</ol>` : ""}${slide.rule ? `<p class="demo-rule">${inline(slide.rule)}</p>` : ""}</div></div>`;
    // Evidence side by side: images from the assets folder, each with a caption; `weight` sets each one's width.
    case "screenshots":
      return `<div class="top compact"><p class="eyebrow">${inline(slide.eyebrow)}</p><h2>${inline(slide.title)}</h2></div><div class="shots">${slide.shots.map((shot) => `<figure style="flex:${shot.weight ?? 1}"><img src="${embedImage(shot.image)}" alt="${esc(shot.alt)}"><figcaption>${inline(shot.caption)}</figcaption></figure>`).join("")}</div>${takeaway(slide, " shots-takeaway")}`;
    case "quote":
      return `<div class="quote-copy"><p class="eyebrow">${inline(slide.eyebrow)}</p><h2>${inline(slide.title)}</h2><blockquote>${inline(slide.quote)}</blockquote></div>`;
    // A recap: one line per thing learned, each with a check mark.
    case "checklist":
      return `<div class="top"><p class="eyebrow">${inline(slide.eyebrow)}</p><h2>${inline(slide.title)}</h2></div><ul class="checklist">${slide.items.map((item) => `<li>${inline(item)}</li>`).join("")}</ul>${takeaway(slide, " checklist-takeaway")}`;
    // A task for the room.
    case "exercise":
      return `<div class="exercise"><p class="eyebrow">${inline(slide.eyebrow)}</p><h2>${inline(slide.title)}</h2><p class="prompt">${inline(slide.prompt)}</p>${list(slide.items)}</div>`;
    default:
      throw new Error(`Slide "${(slide as Slide).id}": unknown layout "${(slide as Slide).layout}"`);
  }
}

const ids = new Set<string>();
for (const slide of slides) {
  if (!slide.id || ids.has(slide.id)) {
    throw new Error(`Every slide needs a unique id; "${slide.id}" is ${slide.id ? "used twice" : "missing"}`);
  }
  ids.add(slide.id);
}

const parts = deck.parts ?? [];
const partOf = (slide: Slide) => parts.find((part) => part.id === slide.part);
const sections = slides.map((slide, index) => {
  const dark = ["cover", "section", "demo"].includes(slide.layout) ? " dark" : "";
  const part = partOf(slide);
  const counter = `${part ? `${inline(part.title)} · ` : ""}${String(index + 1).padStart(2, "0")}/${slides.length}`;
  const footer = slide.footer ?? part?.footer ?? deck.footer ?? deck.title;
  return `<section class="slide${dark}" id="${esc(slide.id)}" data-index="${index}"${slide.part ? ` data-part="${esc(slide.part)}"` : ""}${slide.reveal ? " data-reveal" : ""}><div class="stage-wrap"><div class="stage"><header class="chrome">${brand}<span class="part-label">${slide.partLabel ? inline(slide.partLabel) : counter}</span></header><main>${renderBody(slide)}</main><footer>${brand}<span>${inline(footer)}</span></footer></div></div>${slide.notes ? `<aside class="slide-notes" hidden>${inline(slide.notes)}</aside>` : ""}</section>`;
}).join("\n");

// deck.theme: { cyan: "#…", coral: "#…" } overrides the CSS variables of the same names (see src/theme.css).
const themeVars = Object.entries(deck.theme ?? {}).map(([name, value]) => `--${name}:${value}`).join(";");
const css = await Bun.file(resolve(here, "theme.css")).text();
// Bundle the tutor's math renderer into each deck so saved chats work offline.
const bundle = await Bun.build({entrypoints:[resolve(here,"runtime.ts")],target:"browser",format:"iife",minify:true});
if(!bundle.success) throw new AggregateError(bundle.logs,"Runtime build");
const runtime = (await bundle.outputs[0]!.text()).replaceAll(/<\/script/gi,"<\\/script");
const outlineButton = deck.outline ? `<button id="outlineBtn" data-go="${esc(deck.outline)}">Outline</button>` : "";
const outlineHint = deck.outline ? `<span><b>A</b> outline</span>` : "";
const outlineHelp = deck.outline ? `<dt>A</dt><dd>Bootcamp outline (agenda)</dd>` : "";
const projectPrompt: Record<string,string> = {
 "01":"Walk me through the Ticket Tracker project. What do I build and which file do I edit first?",
 "02":"Walk me through the NextWatch project as a beginner. What do I build and which file do I edit first?",
 "03":"Walk me through the Week 3 assignment. Explain both tracks and how to start DeliveryIQ."
};
const projectQuestion = projectPrompt[basename(slidesFile).match(/^module-(\d+)-day-/)?.[1] ?? ""];
const learningEnabled=process.env.SLIDES_REVISION !== "0" && /^module-\d+-day-\d+$/.test(basename(slidesFile,".ts"));
let learningScript="", learningStyles="";
if(learningEnabled){
  const slug=basename(slidesFile,".ts");
  validateLearning(slug,ids);
  const result=await Bun.build({entrypoints:[resolve(here,"learning/index.ts")],target:"browser",format:"iife",minify:true});
  if(!result.success) throw new AggregateError(result.logs,"Revision build");
  learningScript=(await result.outputs[0]!.text()).replaceAll(/<\/script/gi,"<\\/script");
  learningStyles=await Bun.file(resolve(here,"learning/style.css")).text();
}
const aiUrl = process.env.SLIDES_AI_URL ?? "";
// Only standalone local builds may expose development connection controls.
const localControls = !process.env.GITHUB_ACTIONS &&
  (!aiUrl || /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(aiUrl));

const aboutTutor = `<details class="ai-about">
  <summary>About AI Tutor</summary>
  <div>
    <p>AI Tutor helps you understand bootcamp lessons, practise Python and work through projects at your own pace. You can ask about any course topic, even when a different slide is open.</p>
    <h4>Try a question</h4>
    <ul>
      <li><strong>Understand a slide.</strong> Choose Explain or ask “Can you show me this calculation with smaller numbers?”</li>
      <li><strong>Practise a project.</strong> Choose Mini-projects or ask “Walk me through NextWatch. Give me one hint at a time.”</li>
      <li><strong>Catch up.</strong> Ask “I missed Modules 1 and 2. I know Python and have 30 minutes. Where should I start?”</li>
    </ul>
    <p>Tell the tutor what you tried and ask a follow-up in the same chat. Choose <strong>New chat</strong> to change topics. Check answers against the linked course files and run code yourself. AI can make mistakes.</p>
    <h4>Access and privacy</h4>
    <p>Use your LMS Trainee ID or ask your instructor for a guest PIN. A PIN expires up to 24 hours after issue. Each day you can get up to 200 fresh AI answers, subject to shared capacity. Course hints and guide answers are free.</p>
    <p>We count usage and log technical details such as the model used. Our server does not keep a personal chat history. AI providers process your messages, so leave out personal or confidential information.</p>
    <p>Student chat history is saved only in this browser by default. On a shared computer, open <strong>History</strong> and turn off <strong>Save on this device</strong> before chatting. Delete any saved chats and sign out in <strong>Settings</strong> when you finish. Guest chats are not saved in History.</p>
  </div>
</details>`;

const html = `<!doctype html>
<html lang="${esc(deck.lang ?? "en")}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<script>try{const s=localStorage.getItem("color-scheme");if(s==="light"||s==="dark"){document.querySelector('meta[name="color-scheme"]').content=s;document.documentElement.dataset.theme=s;}}catch{}</script>
<title>${esc(deck.title)}</title>
<link rel="stylesheet" href="${esc(deck.fonts ?? "https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap")}">
<style>
${css}
${learningStyles}
${themeVars ? `:root{${themeVars}}` : ""}
</style>
</head>
<body${learningEnabled ? ` data-deck="${esc(basename(slidesFile,".ts"))}" data-live="${process.env.SLIDES_LIVE==="0"?"0":"1"}" data-checks="${process.env.SLIDES_QUIZ==="0"?"0":"1"}" data-feedback="${process.env.SLIDES_FEEDBACK==="0"?"0":"1"}"` : ""}>
<div class="progress" id="progress"></div>
${sections}
<div class="navhint" id="navhint"><span><b>&rarr;</b> or <b>space</b> next</span><span><b>&larr;</b> back</span><span><b>O</b> overview</span>${outlineHint}<span><b>Q</b> ask AI</span><span><b>N</b> notes</span><span><b>T</b> theme</span><button id="hintclose" aria-label="Hide the shortcuts and buttons; H shows or hides them"><b>H</b> show / hide</button></div>
<div class="hud"><button id="prevSlideBtn" class="hud-nav" type="button" aria-label="Previous slide" title="Previous slide (←)">‹</button><button id="nextSlideBtn" class="hud-nav" type="button" aria-label="Next slide" title="Next slide (→)">›</button><button id="themeToggle" type="button" title="Toggle light or dark theme (T)"><span class="theme-to-light"><span aria-hidden="true">☀</span> Light</span><span class="theme-to-dark"><span aria-hidden="true">☾</span> Dark</span></button><button id="aiToggle" type="button" aria-controls="aiPanel" aria-expanded="false" title="Ask AI about this slide (Q)">✦ Ask AI</button><button data-go="${esc(deck.overview ?? slides[0]?.id ?? "")}">Overview</button>${outlineButton}<button id="help">? · keys</button></div>
<div class="notes-panel" id="notesPanel" aria-live="polite"></div>
<aside class="ai-panel" id="aiPanel" data-ai-url="${esc(aiUrl)}" aria-label="AI Tutor">
  <div id="aiResizeHandle" class="ai-resize-handle" role="separator" aria-orientation="vertical" aria-label="Resize AI tutor drawer" aria-valuemin="340" aria-valuemax="860" aria-valuenow="540" tabindex="0" title="Drag edge to resize (double-click to reset)"></div>
  <div class="ai-head">
    <div class="ai-head-top">
      <strong>AI Tutor</strong>
      <div class="ai-head-actions">
        <button id="aiExpand" type="button" aria-pressed="false"><svg class="ai-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg><span>Full screen</span></button>
        <button id="aiSettingsBtn" type="button" title="Account and privacy settings"><svg class="ai-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg><span>Settings</span></button>
        <button id="aiClose" type="button" aria-label="Close AI tutor"><svg class="ai-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
      </div>
    </div>
    <div id="aiSlideMeta" class="ai-meta" title="Current slide">Current slide</div>
  </div>
  <nav class="tutorViews" id="tutorTabs" aria-label="Panel sections">
    <button id="showChat" type="button" aria-pressed="true" aria-controls="aiMessages"><svg class="ai-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>Chat</span></button>
    <button id="showHistory" type="button" aria-pressed="false" aria-controls="historyView"><svg class="ai-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span>History</span></button>
  </nav>
  <div id="aiSettings" class="ai-settings" hidden>
    <div id="aiSessionRow" class="ai-session-row" hidden>
      <span id="aiSessionStatus">Signed in</span>
      <button id="aiSignOutBtn" type="button">Sign out</button>
    </div>
    ${aboutTutor}
${localControls ? `    <label>Worker URL <input id="aiUrlInput" type="url" placeholder="https://ned-ai-slides-tutor...workers.dev" /></label>
    <label>Guest / Instructor PIN (optional) <div class="ai-pin-field"><input id="aiPinInput" type="password" placeholder="Leave blank if using Trainee ID" autocapitalize="off" autocorrect="off" spellcheck="false" /><button id="aiPinReveal" type="button" class="ai-pin-reveal" aria-label="Show PIN" aria-pressed="false" title="Show or hide PIN">Show</button></div></label>
    <button id="aiSaveSettings" type="button">Save in browser</button>` : ""}
  </div>
  <form id="aiAuthGate" class="ai-pin-gate ai-auth-gate" aria-labelledby="aiSignInTitle" hidden>
    <div class="ai-auth-hero">
      <span class="ai-auth-kicker">PSEB · NED AI Engineering Bootcamp</span>
      <h3 id="aiSignInTitle">Sign in to AI Tutor</h3>
      <p>Ask any bootcamp question. I can explain a slide, help debug your code or walk you through a project.</p>
      <p>Enter your LMS Trainee ID or guest PIN only in the form below. We use it to check access and apply your daily limit.</p>
    </div>
    <div class="ai-auth-card">
      <div class="ai-auth-tabs" role="tablist" aria-label="Sign-in method">
        <button id="aiModeRosterBtn" type="button" aria-pressed="true">Student ID</button>
        <button id="aiModePinBtn" type="button" aria-pressed="false">Guest PIN</button>
      </div>
      <div id="aiRosterMode">
        <label class="ai-auth-label" for="aiTraineeInput">LMS Trainee ID</label>
        <div class="ai-pin-row">
          <input id="aiTraineeInput" type="text" placeholder="TRN-2026-014440" autocomplete="off" spellcheck="false" />
          <button id="aiSignInBtn" type="submit" class="ai-primary">Sign in</button>
        </div>
      </div>
      <div id="aiPinMode" hidden>
        <p>Ask your instructor for a PIN. It expires up to 24 hours after issue. Guest chats are not saved in History.</p>
        <label class="ai-auth-label" for="aiPinGateInput">Guest PIN</label>
        <div class="ai-pin-row">
          <div class="ai-pin-field">
            <input id="aiPinGateInput" type="password" placeholder="Enter guest PIN" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" />
            <button id="aiPinGateReveal" type="button" class="ai-pin-reveal" aria-label="Show PIN" aria-pressed="false" title="Show or hide PIN">Show</button>
          </div>
          <button id="aiUnlockBtn" type="submit" class="ai-primary">Unlock</button>
        </div>
      </div>
      <div id="aiAuthFeedback" class="ai-auth-feedback" role="alert" aria-live="polite" hidden></div>
    </div>
    <div class="ai-auth-privacy">
      <p><strong>In chat</strong>, start with a question like “I missed two classes. Where should I start?” No need to repeat your sign-in details. Leave personal information out of code and error messages.</p>
      <p>Student chats are saved in this browser by default. On a shared computer, open <strong>History</strong> and turn off <strong>Save on this device</strong>.</p>
    </div>
    ${aboutTutor}
  </form>
  <div class="ai-status-strip">
    <button id="aiIdentityChip" type="button" class="ai-identity" title="Sign in with your LMS Trainee ID">Not signed in</button>
    <div class="ai-quota-wrap">
      <div class="ai-quota-primary">
        <span id="aiQuotaBadge" class="ai-quota" title="Your remaining daily allowance. Shared free capacity may run out sooner.">200 / 200 left</span>
        <span id="aiResetMeta" class="ai-reset" title="Daily quota resets at 00:00 UTC">Resets 00:00 UTC</span>
      </div>
      <div class="ai-quota-secondary">
        <span id="aiReplyCap" class="ai-reset"></span>
        <span id="aiTokens" class="ai-reset" title="Output from successful fresh answers only. Excludes routing, prompts and retries."></span>
      </div>
    </div>
  </div>
  <section id="historyView" aria-label="Local chat history" hidden>
    <div id="historyIndex">
      <div class="savedHead"><h2>Saved chats</h2><button id="deleteChats" type="button" hidden>Delete all</button></div>
      <div class="ai-privacy-bar">
        <div id="chatNotice" role="status"></div>
        <label class="ai-save-toggle"><input id="saveChats" type="checkbox" autocomplete="off"> Save on this device</label>
      </div>
      <p id="historyEmpty">No saved chats on this device yet. Signed-in chats save automatically in this browser. Turn off Save on this device on shared computers.</p>
      <div id="chatList"></div>
      <nav id="historyTools" aria-label="Chat history pages" hidden>
        <button id="olderBack" type="button">Previous</button>
        <span id="historyPage" aria-live="polite"></span>
        <button id="olderNext" type="button">Next</button>
      </nav>
      <p>Saving is on by default in this browser only. Keeps the latest 30 chats. Turn off on shared devices.</p>
      <details><summary>How chat privacy works</summary><p>Our server does not store your conversation history. Saved chats are encrypted in this browser and locked behind your sign-in. The tutor sends your question and recent context for processing, and only standard slide prompts can reuse a shared answer. On shared lab computers, sign out when you finish or turn off Save on this device.</p></details>
    </div>
    <div id="historyDetail" hidden>
      <div class="savedHead"><button id="backToChats" type="button">‹ Saved chats</button><button id="deleteChat" type="button">Delete chat</button></div>
      <h2 id="savedTitle"></h2>
      <div id="savedMessages"></div>
    </div>
  </section>
  <section id="revisionDialog" class="ai-learning-view" aria-label="Revision, Guide and Live" hidden></section>
  <div id="aiMessages" class="ai-messages" aria-live="polite">
    <div class="ai-row ai-row-bot">
      <span class="ai-avatar ai-avatar-bot" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><path d="M6 8h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z"/><path d="M9 13h.01"/><path d="M15 13h.01"/></svg></span>
      <div class="ai-row-content">
        <div class="ai-msg ai-bot">What are you working on in the bootcamp? Try “Explain this slide with a simple example.”</div>
      </div>
    </div>
  </div>
  <div class="ai-composer-dock">
    <div class="ai-chat-toolbar">
      <div class="ai-chat-toolbar-row">
        <div class="ai-presets">
          <button type="button" data-follow="Explain" data-ai-preset="Explain this slide simply for a complete beginner." aria-label="Explain simply" title="Simplify the current discussion">Explain</button>
          <button type="button" data-follow="Steps" data-ai-preset="Walk through the math or code on this slide step by step." aria-label="Step-by-step" title="Walk through the steps">Steps</button>
          <button type="button" data-follow="Pitfalls" data-ai-preset="What is one common beginner mistake on this slide?" aria-label="Common mistake" title="Show a common beginner mistake">Pitfalls</button>
          <button type="button" data-follow="Visualize" data-ai-preset="Show the main idea on this slide visually with labels and units.">Visualize</button>
          <button type="button" data-follow="Python" data-ai-preset="Show a small Python example for this slide with comments and output.">Python</button>
          <button type="button" data-follow="DeepDive" data-ai-preset="Give me a deeper intuition for this slide with concrete examples and curated resources." title="Deeper intuition and curated resources">Deep dive</button>
          <button type="button" data-ai-preset="Explain this slide simply for a complete beginner." title="Return to the slide on screen">This slide</button>
          ${projectQuestion ? `<button type="button" data-ai-preset="${projectQuestion}" title="Walk through this module's project">Project</button>` : ""}
        </div>
        <div class="ai-chat-toolbar-actions">
          ${projectQuestion ? `<select id="miniProjectPicker" aria-label="Choose a mini-project or lab"><option value="">Mini-projects</option>${[1,2,3].map(week=>`<optgroup label="Week ${week}">${miniProjects.filter(([,path])=>path.startsWith("week"+week+"/")).map(([name])=>`<option>${esc(name)}</option>`).join("")}</optgroup>`).join("")}</select>` : ""}
          <button type="button" id="compactChat" hidden title="Summarize earlier turns locally (0 AI tokens) to free context">Compact</button>
          <button type="button" id="clearChat">New chat</button>
        </div>
      </div>
      <div id="aiContext">
        <div class="contextReadout">
          <span id="contextSize" title="Recent conversation across slides. Each model uses the history that fits.">Fresh chat</span>
          <span id="contextChars">~0 / 4,000 tokens</span>
          <progress id="contextMeter" aria-label="History used in this conversation" value="0" max="4000"></progress>
        </div>
      </div>
    </div>
    <form id="aiForm" class="ai-form">
      <textarea id="aiInput" rows="2" placeholder="Ask about a bootcamp lesson, lab or project…"></textarea>
      <div class="ai-form-actions">
        <button id="aiCopyBtn" type="button"><svg class="ai-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span>Copy slide prompt</span></button>
        <button id="aiSendBtn" type="submit" class="ai-primary"><span>Ask</span><svg class="ai-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
      </div>
    </form>
  </div>
</aside>
<div class="help" id="helpPanel"><h2>Presentation controls</h2><dl><dt>→ / Space</dt><dd>Next step, or next slide</dd><dt>←</dt><dd>Previous step, or previous slide</dd><dt>Home / End</dt><dd>First or last slide</dd><dt>O</dt><dd>Overview slide</dd>${outlineHelp}<dt>Q</dt><dd>Ask AI tutor about this slide</dd><dt>N</dt><dd>Speaker notes</dd><dt>T</dt><dd>Toggle light / dark theme (projector mode)</dd><dt>H</dt><dd>Show or hide the shortcuts and buttons</dd><dt>Esc</dt><dd>Close this panel</dd></dl></div>
<script type="module">
${runtime}
${deck.interactions ? new Bun.Transpiler({loader:"ts"}).transformSync(await Bun.file(resolve(dirname(slidesFile), deck.interactions)).text()) : ""}
</script>
${learningEnabled ? `<script type="module">${learningScript}</script>` : ""}
</body>
</html>`;

await Bun.write(outFile, html); // creates dist/ if it is missing
console.log(`Wrote ${slides.length} slides to ${outFile}`);

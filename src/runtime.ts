import {tutorActions} from "./tutor-actions";
import {escapeAiHtml, formatAiReply, formatInlineAi} from "./chat-format";
// agent-slides runtime: runs in the browser, inlined into the built deck by src/build.ts (its types are stripped).
// Navigation, reveal steps, speaker notes, the shortcut bar, and shrinking an overfull slide a little to fit.

interface AgentSlides {
  steps: (id: string) => number;
  reveal: (id: string, n: number) => void;
}

declare global {
  interface Window {
    agentSlides: AgentSlides;
  }
}

const slides = [...document.querySelectorAll<HTMLElement>(".slide")];
const progress = document.getElementById("progress");
const notesPanel = document.getElementById("notesPanel");
const helpPanel = document.getElementById("helpPanel");
const aiToggle = document.getElementById("aiToggle");
const aiPanel = document.getElementById("aiPanel");
const aiResizeHandle = document.getElementById("aiResizeHandle");
const aiSlideMeta = document.getElementById("aiSlideMeta");
const aiIdentityChip = document.getElementById("aiIdentityChip");
const aiQuotaBadge = document.getElementById("aiQuotaBadge");
const aiResetMeta = document.getElementById("aiResetMeta");
const aiSettings = document.getElementById("aiSettings");
const aiSessionRow = document.getElementById("aiSessionRow");
const aiSessionStatus = document.getElementById("aiSessionStatus");
const aiSignOutBtn = document.getElementById("aiSignOutBtn");
const aiAuthGate = document.getElementById("aiAuthGate") as HTMLFormElement | null;
const aiRosterMode = document.getElementById("aiRosterMode");
const aiPinMode = document.getElementById("aiPinMode");
const aiTraineeInput = document.getElementById("aiTraineeInput") as HTMLInputElement | null;
const aiPinGateInput = document.getElementById("aiPinGateInput") as HTMLInputElement | null;
const aiSignInBtn = document.getElementById("aiSignInBtn") as HTMLButtonElement | null;
const aiUnlockBtn = document.getElementById("aiUnlockBtn") as HTMLButtonElement | null;
const aiAuthFeedback = document.getElementById("aiAuthFeedback");
const aiModeRosterBtn = document.getElementById("aiModeRosterBtn");
const aiModePinBtn = document.getElementById("aiModePinBtn");
const aiUrlInput = document.getElementById("aiUrlInput") as HTMLInputElement | null;
const aiPinInput = document.getElementById("aiPinInput") as HTMLInputElement | null;
const aiMessages = document.getElementById("aiMessages");
const aiForm = document.getElementById("aiForm");
const aiInput = document.getElementById("aiInput") as HTMLTextAreaElement | null;
const aiSendBtn = document.getElementById("aiSendBtn") as HTMLButtonElement | null;
const aiCopyBtn = document.getElementById("aiCopyBtn") as HTMLButtonElement | null;
const AI_URL_KEY = "ned-slides-ai-url";
const AI_PIN_KEY = "ned-slides-ai-pin";
const AI_TOKEN_KEY = "ned-slides-student-token";
const AI_COHORT_KEY = "ned-slides-student-cohort";
const AI_TRN_KEY = "ned-slides-student-trn";
const AI_WIDTH_KEY = "ned-slides-ai-width";
const AI_STUDENT_ID_KEY = "ned-slides-student-id";
const AI_DAY_COUNT_KEY = "ned-slides-ai-day-count";
const AI_DRAWER_DEFAULT_W = 540;
const AI_DRAWER_MIN_W = 340;
const AI_DRAWER_MAX_W = 860;
const AI_DRAWER_MAX_RATIO = 0.78;
const AI_COOLDOWN_MS = 4000;
const AI_DAILY_LIMIT = 200;
const AI_SOFT_DAILY_LIMIT = 160;
let lastAskAt = 0;
let authGateMode: "roster" | "pin" = "roster";
let authEnforcedByServer = false;
let lastPinExpiresAt: string | null = null;
let guestPin = "";
let expiryTimer: number | undefined;
const guestKey = "ned-guest-session-v1";
function clearGuest() {
  guestPin = "";
  clearTimeout(expiryTimer);
  lastPinExpiresAt = null;
  try { sessionStorage.removeItem(guestKey); } catch {}
}
function acceptGuest(pin:string, expires:string) {
  const remaining = Date.parse(expires) - Date.now();
  if (!pin || !Number.isFinite(remaining) || remaining <= 0) return false;
  guestPin = pin;
  lastPinExpiresAt = expires;
  try { sessionStorage.setItem(guestKey,JSON.stringify({pin,expires})); } catch {}
  clearTimeout(expiryTimer);
  expiryTimer = window.setTimeout(() => {
    clearGuest();
    if (getStudentToken()) return;
    newConversation();
    authEnforcedByServer = true;
    showAuthGate(true,"pin");
    setAuthFeedback("Your guest PIN expired. Ask your instructor for a new one.","error");
  },Math.min(remaining,43200000));
  return true;
}
try {
 const saved=JSON.parse(sessionStorage.getItem(guestKey) ?? "null");
 if (saved && !acceptGuest(saved.pin,saved.expires)) clearGuest();
} catch { clearGuest(); }
let lastResetIso: string | undefined;
let resetMetaTimer: ReturnType<typeof setInterval> | undefined;
let currentDrawerWidth = AI_DRAWER_DEFAULT_W;
let isResizingDrawer = false;
const colorSchemeMeta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
const THEME_KEY = "color-scheme";

function getStoredScheme(): "light" | "dark" | null {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function getSystemScheme(): "light" | "dark" {
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyScheme(value: "light" | "dark" | null): void {
  if (colorSchemeMeta) {
    colorSchemeMeta.content = value ?? "light dark";
  }
  if (value) {
    document.documentElement.dataset.theme = value;
  } else {
    delete document.documentElement.dataset.theme;
  }
}

function toggleTheme(): void {
  const currentScheme = getStoredScheme() ?? (colorSchemeMeta?.content === "light" || colorSchemeMeta?.content === "dark" ? colorSchemeMeta.content : getSystemScheme());
  const target: "light" | "dark" = currentScheme === "dark" ? "light" : "dark";
  const system = getSystemScheme();
  try {
    if (target !== system) {
      localStorage.setItem(THEME_KEY, target);
      applyScheme(target);
    } else {
      localStorage.removeItem(THEME_KEY);
      applyScheme(null);
    }
  } catch {
    applyScheme(target);
  }
}

addEventListener("storage", (event: StorageEvent) => {
  if (event.key === THEME_KEY || event.key === null) {
    applyScheme(getStoredScheme());
  }
});

// Fit: if a slide's content is a little too big for its stage, zoom it down (never below 88%). The checker
// (src/check.ts) measures before this runs, so a deck does not quietly shrink until it is unreadable.
function fitSlides(): void {
  document.querySelectorAll<HTMLElement>(".stage main").forEach((main) => {
    main.style.zoom = "";
    let zoom = 1;
    while ((main.scrollHeight > main.clientHeight + 2 || main.scrollWidth > main.clientWidth + 2) && zoom > 0.88) {
      zoom -= 0.02;
      main.style.zoom = String(zoom);
    }
  });
}
void document.fonts.ready.then(fitSlides);
let resizeTimer: ReturnType<typeof setTimeout> | undefined;
addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    fitSlides();
    applyDrawerWidth(currentDrawerWidth, false);
  }, 150);
});

// Reveal: on a slide marked `reveal: true`, these parts appear one per key press, in page order.
const REVEALABLE = [
  ".explain-points > article", ".split li", ".sequence > li", ".demo-steps > li", ".demo-rule", "tbody > tr",
  ".checklist > li", ".exercise li", ".shots > figure", ".explain-takeaway", ".slide-note",
].join(",");
const items = (slide: HTMLElement): HTMLElement[] => (slide.hasAttribute("data-reveal") ? [...slide.querySelectorAll<HTMLElement>(REVEALABLE)] : []);
const shown = new Map<HTMLElement, number>(slides.map((slide) => [slide, 0]));
const apply = (slide: HTMLElement): void => {
  const count = shown.get(slide) ?? 0;
  items(slide).forEach((item, index) => {
    item.classList.add("rv");
    item.classList.toggle("rv-hidden", index >= count);
  });
};
slides.forEach(apply);

const current = (): number => slides.reduce((best, slide, index) => {
  const distance = Math.abs(slide.getBoundingClientRect().top);
  return distance < best.distance ? { index, distance } : best;
}, { index: 0, distance: Infinity }).index;

const go = (index: number): HTMLElement | undefined => {
  const slide = slides[Math.max(0, Math.min(slides.length - 1, index))];
  slide?.scrollIntoView({ block: "start" });
  return slide;
};

function next(): void {
  const slide = slides[current()];
  if (!slide) {
    return;
  }
  const count = shown.get(slide) ?? 0;
  if (count < items(slide).length) {
    shown.set(slide, count + 1);
    apply(slide);
    return;
  }
  const target = go(current() + 1);
  if (target && target !== slide) {
    shown.set(target, 0);
    apply(target);
  }
}

function back(): void {
  const slide = slides[current()];
  if (!slide) {
    return;
  }
  const count = shown.get(slide) ?? 0;
  if (count > 0) {
    shown.set(slide, count - 1);
    apply(slide);
    return;
  }
  const target = go(current() - 1);
  if (target && target !== slide) {
    shown.set(target, items(target).length);
    apply(target);
  }
}

// Speaker notes: N shows the current slide's notes in a panel at the bottom of the screen, never on the slide.
function showNotes(): void {
  if (!notesPanel || !document.body.classList.contains("notes-on")) {
    return;
  }
  const notes = slides[current()]?.querySelector(".slide-notes");
  notesPanel.innerHTML = notes ? notes.innerHTML : "<em>No notes for this slide.</em>";
  notesPanel.scrollTop = 0;
}

function goTo(target: string): void {
  const slide = document.getElementById(target) ?? document.querySelector(`.slide[data-part="${target}"]`);
  slide?.scrollIntoView({ block: "start" });
}

function getSlideBrief(index: number): { id: string; index: number; title: string; preview: string } | null {
  const slide = slides[index];
  if (!slide) return null;
  const title = (slide.querySelector("h1, h2")?.textContent ?? slide.id).replace(/\s+/g, " ").trim();
  const mainEl = slide.querySelector("main") as HTMLElement | null;
  const rawText = (mainEl?.innerText || mainEl?.textContent || "").replace(/\s+/g, " ").trim();
  const withoutTitle = rawText.startsWith(title) ? rawText.slice(title.length).trim() : rawText;
  const preview = withoutTitle.length > 180 ? `${withoutTitle.slice(0, 177).trimEnd()}...` : withoutTitle;
  return { id: slide.id, index, title, preview };
}

function getActiveSlideContext(): { id: string; title: string; text: string } {
  const activeIdx = current();
  const slide = slides[activeIdx];
  if (!slide) return { id: "unknown", title: "Current slide", text: "" };
  const title = (slide.querySelector("h1, h2")?.textContent ?? slide.id).replace(/\s+/g, " ").trim();
  const mainEl = slide.querySelector("main") as HTMLElement | null;
  const rawText = (mainEl?.innerText || mainEl?.textContent || "").trim();
  const baseText = rawText
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
  const prevSlide = getSlideBrief(activeIdx - 1);
  const nextSlide = getSlideBrief(activeIdx + 1);
  const neighbors = [
    prevSlide ? `Previous slide: ${prevSlide.title}` : "",
    nextSlide ? `Next slide: ${nextSlide.title}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  const combined = neighbors ? `${baseText}\n\n${neighbors}` : baseText;
  const mainText = combined.length > 3200
    ? `${baseText.slice(0, Math.max(0, 3198 - neighbors.length))}\n\n${neighbors}`.slice(0, 3200)
    : combined;
  return { id: slide.id, title, text: mainText };
}

const NEXT_SLIDE_RE =
  /^(?:what(?:'s|\s+is)?\s+(?:the\s+|on\s+the\s+)?|show(?:\s+me)?\s+(?:the\s+)?)?(?:next|upcoming)\s+slide\??$|^what(?:'s|\s+is)\s+coming\s+(?:up\s+)?next\??$/i;
const PREV_SLIDE_RE =
  /^(?:what(?:'s|\s+is)?\s+(?:the\s+|on\s+the\s+)?|show(?:\s+me)?\s+(?:the\s+)?)?(?:previous|prev)\s+slide\??$/i;

function answerSlideNavigation(question: string, slideId: string): boolean {
  const isNext = NEXT_SLIDE_RE.test(question);
  const isPrev = PREV_SLIDE_RE.test(question);
  if (!isNext && !isPrev) return false;
  const activeIdx = current();
  const target = getSlideBrief(activeIdx + (isNext ? 1 : -1));
  appendAiMessage("user", question);
  if (aiInput) aiInput.value = "";
  if (!target) {
    const plain = isNext
      ? `You are already on the last slide of this deck (Slide ${activeIdx + 1} of ${slides.length}).`
      : `You are already on the first slide of this deck (Slide 1 of ${slides.length}).`;
    appendAiMessage("bot", `${plain}\n\nSlide navigator · 0 AI tokens`);
    rememberTurn(slideId, question, plain);
    showContext();
    return true;
  }
  const heading = isNext ? "Next slide" : "Previous slide";
  const previewLine = target.preview ? `\n\n${target.preview}` : "";
  const plain = `${heading} (Slide ${target.index + 1} of ${slides.length}): **${target.title}**${previewLine}`;
  const node = appendAiMessage("bot", `${plain}\n\nSlide navigator · 0 AI tokens`);
  const actions = document.createElement("div");
  actions.className = "ai-msg-meta";
  const jumpBtn = document.createElement("button");
  jumpBtn.type = "button";
  jumpBtn.textContent = "Go to slide →";
  jumpBtn.onclick = () => goTo(target.id);
  actions.append(jumpBtn);
  node?.append(actions);
  rememberTurn(slideId, question, `${heading} (Slide ${target.index + 1} of ${slides.length}): ${target.title}`);
  showContext();
  return true;
}

// The independently bundled revision UI uses this bridge without opening the tutor.
if(document.body.dataset.deck) Object.assign(window,{revisionHost:{
  current:()=>getActiveSlideContext().id,goTo,token:getStudentToken,url:getConfiguredAiUrl,
  closeTutor:()=>toggleAiPanel(false),
  openLearning:(tabId:string)=>{
    toggleAiPanel(true);
    setPanelView("learning",tabId);
  },
  closeLearning:()=>setPanelView("chat"),
  ask:(question:string,example:string)=>{
    toggleAiPanel(true);
    setPanelView("chat");
    void askSlideAi(question,false,getActiveSlideContext(),example.slice(0,1800),true);
  },
  askViva: async (payload: {
    question: string;
    context: string;
    slideId: string;
    slideTitle: string;
    slideText: string;
    deckTitle: string;
  }): Promise<{ answer: string; latencyMs: number }> => {
    const baseUrl = getConfiguredAiUrl();
    if (!baseUrl) {
      throw new Error("No tutor endpoint configured.");
    }
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    const token = getStudentToken();
    const pin = getConfiguredAiPin();
    const studentId = getStudentId();
    if (token) headers["X-Student-Token"] = token;
    if (pin) headers["X-Class-Pin"] = pin;
    if (studentId) headers["X-Student-Id"] = studentId;
    if (!token && !pin && !localConnectionControls) {
      throw new Error("Sign in through the Chat tab with your Trainee ID or guest PIN first.");
    }
    const bodyJson = JSON.stringify({
      ...payload,
      softOverflow: getDailyFreshCount() >= AI_SOFT_DAILY_LIMIT,
    });
    const retryDelaysMs = [800, 1800];
    const started = performance.now();
    let lastErr: unknown = null;
    for (let attempt = 0; attempt <= retryDelaysMs.length; attempt++) {
      try {
        const res = await fetch(`${baseUrl}/ask`, {
          method: "POST",
          headers,
          body: bodyJson,
        });
        if (res.status === 502 || res.status === 503 || res.status === 504) {
          lastErr = new Error(`HTTP ${res.status}`);
        } else {
          const data = (await res.json()) as {
            answer?: string;
            detail?: string;
            error?: string;
          };
          if (!res.ok || !data.answer) {
            throw new Error(data.detail || data.error || `HTTP ${res.status}`);
          }
          return { answer: data.answer, latencyMs: performance.now() - started };
        }
      } catch (err) {
        if (err instanceof TypeError) {
          lastErr = new Error(
            "Cannot reach tutor server (network or CORS blocked). Check your connection or open the published slides.",
          );
        } else {
          throw err;
        }
      }
      if (attempt < retryDelaysMs.length) {
        await new Promise((r) => setTimeout(r, retryDelaysMs[attempt]));
      }
    }
    throw lastErr instanceof Error ? lastErr : new Error("Failed to reach tutor.");
  },
}});
function updateAiMeta(): void {
  showContext();
  if (!aiSlideMeta) return;
  const ctx = getActiveSlideContext();
  aiSlideMeta.textContent = ctx.title;
  aiSlideMeta.title = ctx.title;
}

const AI_REPO_BLOB_BASE = "https://github.com/ZafarAli110/ned-ai-bootcamp/blob/main/";

function formatRepoSourceLink(rawPath: string): string {
  const clean = rawPath.trim().replace(/^\/+/, "");
  if (!clean || clean.includes("..") || clean.includes("://")) {
    return `<code>${escapeAiHtml(rawPath)}</code>`;
  }
  if (clean.startsWith("guide/")) {
    const title = escapeAiHtml(clean.slice("guide/".length));
    return `<button type="button" class="ai-source-link ai-guide-source" data-guide-source="${title}">Open guide · ${title}</button>`;
  }
  if (clean.startsWith("slides/")) {
    const rest = clean.slice("slides/".length);
    const [deckSlug, slideId] = rest.split("#");
    if (!deckSlug) return `<code>${escapeAiHtml(clean)}</code>`;
    const href = slideId
      ? `../${encodeURIComponent(deckSlug)}/index.html#${encodeURIComponent(slideId)}`
      : `../${encodeURIComponent(deckSlug)}/index.html`;
    return `<a class="ai-source-link" href="${href}" target="_blank" rel="noopener noreferrer">${escapeAiHtml(rest)} ↗</a>`;
  }
  if (clean.startsWith("curriculum/")) {
    const modNum = clean.match(/module-0?(\d+)/)?.[1];
    const label = modNum ? `Module ${modNum} curriculum` : clean;
    return `<code>${escapeAiHtml(label)}</code>`;
  }
  return `<a class="ai-source-link" href="${AI_REPO_BLOB_BASE}${encodeURI(clean)}" target="_blank" rel="noopener noreferrer">${escapeAiHtml(clean)} ↗</a>`;
}

type AnswerEvidence = { confidence?: string; excerpts?: {path: string; quote: string}[] };
function renderEvidence(data: AnswerEvidence): string {
  const excerpts = data.excerpts ?? [];
  const uncertain = data.confidence === "uncertain";
  const cited = data.confidence === "excerpt" && excerpts.length > 0;
  const label = uncertain ? "Low confidence" : cited ? "Course excerpt matched" : "General AI answer";
  const hint = uncertain ? "Check with your trainer before relying on this answer."
    : cited ? "The quote matches the course. Check the explanation against it."
    : "No course quote was confirmed. Check important details.";
  const quotes = excerpts.map(({path, quote}) =>
    `<blockquote>${escapeAiHtml(quote)}<br>${formatRepoSourceLink(path)}</blockquote>`).join("");
  return `<details class="ai-evidence${uncertain ? " uncertain" : ""}"><summary>${label}</summary><div>${hint}${quotes}</div></details>`;
}

function wireCodeCopy(container: HTMLElement | null): void {
  if (!container) return;
  container.addEventListener("click", (event) => {
    const target = event.target instanceof HTMLElement ? event.target.closest<HTMLButtonElement>("button.ai-code-copy") : null;
    if (!target) return;
    const codeEl = target.closest(".ai-code-block")?.querySelector("pre code");
    const text = codeEl?.textContent ?? "";
    if (!text) return;
    navigator.clipboard?.writeText(text).then(
      () => {
        target.textContent = "Copied";
        window.setTimeout(() => {
          target.textContent = "Copy";
        }, 1500);
      },
      () => {
        target.textContent = "Select & copy";
      },
    );
  });
}
wireCodeCopy(aiMessages);
wireCodeCopy(document.getElementById("savedMessages"));

function formatAiError(raw: string): string {
  const trimmed = raw.trim();
  const withPrefix = /^(?:\*\*Notice:\*\*|Notice:)/i.test(trimmed) ? trimmed : `**Notice:** ${trimmed}`;
  return formatAiReply(withPrefix);
}

function makeAvatar(role: "user" | "bot"): HTMLSpanElement {
  const wrap = document.createElement("span");
  wrap.className = `ai-avatar ai-avatar-${role}`;
  wrap.setAttribute("aria-hidden", "true");
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("width", "14");
  svg.setAttribute("height", "14");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  const paths =
    role === "user"
      ? ["M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2", "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"]
      : ["M12 8V4H8", "M6 8h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z", "M9 13h.01", "M15 13h.01"];
  for (const d of paths) {
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", d);
    svg.append(path);
  }
  wrap.append(svg);
  return wrap;
}

function appendAiMessage(role: "user" | "bot" | "error", text: string): HTMLElement | null {
  if (!aiMessages) return null;
  const isUser = role === "user";
  if (role === "error") aiMessages.querySelector(".ai-row-error:last-child")?.remove();
  const row = document.createElement("div");
  row.className = `ai-row ${isUser ? "ai-row-user" : role === "error" ? "ai-row-bot ai-row-error" : "ai-row-bot"}`;
  const content = document.createElement("div");
  content.className = "ai-row-content";
  const div = document.createElement("div");
  div.className = `ai-msg ${isUser ? "ai-user" : role === "error" ? "ai-err" : "ai-bot"}`;
  div.innerHTML = isUser ? escapeAiHtml(text) : role === "error" ? formatAiError(text) : formatAiReply(text);
  content.append(div);
  if (isUser) {
    row.append(content, makeAvatar("user"));
  } else {
    row.append(makeAvatar("bot"), content);
  }
  aiMessages.appendChild(row);
  aiMessages.scrollTop = aiMessages.scrollHeight;
  return div;
}

// Production does not ship the local configuration form. Ignore any old
// browser override before sending chat, session or revision requests.
const localConnectionControls = !!aiUrlInput && !!aiPinInput &&
  (location.protocol === "file:" || ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname));
function getConfiguredAiUrl(): string {
  if (!localConnectionControls) return (aiPanel?.dataset.aiUrl ?? "").trim().replace(/\/+$/, "");
  let saved = "";
  try {
    saved = localStorage.getItem(AI_URL_KEY) ?? "";
  } catch {
    saved = "";
  }
  const fallback = aiPanel?.dataset.aiUrl ?? "";
  return (saved || fallback).trim().replace(/\/+$/, "");
}

function getConfiguredAiPin(): string {
  if (!localConnectionControls) return guestPin;
  try {
    return (localStorage.getItem(AI_PIN_KEY) ?? "").trim();
  } catch {
    return "";
  }
}

function getStudentToken(): string {
  try {
    return (localStorage.getItem(AI_TOKEN_KEY) ?? "").trim();
  } catch {
    return "";
  }
}

function getStudentCohort(): string {
  try {
    return (localStorage.getItem(AI_COHORT_KEY) ?? "").trim();
  } catch {
    return "";
  }
}

function getStudentTrn(): string {
  try {
    return (localStorage.getItem(AI_TRN_KEY) ?? "").trim().toUpperCase();
  } catch {
    return "";
  }
}

function formatShortLocalTime(iso: string): string {
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) return "";
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(parsed));
}

function clearStudentSession(): void {
  try {
    localStorage.removeItem(AI_TOKEN_KEY);
    localStorage.removeItem(AI_COHORT_KEY);
    localStorage.removeItem(AI_TRN_KEY);
  } catch {
    // Ignore storage errors.
  }
  lastPinExpiresAt = null;
  window.dispatchEvent(new Event("revision-session"));
  document.getElementById("aiReplyCap")?.replaceChildren();
  showDailyTokens({});
  updateSessionStatus();
}

function updateSessionStatus(): void {
  const token = getStudentToken();
  const cohort = getStudentCohort();
  const trn = getStudentTrn();
  const pin = getConfiguredAiPin();
  const pinExpiry = lastPinExpiresAt ? formatShortLocalTime(lastPinExpiresAt) : "";

  if (aiSessionRow && aiSessionStatus) {
    if (token) {
      aiSessionRow.hidden = false;
      const label = trn || "Signed in";
      aiSessionStatus.textContent = cohort ? `${label} · ${cohort}` : label;
    } else if (pin) {
      aiSessionRow.hidden = false;
      aiSessionStatus.textContent = pinExpiry ? `Guest PIN (expires ${pinExpiry})` : "Guest PIN";
    } else {
      aiSessionRow.hidden = true;
      aiSessionStatus.textContent = "";
    }
  }

  if (aiIdentityChip) {
    if (token) {
      aiIdentityChip.textContent = trn || "Signed in";
      aiIdentityChip.classList.add("signed-in");
      aiIdentityChip.title = cohort ? `Signed in (${cohort}). Click for session options.` : "Signed in with Trainee ID. Click for session options.";
    } else if (pin) {
      aiIdentityChip.textContent = pinExpiry ? `Guest PIN · exp ${pinExpiry}` : "Guest PIN";
      aiIdentityChip.classList.add("signed-in");
      aiIdentityChip.title = pinExpiry
        ? `Unlocked with temporary Guest PIN (expires ${pinExpiry}). Click for session options.`
        : "Unlocked with temporary Class PIN. Click for session options.";
    } else if (aiAuthGate && !aiAuthGate.hidden) {
      aiIdentityChip.textContent = authEnforcedByServer ? "Not signed in" : "Sign in / PIN";
      aiIdentityChip.classList.remove("signed-in");
      aiIdentityChip.title = authEnforcedByServer
        ? "Sign in with your LMS Trainee ID"
        : "Hide sign-in form";
    } else {
      aiIdentityChip.textContent = localConnectionControls ? "Open access" : "Not signed in";
      aiIdentityChip.classList.remove("signed-in");
      aiIdentityChip.title = "Click to sign in with your LMS Trainee ID";
    }
  }
}

function getMaxDrawerWidth(): number {
  return Math.max(AI_DRAWER_MIN_W, Math.min(AI_DRAWER_MAX_W, Math.floor(window.innerWidth * AI_DRAWER_MAX_RATIO)));
}

function clampDrawerWidth(px: number): number {
  return Math.round(Math.max(AI_DRAWER_MIN_W, Math.min(getMaxDrawerWidth(), px)));
}

function syncAiViewportHeight(): void {
  if (!aiPanel) return;
  if (aiPanel.classList.contains("show") && window.innerWidth <= 640 && window.visualViewport) {
    aiPanel.style.setProperty("--ai-viewport-h", `${Math.round(window.visualViewport.height)}px`);
  } else {
    aiPanel.style.removeProperty("--ai-viewport-h");
  }
}

function applyDrawerWidth(px: number, persist = false): number {
  const maxWidth = getMaxDrawerWidth();
  const clamped = clampDrawerWidth(px);
  currentDrawerWidth = clamped;
  if (window.innerWidth <= 640) {
    aiPanel?.style.removeProperty("--ai-drawer-w");
  } else {
    aiPanel?.style.setProperty("--ai-drawer-w", `${clamped}px`);
  }
  aiResizeHandle?.setAttribute("aria-valuemax", String(maxWidth));
  aiResizeHandle?.setAttribute("aria-valuenow", String(clamped));
  syncAiViewportHeight();
  if (persist) {
    try {
      localStorage.setItem(AI_WIDTH_KEY, String(clamped));
    } catch {
      // Ignore storage errors.
    }
  }
  return clamped;
}

function getDefaultDrawerWidth(): number {
  return clampDrawerWidth(
    Math.min(AI_DRAWER_DEFAULT_W, Math.round(window.innerWidth * 0.42)),
  );
}

function getStoredDrawerWidth(): number {
  try {
    const raw = Number(localStorage.getItem(AI_WIDTH_KEY));
    return Number.isFinite(raw) && raw > 0 ? raw : getDefaultDrawerWidth();
  } catch {
    return getDefaultDrawerWidth();
  }
}

function getNextQuotaResetMs(overrideIso?: string): number {
  if (overrideIso) {
    const parsed = Date.parse(overrideIso);
    if (Number.isFinite(parsed) && parsed > Date.now()) {
      return parsed;
    }
  }
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
}

function formatRemainingDuration(ms: number): string {
  const totalMinutes = Math.max(1, Math.ceil(ms / 60_000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const intlWithDuration = Intl as unknown as {
    DurationFormat?: new (
      locale?: string,
      options?: Record<string, string>,
    ) => { format: (duration: Record<string, number>) => string };
  };
  if (typeof intlWithDuration.DurationFormat === "function") {
    try {
      const formatter = new intlWithDuration.DurationFormat(undefined, { style: "narrow" });
      return formatter.format({ hours, minutes });
    } catch {
      // Fall through to simple formatting.
    }
  }
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

function updateResetMeta(overrideIso?: string): void {
  if (!aiResetMeta) return;
  const resetMs = getNextQuotaResetMs(overrideIso ?? lastResetIso);
  const resetDate = new Date(resetMs);
  const localTime = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(resetDate);
  const countdown = formatRemainingDuration(Math.max(0, resetMs - Date.now()));
  aiResetMeta.textContent = `Resets ${localTime} (in ${countdown})`;
  aiResetMeta.title = "Daily quota resets at 00:00 UTC";
}

applyDrawerWidth(getStoredDrawerWidth(), false);
updateResetMeta();
updateSessionStatus();

function getStudentId(): string {
  try {
    const existing = localStorage.getItem(AI_STUDENT_ID_KEY);
    if (existing) return existing;
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `stu-${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`;
    localStorage.setItem(AI_STUDENT_ID_KEY, generated);
    return generated;
  } catch {
    return "";
  }
}

function getUtcDayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function getDailyFreshCount(): number {
  try {
    const raw = localStorage.getItem(AI_DAY_COUNT_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { date?: string; count?: number };
    return parsed.date === getUtcDayKey() && typeof parsed.count === "number" ? parsed.count : 0;
  } catch {
    return 0;
  }
}

function incrementDailyFreshCount(): void {
  try {
    const nextCount = getDailyFreshCount() + 1;
    localStorage.setItem(AI_DAY_COUNT_KEY, JSON.stringify({ date: getUtcDayKey(), count: nextCount }));
  } catch {
    // Ignore storage errors in restricted browsers.
  }
}

function setDailyFreshCount(count: number): void {
  try {
    localStorage.setItem(AI_DAY_COUNT_KEY, JSON.stringify({ date: getUtcDayKey(), count: Math.max(0, count) }));
  } catch {
    // Ignore storage errors in restricted browsers.
  }
}

function updateQuotaBadge(remaining: number, limit: number): void {
  if (!aiQuotaBadge) return;
  const safeRemaining = Math.max(0, remaining);
  const isLow = safeRemaining <= 15;
  aiQuotaBadge.textContent = `${isLow ? "! " : ""}${safeRemaining} / ${limit} left`;
  aiQuotaBadge.classList.toggle("low", isLow);
}

function setAuthFeedback(
  message: string,
  kind: "error" | "info" = "error",
  invalidInput?: HTMLInputElement | null,
): void {
  if (!aiAuthFeedback) return;
  aiAuthFeedback.hidden = false;
  aiAuthFeedback.classList.toggle("info", kind === "info");
  aiAuthFeedback.innerHTML = kind === "error" ? formatAiError(message) : escapeAiHtml(message);
  if (invalidInput) {
    invalidInput.setAttribute("aria-invalid", "true");
    invalidInput.focus();
  }
}

function clearAuthFeedback(): void {
  if (aiAuthFeedback) {
    aiAuthFeedback.hidden = true;
    aiAuthFeedback.classList.remove("info");
    aiAuthFeedback.innerHTML = "";
  }
  aiTraineeInput?.removeAttribute("aria-invalid");
  aiPinGateInput?.removeAttribute("aria-invalid");
}

function showAuthGate(show: boolean, mode?: "roster" | "pin"): void {
  if (mode) authGateMode = mode;
  if (aiAuthGate) aiAuthGate.hidden = !show;
  aiPanel?.classList.toggle("auth-locked", show && authEnforcedByServer);
  if (!show) clearAuthFeedback();
  if (aiRosterMode) aiRosterMode.hidden = authGateMode !== "roster";
  if (aiPinMode) aiPinMode.hidden = authGateMode !== "pin";
  aiModeRosterBtn?.setAttribute("aria-pressed", String(authGateMode === "roster"));
  aiModePinBtn?.setAttribute("aria-pressed", String(authGateMode === "pin"));
  showContext();
  if (show && authEnforcedByServer && aiQuotaBadge) {
    aiQuotaBadge.textContent = authGateMode === "pin" ? "PIN required" : "Sign in required";
    aiQuotaBadge.classList.add("low");
  }
  updateSessionStatus();
}

function clearInvalidAuthState(reason?: string): void {
  if (reason === "session_expired" || reason === "student_revoked" || reason === "invalid_session") {
    clearStudentSession();
  }
  if (reason === "expired" || reason === "already_claimed") {
    try {
      localStorage.removeItem(AI_PIN_KEY);
    } catch {
      // Ignore storage errors.
    }
    lastPinExpiresAt = null;
    if (aiPinInput) aiPinInput.value = "";
  }
}

async function syncAiQuota(candidate?:string): Promise<boolean> {
  updateSessionStatus();
  const baseUrl = getConfiguredAiUrl();
  if (!baseUrl) {
    const fallbackUsed = getDailyFreshCount();
    updateQuotaBadge(Math.max(0, AI_DAILY_LIMIT - fallbackUsed), AI_DAILY_LIMIT);
    return true;
  }
  try {
    const headers: Record<string, string> = {};
    const token = getStudentToken();
    if (token) headers["X-Student-Token"] = token;
    const pin = candidate ?? getConfiguredAiPin();
    if (pin) headers["X-Class-Pin"] = pin;
    const studentId = getStudentId();
    if (studentId) headers["X-Student-Id"] = studentId;

    const res = await fetch(`${baseUrl}/quota`, { method: "GET", headers });
    const data = (await res.json()) as {
      authRequired?: boolean;
      rosterRequired?: boolean;
      pinRequired?: boolean;
      authMethod?: string;
      pinExpiresAt?: string | null;
      cohort?: string;
      reason?: string;
      detail?: string;
      error?: string;
      used?: number;
      limit?: number;
      remaining?: number;
      measuredReplies?:number;outputTokens?:number;outputLimit?:number;complexLimit?:number;
      resetsAt?: string;
    };
    if (res.status === 401 && (data.authRequired || data.rosterRequired || data.pinRequired)) {
      authEnforcedByServer = true;
      lastPinExpiresAt = null;
      if (pin) clearGuest();
      const wasStale =
        data.reason === "expired" ||
        data.reason === "already_claimed" ||
        data.reason === "session_expired" ||
        data.reason === "student_revoked" ||
        data.reason === "invalid_session";
      clearInvalidAuthState(data.reason);
      const message = data.detail ?? data.error;
      if (wasStale && message) {
        appendAiMessage("error", message);
        setAuthFeedback(message, "error");
      }
      const nextMode: "roster" | "pin" =
        (pin && data.pinRequired) || (data.rosterRequired === false && data.pinRequired)
          ? "pin"
          : "roster";
      showAuthGate(true, nextMode);
      return false;
    }
    if (res.ok && typeof data.limit === "number" && typeof data.remaining === "number") {
      if (!localConnectionControls && pin && !token &&
          (data.authMethod !== "pin" || !data.pinExpiresAt || !acceptGuest(pin,data.pinExpiresAt))) return false;
      showDailyTokens(data);
      const limits=document.getElementById("aiReplyCap");
      if(limits && data.outputLimit)limits.textContent="Reply cap "+data.outputLimit+" tokens"+(data.complexLimit && data.complexLimit!==data.outputLimit?" · Detailed "+data.complexLimit:"");
      authEnforcedByServer = false;
      lastPinExpiresAt = typeof data.pinExpiresAt === "string" ? data.pinExpiresAt : null;
      if (data.cohort) {
        try {
          localStorage.setItem(AI_COHORT_KEY, data.cohort);
        } catch {
          // Ignore storage errors.
        }
      }
      if (typeof data.resetsAt === "string") lastResetIso = data.resetsAt;
      updateResetMeta(lastResetIso);
      updateSessionStatus();
      showAuthGate(false);
      updateQuotaBadge(data.remaining, data.limit);
      if (typeof data.used === "number") setDailyFreshCount(data.used);
      return true;
    }
  } catch {
    // Leave local fallback badge visible if offline or unreachable.
    const fallbackUsed = getDailyFreshCount();
    updateQuotaBadge(Math.max(0, AI_DAILY_LIMIT - fallbackUsed), AI_DAILY_LIMIT);
    updateResetMeta(lastResetIso);
  }
  return false;
}

function toggleAiPanel(force?: boolean): void {
  if (!aiPanel) return;
  const wasOpen = aiPanel.classList.contains("show");
  const open = force ?? !wasOpen;
  if (open === wasOpen) return;
  aiPanel.classList.toggle("show", open);
  aiToggle?.setAttribute("aria-expanded", String(open));
  clearInterval(resetMetaTimer);
  resetMetaTimer = undefined;
  if (open) {
    syncSaving();
    applyDrawerWidth(currentDrawerWidth, false);
    updateAiMeta();
    updateSessionStatus();
    updateResetMeta(lastResetIso);
    resetMetaTimer = setInterval(() => updateResetMeta(lastResetIso), 60_000);
    if (aiUrlInput && !aiUrlInput.value) aiUrlInput.value = getConfiguredAiUrl();
    if (aiPinInput && !aiPinInput.value) aiPinInput.value = getConfiguredAiPin();
    if (!localConnectionControls && !getStudentToken() && !guestPin) {
      authEnforcedByServer = true;
      showAuthGate(true, "roster");
      if (!matchMedia("(pointer: coarse)").matches && window.innerWidth > 640) {
        aiTraineeInput?.focus();
      }
    } else void syncAiQuota();
    if (!authEnforcedByServer && !aiPanel.classList.contains("view-learning") && !aiPanel.classList.contains("view-history") && !matchMedia("(pointer: coarse)").matches && window.innerWidth > 640) {
      aiInput?.focus();
    }
  } else {
    syncAiViewportHeight();
    window.dispatchEvent(new Event("learning-view-closed"));
  }
}

type DailyUsage = {used?:number; outputTokens?:number; measuredReplies?:number};
function showDailyTokens(usage:DailyUsage){
 const badge=document.getElementById("aiTokens");
 if(badge) badge.textContent=usage.measuredReplies == null ? "" : usage.measuredReplies || !usage.used ?
    (usage.outputTokens??0).toLocaleString()+" output tokens today · "+usage.measuredReplies+"/"+(usage.used??0)+" replies measured" : "Token counts unavailable";
}
// Active turns are volatile. Only an explicit opt-in writes to browser storage.
type TutorTurn = { slide: string; question: string; answer: string; topic?:string; evidence?: AnswerEvidence };
type SavedChat = {
  title?: string;
  id: string;
  deck: string;
  at: number;
  turns: TutorTurn[];
};
const historyTurns: TutorTurn[] = [];
const saveChats = document.querySelector<HTMLInputElement>("#saveChats")!;
const chatList = document.getElementById("chatList")!;
const perPage = 5;
let historyPage = 0;
let selectedChat = "";
function chatTitle(turn: TutorTurn) {
  const preset = Array.from(presets).find(
    (b) => b.dataset.aiPreset === turn.question,
  );
  const slide =
    document
      .getElementById(turn.slide)
      ?.querySelector("h1,h2")
      ?.textContent?.trim() || turn.slide.replaceAll("-", " ");
  const raw = preset ? slide + " · " + preset.textContent : turn.question;
  const cleaned = raw
    .replace(/\s+/g, " ")
    .trim()
    .replace(
      /^(?:please |can you |could you )?(?:what (?:is|are) |explain |teach me |tell me about |define )/i,
      "",
    )
    .replace(/^(?:a|an|the) /i, "")
    .replace(/ use a different, real-world example beyond these notes.*$/i, "")
    .replace(/[?.!]+$/, "")
    .replace(/\br\^?2\b/gi, "R²")
    .replace(/\b(mae|mse|rmse|sql|ai|ml)\b/gi, (t) => t.toUpperCase());
  const title = cleaned ? cleaned[0]!.toUpperCase() + cleaned.slice(1) : slide;
  return title.length > 60
    ? title.slice(0, 57).replace(/\s+\S*$/, "") + "…"
    : title;
}
const historyView = document.getElementById("historyView")!;
const notice = document.getElementById("chatNotice")!;
const presets =
  document.querySelectorAll<HTMLButtonElement>("[data-ai-preset]");
let conversation = 0;
let pendingTurn = false;
function makeChatId() {
  return crypto.getRandomValues(new Uint32Array(4)).join("-");
}
let chatId = makeChatId();
let saveFrom = 0;
function historyKey() {
  if (!getStudentToken() || !getStudentTrn()) return "";
  return (
    "ned-tutor-history-v1:" +
    JSON.stringify([getConfiguredAiUrl(), getStudentCohort(), getStudentTrn()])
  );
}
const HISTORY_ENC_PREFIX = "enc-v1:";
const HISTORY_ENC_SALT = new TextEncoder().encode("ned-tutor-history-aes-v1");
let cachedHistoryKey: CryptoKey | null = null;
let cachedHistoryKeyId = "";
let historyQueue: Promise<void> = Promise.resolve();

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function getHistoryCryptoKey(keyId: string): Promise<CryptoKey | null> {
  if (!crypto?.subtle) return null;
  if (cachedHistoryKey && cachedHistoryKeyId === keyId) {
    return cachedHistoryKey;
  }
  const secretMaterial = `${getStudentTrn()}|${getStudentCohort()}|${getConfiguredAiUrl()}`;
  const baseKey = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secretMaterial),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  const derived = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: HISTORY_ENC_SALT,
      iterations: 100_000,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
  cachedHistoryKey = derived;
  cachedHistoryKeyId = keyId;
  return derived;
}

function clearHistoryCryptoKey(): void {
  cachedHistoryKey = null;
  cachedHistoryKeyId = "";
}

function filterValidChats(raw: unknown): SavedChat[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (c) =>
        c &&
        typeof c.id === "string" &&
        typeof c.deck === "string" &&
        Number.isFinite(c.at) &&
        Array.isArray(c.turns) &&
        c.turns.length > 0 &&
        c.turns.length <= 500 &&
        c.turns.every(
          (t: TutorTurn) =>
            typeof t?.slide === "string" &&
            typeof t.question === "string" &&
            typeof t.answer === "string",
        ),
    )
    .slice(0, 30);
}

async function encryptChats(
  chats: SavedChat[],
  keyId: string,
): Promise<string> {
  const payload = JSON.stringify(chats.slice(0, 30));
  const cryptoKey = await getHistoryCryptoKey(keyId);
  if (!cryptoKey) return payload;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    cryptoKey,
    new TextEncoder().encode(payload),
  );
  return `${HISTORY_ENC_PREFIX}${bytesToBase64(iv)}:${bytesToBase64(new Uint8Array(ciphertext))}`;
}

async function decryptChats(raw: string, keyId: string): Promise<SavedChat[]> {
  if (!raw) return [];
  if (raw.startsWith("[")) {
    return filterValidChats(JSON.parse(raw));
  }
  if (!raw.startsWith(HISTORY_ENC_PREFIX)) return [];
  const rest = raw.slice(HISTORY_ENC_PREFIX.length);
  const sep = rest.indexOf(":");
  if (sep <= 0) return [];
  const cryptoKey = await getHistoryCryptoKey(keyId);
  if (!cryptoKey) return [];
  const iv = base64ToBytes(rest.slice(0, sep));
  const cipher = base64ToBytes(rest.slice(sep + 1));
  const plainBuf = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: iv as BufferSource },
    cryptoKey,
    cipher as BufferSource,
  );
  const parsed = JSON.parse(new TextDecoder().decode(plainBuf));
  return filterValidChats(parsed);
}

async function readChatsAsync(key = historyKey()): Promise<SavedChat[]> {
  try {
    if (!key) return [];
    const raw = localStorage.getItem(key) ?? "";
    if (!raw) return [];
    return await decryptChats(raw, key);
  } catch {
    return [];
  }
}

async function writeChatsAsync(
  chats: SavedChat[],
  key = historyKey(),
): Promise<void> {
  if (!key) return;
  try {
    if (chats.length) {
      const encoded = await encryptChats(chats, key);
      localStorage.setItem(key, encoded);
    } else {
      localStorage.removeItem(key);
    }
  } catch {
    notice.textContent =
      "Could not update local history. Check this browser’s storage settings.";
  }
}

function enqueueHistoryTask(task: () => Promise<void>): void {
  historyQueue = historyQueue.then(task, task);
}

function saveCurrent(): void {
  const key = historyKey();
  if (!saveChats.checked || !key || saveFrom >= historyTurns.length) return;
  try {
    if (localStorage.getItem(key + ":opt") === "no") return;
  } catch {
    return;
  }
  const chat: SavedChat = {
    id: chatId,
    title: chatTitle(historyTurns[saveFrom]!),
    deck: document.title,
    at: Date.now(),
    turns: historyTurns.slice(saveFrom).slice(-500),
  };
  enqueueHistoryTask(async () => {
    const existing = await readChatsAsync(key);
    await writeChatsAsync(
      [chat, ...existing.filter((c) => c.id !== chat.id)],
      key,
    );
    if (!historyView.hidden) await renderHistoryAsync(selectedChat);
  });
}
const previousPage = document.querySelector<HTMLButtonElement>("#olderBack")!;
const nextPage = document.querySelector<HTMLButtonElement>("#olderNext")!;
previousPage.onclick = () => {
  historyPage--;
  renderHistory();
};
nextPage.onclick = () => {
  historyPage++;
  renderHistory();
};
document.getElementById("backToChats")!.onclick = () => renderHistory();
function renderHistory(id = ""): void {
  enqueueHistoryTask(async () => {
    await renderHistoryAsync(id);
  });
}
async function renderHistoryAsync(id = ""): Promise<void> {
  const chats = await readChatsAsync();
  const selected = chats.find((c) => c.id === id);
  selectedChat = selected?.id ?? "";
  historyView.scrollTop = 0;
  chatList.replaceChildren();
  const messages = document.getElementById("savedMessages")!;
  messages.replaceChildren();
  document.getElementById("historyIndex")!.hidden = !!selected;
  document.getElementById("historyDetail")!.hidden = !selected;
  const titleOf = (c: SavedChat) =>
    typeof c.title === "string" ? c.title : chatTitle(c.turns[0]!);
  if (!selected) {
    const pages = Math.ceil(chats.length / perPage);
    historyPage = Math.max(0, Math.min(historyPage, pages - 1));
    previousPage.disabled = historyPage === 0;
    nextPage.disabled = historyPage >= pages - 1;
    document.getElementById("historyPage")!.textContent =
      "Page " + (historyPage + 1) + " of " + pages;
    document.getElementById("historyTools")!.hidden = pages < 2;
    document.getElementById("historyEmpty")!.hidden = !!chats.length;
    document.getElementById("deleteChats")!.hidden = !chats.length;
    const start = historyPage * perPage;
    for (const chat of chats.slice(start, start + perPage)) {
      const item = document.createElement("button");
      item.type = "button";
      const title = document.createElement("strong");
      title.textContent = titleOf(chat);
      const meta = document.createElement("small");
      meta.textContent =
        new Date(chat.at).toLocaleString(undefined, {
          dateStyle: "medium",
          timeStyle: "short",
        }) +
        " · " +
        chat.turns.length +
        (chat.turns.length === 1 ? " reply" : " replies");
      item.append(title, meta);
      item.onclick = () => renderHistory(chat.id);
      chatList.append(item);
    }
    return;
  }
  document.getElementById("savedTitle")!.textContent = titleOf(selected);
  for (const t of selected.turns) {
    const label = document.createElement("small");
    label.textContent = selected.deck + " · " + t.slide;
    messages.append(label);
    for (const [role, text] of [
      ["user", t.question],
      ["bot", t.answer],
    ] as const) {
      const row = document.createElement("div");
      row.className = `ai-row ai-row-${role}`;
      const content = document.createElement("div");
      content.className = "ai-row-content";
      const el = document.createElement("div");
      el.className = "ai-msg ai-" + role;
      el.innerHTML = role === "user" ? escapeAiHtml(text) : formatAiReply(text);
      if (role === "bot" && t.evidence) el.innerHTML += renderEvidence(t.evidence);
      content.append(el);
      if (role === "user") row.append(content, makeAvatar("user"));
      else row.append(makeAvatar("bot"), content);
      messages.append(row);
    }
  }
}
const learningView = document.getElementById("revisionDialog");
function setPanelView(view: "chat" | "history" | "learning", learningTabId?: string): void {
  const wasLearning = aiPanel?.classList.contains("view-learning") ?? false;
  aiPanel?.classList.toggle("view-history", view === "history");
  aiPanel?.classList.toggle("view-learning", view === "learning");
  historyView.hidden = view !== "history";
  if (learningView) learningView.hidden = view !== "learning";
  document
    .getElementById("showChat")!
    .setAttribute("aria-pressed", String(view === "chat"));
  document
    .getElementById("showHistory")!
    .setAttribute("aria-pressed", String(view === "history"));
  for (const id of ["revisionOpen", "guideOpen", "liveOpen"]) {
    const tab = document.getElementById(id);
    if (tab) tab.setAttribute("aria-pressed", String(view === "learning" && learningTabId === id));
  }
  if (wasLearning && view !== "learning") {
    window.dispatchEvent(new Event("learning-view-closed"));
  }
  if (view === "history") {
    historyPage = 0;
    renderHistory();
  } else if (view === "chat") {
    document.getElementById("savedMessages")!.replaceChildren();
  }
}
function switchTutorView(history: boolean) {
  setPanelView(history ? "history" : "chat");
}
function syncSaving() {
  const key = historyKey();
  saveChats.disabled = !key;
  saveChats.checked = false;
  try {
    saveChats.checked = !!key && localStorage.getItem(key + ":opt") !== "no";
  } catch {
    saveChats.disabled = true;
  }
  notice.textContent = saveChats.checked
    ? "Saved in this browser only (on by default). Our server does not store chat history. Turn off on shared computers."
    : key
      ? "Saving paused. Our server does not store chat history."
      : "Sign in as a student to save locally. Our server does not store chat history.";
}
saveChats.onchange = () => {
  const key = historyKey();
  if (!key) return syncSaving();
  try {
    if (saveChats.checked) {
      localStorage.setItem(key + ":opt", "yes");
      saveCurrent();
    } else {
      localStorage.setItem(key + ":opt", "no");
      saveFrom = historyTurns.length;
      chatId = makeChatId();
    }
    syncSaving();
  } catch {
    syncSaving();
    notice.textContent =
      "Local saving unavailable. Check your browser’s storage settings.";
  }
};
document.getElementById("deleteChat")!.onclick = () => deleteSaved(false);
document.getElementById("deleteChats")!.onclick = () => deleteSaved(true);
function deleteSaved(all: boolean) {
  if (
    !confirm(
      all
        ? "Delete all saved chats for this account on this browser?"
        : "Delete this saved chat?",
    )
  )
    return;
  if (all || selectedChat === chatId) {
    saveFrom = historyTurns.length;
    chatId = makeChatId();
  }
  const key = historyKey();
  const targetId = selectedChat;
  enqueueHistoryTask(async () => {
    const existing = await readChatsAsync(key);
    await writeChatsAsync(
      all ? [] : existing.filter((c) => c.id !== targetId),
      key,
    );
    await renderHistoryAsync();
  });
}
document.getElementById("showChat")!.onclick = () => switchTutorView(false);
document.getElementById("showHistory")!.onclick = () => switchTutorView(true);
const expandTutor = document.getElementById("aiExpand")!;
expandTutor.onclick = () => {
  const wide = aiPanel!.classList.toggle("expanded");
  expandTutor.setAttribute("aria-pressed", String(wide));
  (expandTutor.querySelector("span") ?? expandTutor).textContent = wide ? "Exit full screen" : "Full screen";
};
const AI_CONTEXT_MAX_CHARS = 16000;
const AI_CONTEXT_MAX_TOKENS = Math.round(AI_CONTEXT_MAX_CHARS / 4);
const AI_MAX_TURNS_SAFETY = 30;

let compacted: { summary: string; fromIndex: number } | undefined;

function formatTurnPair(t: TutorTurn): string {
  return (
    (t.topic ? "Topic: "+t.topic.slice(0,200)+"\n" : "") +
    "Question: " + t.question.slice(0,500) +
    "\nAnswer: " +
    t.answer.slice(0, 3000)
  );
}

function measureContextChars(): number {
  const entry = compacted;
  const start = entry ? entry.fromIndex : 0;
  let total = entry ? entry.summary.length + 1 : 0;
  for (let i = start; i < historyTurns.length; i += 1) {
    const t = historyTurns[i]!;
    total += formatTurnPair(t).length + 1;
  }
  return total;
}

function isSessionFull(): boolean {
  const entry = compacted;
  const activeCount = historyTurns.length - (entry ? entry.fromIndex : 0);
  return measureContextChars() >= AI_CONTEXT_MAX_CHARS || activeCount >= AI_MAX_TURNS_SAFETY;
}

function compactConversation(): void {
  const slideTurns = historyTurns;
  if (slideTurns.length === 0) return;

  const earlier = slideTurns.slice(-7, -1);
  const latest = slideTurns[slideTurns.length - 1]!;
  const digestLines: string[] = [];
  for (const t of earlier) {
    const shortQ = (t.topic || t.question).replace(/\s+/g, " ").trim().slice(0, 70);
    const firstSentence = (t.answer.replace(/\s+/g, " ").trim().split(/(?<=[.!?])\s+/)[0] ?? "").slice(0, 110);
    digestLines.push(`Question: ${shortQ}\nAnswer: ${firstSentence}`);
  }
  const summary = [
    "Earlier discussion",
    ...digestLines,
    formatTurnPair(latest),
  ].join("\n");
  // Only the context sent to the Worker is compressed. Saved turns stay intact.
  compacted = { summary, fromIndex: historyTurns.length };

  if (aiMessages) {
    const note = document.createElement("div");
    note.className = "ai-msg ai-bot ai-compact-note";
    note.textContent = `Context compacted locally (0 AI tokens) · kept the latest exchange and a short recap so you can keep asking.`;
    aiMessages.appendChild(note);
    aiMessages.scrollTop = aiMessages.scrollHeight;
  }
  showContext();
  aiInput?.focus();
}

function showContext() {
  const count = historyTurns.length;
  const rawChars = measureContextChars();
  const clampedChars = Math.min(AI_CONTEXT_MAX_CHARS, rawChars);
  const usedTokens = Math.min(
    AI_CONTEXT_MAX_TOKENS,
    Math.round(clampedChars / 4),
  );
  const pct = Math.min(100, Math.round((clampedChars / AI_CONTEXT_MAX_CHARS) * 100));
  const meter = document.querySelector<HTMLProgressElement>("#contextMeter")!;
  meter.max = AI_CONTEXT_MAX_TOKENS;
  meter.value = usedTokens;
  document.getElementById("contextSize")!.textContent =
    count === 0
      ? "Fresh chat"
      : `History · ${pct}% (${count} ${count === 1 ? "turn" : "turns"})`;
  document.getElementById("contextChars")!.textContent =
    `~${usedTokens.toLocaleString("en-US")} / ${AI_CONTEXT_MAX_TOKENS.toLocaleString("en-US")} tokens`;
  const compactBtn = document.getElementById("compactChat");
  if (compactBtn) compactBtn.hidden = count < 2 && clampedChars < 900;
  if (aiSendBtn)
    aiSendBtn.disabled =
      pendingTurn ||
      !!(authEnforcedByServer && aiAuthGate && !aiAuthGate.hidden);
  presets.forEach((p) => (p.disabled = pendingTurn));
  document
    .querySelectorAll<HTMLButtonElement>("#aiMessages .explainAgain")
    .forEach((p) => (p.disabled = pendingTurn));
}
function newConversation() {
  conversation++;
  historyTurns.length = 0;
  compacted = undefined;
  pendingTurn = false;
  chatId = makeChatId();
  saveFrom = 0;
  aiMessages?.replaceChildren();
  chatList.replaceChildren();
  selectedChat = "";
  document.getElementById("savedTitle")!.textContent = "";
  if (aiInput) aiInput.value = "";
  switchTutorView(false);
  syncSaving();
  showContext();
  aiInput?.focus();
}
window.addEventListener("revision-session", newConversation);
window.addEventListener("storage", (event) => {
  if (
    !event.key ||
    [AI_TOKEN_KEY, AI_TRN_KEY, AI_COHORT_KEY, AI_URL_KEY].includes(event.key)
  )
    newConversation();
  else if (event.key.startsWith("ned-tutor-history-v1:")) {
    if (event.key.endsWith(":opt")) {
      saveFrom = historyTurns.length;
      chatId = makeChatId();
    }
    syncSaving();
    if (!historyView.hidden) renderHistory(selectedChat);
  }
});
document.getElementById("clearChat")!.onclick = newConversation;
document.getElementById("compactChat")!.onclick = compactConversation;
function rememberTurn(slide: string, question: string, answer: string, evidence?: AnswerEvidence, topic?:string) {
  historyTurns.push({ slide, question, answer, evidence, topic });
  saveCurrent();
  if (isSessionFull()) compactConversation();
  else showContext();
}
function recent() {
  const entry = compacted;
  const start = entry ? entry.fromIndex : 0;
  let result = "";
  for (let i = historyTurns.length - 1; i >= start; i -= 1) {
    const t = historyTurns[i]!;
    const pair = formatTurnPair(t);
    const available = AI_CONTEXT_MAX_CHARS - result.length - (result ? 1 : 0);
    if (available < 1) break;
    result = pair.slice(0, available) + (result ? "\n" + result : "");
  }
  if (entry?.summary) {
    const available = AI_CONTEXT_MAX_CHARS - result.length - (result ? 1 : 0);
    if (available > 0) {
      result = entry.summary.slice(0, available) + (result ? "\n" + result : "");
    }
  }
  return result.trim();
}
syncSaving();
const THINKING_STEPS = [
  "Reading your question...",
  "Checking course notes...",
  "Drafting explanation...",
  "Polishing answer...",
];

function startThinkingIndicator(target: HTMLElement | null, isRetry: boolean): () => void {
  if (!target) return () => {};
  target.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.className = "ai-thinking";
  const dot = document.createElement("span");
  dot.className = "ai-thinking-dot";
  dot.setAttribute("aria-hidden", "true");
  const label = document.createElement("span");
  label.className = "ai-thinking-label";
  label.textContent = isRetry ? "Class is busy, retrying..." : THINKING_STEPS[0]!;
  const timer = document.createElement("span");
  timer.className = "ai-thinking-time";
  timer.textContent = "0.0s";
  wrap.append(dot, label, timer);
  target.appendChild(wrap);

  const startedAt = Date.now();
  let stepIndex = 0;
  const elapsedTimer = setInterval(() => {
    timer.textContent = `${((Date.now() - startedAt) / 1000).toFixed(1)}s`;
  }, 200);
  const stepTimer = isRetry
    ? undefined
    : setInterval(() => {
        stepIndex = (stepIndex + 1) % THINKING_STEPS.length;
        label.textContent = THINKING_STEPS[stepIndex]!;
      }, 1400);

  let stopped = false;
  return () => {
    if (stopped) return;
    stopped = true;
    clearInterval(elapsedTimer);
    if (stepTimer) clearInterval(stepTimer);
  };
}

function streamAiReply(
  target: HTMLElement,
  answer: string,
  metaHtml: string,
  epoch: number,
): Promise<void> {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fullHtml = `${formatAiReply(answer)}${metaHtml}`;
  if (reduced || answer.length <= 24) {
    target.innerHTML = fullHtml;
    if (aiMessages) aiMessages.scrollTop = aiMessages.scrollHeight;
    return Promise.resolve();
  }

  const tokens = answer.match(/\S+\s*/g) ?? [answer];
  const step = Math.max(2, Math.ceil(tokens.length / 34));
  let index = 0;
  let skipped = false;

  return new Promise((resolve) => {
    const onSkip = () => {
      skipped = true;
    };
    target.addEventListener("click", onSkip, { once: true });

    const tick = () => {
      if (epoch !== conversation || !target.isConnected) {
        target.removeEventListener("click", onSkip);
        resolve();
        return;
      }
      if (skipped || index >= tokens.length) {
        target.removeEventListener("click", onSkip);
        target.innerHTML = fullHtml;
        if (aiMessages) aiMessages.scrollTop = aiMessages.scrollHeight;
        resolve();
        return;
      }
      index = Math.min(tokens.length, index + step);
      const partial = tokens.slice(0, index).join("");
      target.innerHTML = `${formatAiReply(partial)}<span class="ai-stream-cursor" aria-hidden="true"></span>`;
      if (aiMessages) aiMessages.scrollTop = aiMessages.scrollHeight;
      setTimeout(tick, 22);
    };
    tick();
  });
}

function waitWithQueueIndicator(
  target: HTMLElement | null,
  waitMs: number,
  labelText: string,
  epoch: number,
): Promise<boolean> {
  if (!target || waitMs <= 0) return Promise.resolve(true);
  target.className = "ai-msg ai-bot";
  target.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.className = "ai-thinking";
  const dot = document.createElement("span");
  dot.className = "ai-thinking-dot";
  dot.setAttribute("aria-hidden", "true");
  const label = document.createElement("span");
  label.className = "ai-thinking-label";
  label.textContent = labelText;
  const timer = document.createElement("span");
  timer.className = "ai-thinking-time";
  wrap.append(dot, label, timer);
  target.appendChild(wrap);
  if (aiMessages) aiMessages.scrollTop = aiMessages.scrollHeight;

  const deadline = Date.now() + waitMs;
  const update = () => {
    const left = Math.max(0, (deadline - Date.now()) / 1000);
    timer.textContent = `sending in ${left.toFixed(1)}s`;
  };
  update();

  return new Promise((resolve) => {
    const id = setInterval(() => {
      if (epoch !== conversation || !target.isConnected) {
        clearInterval(id);
        resolve(false);
        return;
      }
      if (Date.now() >= deadline) {
        clearInterval(id);
        resolve(true);
        return;
      }
      update();
    }, 100);
  });
}

async function askSlideAi(question: string, isRetry = false,ctx=getActiveSlideContext(),context=recent(),force=false,epoch=conversation,retryCount=0): Promise<void> {
  if(epoch!==conversation||(!isRetry&&pendingTurn))return;
  const q = question.trim();
  if (!q) return;
  if(!isRetry&&!force){
    const event=new CustomEvent("course-query",{detail:{question:q,slide:ctx.id,respond:(title:string,answer:string)=>{
      appendAiMessage("user",q);
      if(aiInput)aiInput.value="";
      const node=appendAiMessage("bot","**"+title+"**\n\n"+answer+"\n\nCourse guide · 0 AI tokens");
      rememberTurn(ctx.id,q,answer);return node;
    }},cancelable:true});
    if(!window.dispatchEvent(event)){showContext();return;}
    if(answerSlideNavigation(q, ctx.id)) return;
  }
  if (!isRetry) {
    appendAiMessage("user", q);
    if (aiInput) aiInput.value = "";
  }

  const baseUrl = getConfiguredAiUrl();
  if (!baseUrl) {
    appendAiMessage(
      "bot",
      "No Worker URL configured yet. Click **Settings** above to paste your deployed Cloudflare Worker URL, or click **Copy slide prompt** to paste into any AI chat.",
    );
    return;
  }

  const now = Date.now();
  const waitMs = !isRetry ? Math.max(0, AI_COOLDOWN_MS - (now - lastAskAt)) : 0;
  const pending = appendAiMessage("bot", "");
  let stopThinking = () => {};
  pendingTurn=true;
  showContext();
  try {
    if (waitMs > 0) {
      const proceed = await waitWithQueueIndicator(pending, waitMs, "Server busy · queued", epoch);
      if (!proceed) return;
    }
    lastAskAt = Date.now();
    stopThinking = startThinkingIndicator(pending, isRetry);
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    const token = getStudentToken();
    if (token) headers["X-Student-Token"] = token;
    const pin = getConfiguredAiPin();
    if (pin) headers["X-Class-Pin"] = pin;
    const studentId = getStudentId();
    if (studentId) headers["X-Student-Id"] = studentId;
    const softOverflow = getDailyFreshCount() >= AI_SOFT_DAILY_LIMIT;

    const bodyJson = JSON.stringify({
      deckTitle: document.title,
      slideId: ctx.id,
      slideTitle: ctx.title,
      slideText: ctx.text,
      question: q,
      ...(context?{context}:{}),
      softOverflow,
    });
    const retryDelaysMs = [800, 1800];
    let res!: Response;
    let data!: {
      answer?: string;
      receipt?:string;
      detail?: string;
      error?: string;
      model?: string;
      provider?: string;
      routeTier?: string;
      intent?: string;
      routerSource?: string;
      cacheStatus?:string;cacheAgeSeconds?:number;cacheTtlSeconds?:number;cached?: boolean;
      queuedMs?: number;
      retryable?: boolean;
      authRequired?: boolean;
      rosterRequired?: boolean;
      pinRequired?: boolean;
      reason?: string;
      outputTokens?:number;outputLimit?:number;
      quota?: DailyUsage & { used: number; limit: number; remaining: number; resetsAt?: string };
      resetsAt?: string;
      projectFiles?: string[];
      studyDays?: number[];
      sources?: string[];
      confidence?: string;
      historyChars?: number;
      slideRelevant?:boolean;
      topic?:string;
      excerpts?: { path: string; quote: string }[];
    };
    for (let attempt = 0; attempt <= retryDelaysMs.length; attempt++) {
      let transientError: unknown = null;
      try {
        res = await fetch(`${baseUrl}/ask`, {
          method: "POST",
          headers,
          body: bodyJson,
        });
        if (res.status === 502 || res.status === 503 || res.status === 504) {
          transientError = new Error(`HTTP ${res.status}`);
        } else {
          try {
            data = await res.json();
          } catch (parseErr) {
            if (res.status >= 500) {
              transientError = parseErr;
            } else {
              throw parseErr;
            }
          }
        }
      } catch (fetchErr) {
        transientError = fetchErr;
      }
      if (!transientError) break;
      if (attempt === retryDelaysMs.length) throw transientError;
      stopThinking();
      const proceed = await waitWithQueueIndicator(
        pending,
        retryDelaysMs[attempt]!,
        `Connection hiccup · retrying (${attempt + 1}/${retryDelaysMs.length})`,
        epoch,
      );
      if (!proceed || epoch !== conversation || token !== getStudentToken()) {
        stopThinking();
        return;
      }
      stopThinking = startThinkingIndicator(pending, true);
    }
    if(epoch!==conversation||token!==getStudentToken()){stopThinking();return;}
    if (res.status === 401 && (data.authRequired || data.rosterRequired || data.pinRequired)) {
      stopThinking();
      authEnforcedByServer = true;
      if (pin) clearGuest();
      clearInvalidAuthState(data.reason);
      const nextMode: "roster" | "pin" =
        (pin && data.pinRequired) || (data.rosterRequired === false && data.pinRequired)
          ? "pin"
          : "roster";
      showAuthGate(true, nextMode);
      if (pending) {
        pending.className = "ai-msg ai-err";
        pending.innerHTML = formatAiError(
          data.detail ?? data.error ?? "Sign in with your **LMS Trainee ID** above to unlock the AI tutor.",
        );
      }
      if (nextMode === "pin") aiPinGateInput?.focus();
      else aiTraineeInput?.focus();
      return;
    }
    if (res.status === 429 && data.retryable && retryCount < 2) {
      stopThinking();
      const proceed = await waitWithQueueIndicator(pending, 3000, "Server busy · queued", epoch);
      pending?.remove();
      if (proceed) {
        await askSlideAi(q, true, ctx, context, force, epoch, retryCount + 1);
      }
      return;
    }
    if(token!==getStudentToken()){stopThinking();return;}
    if (data.quota) {
      showDailyTokens(data.quota);
      updateQuotaBadge(data.quota.remaining, data.quota.limit);
      setDailyFreshCount(data.quota.used);
      if (typeof data.quota.resetsAt === "string") lastResetIso = data.quota.resetsAt;
      else if (typeof data.resetsAt === "string") lastResetIso = data.resetsAt;
      updateResetMeta(lastResetIso);
    }
    if (!res.ok || !data.answer) {
      stopThinking();
      if (pending) {
        pending.className = "ai-msg ai-err";
        pending.innerHTML = formatAiError(data.detail ?? data.error ?? "Request failed. Check Settings or try again.");
      }
      return;
    }
    if (!data.quota && !data.cached && data.intent!=="off_topic" && data.provider!=="course") {
      incrementDailyFreshCount();
      const usedNow = getDailyFreshCount();
      updateQuotaBadge(Math.max(0, AI_DAILY_LIMIT - usedNow), AI_DAILY_LIMIT);
    }
    const summaryHtmlParts: string[] = [];
    if(data.provider==="course"){
      summaryHtmlParts.push(data.model==="Project coach" ? "Project hint · no question charged" : "Course guide · no question charged",...(data.sources??[]).map(formatRepoSourceLink));
    } else if (data.intent === "off_topic") {
      summaryHtmlParts.push(formatInlineAi(escapeAiHtml("Course reminder · no question charged")));
    } else if (data.cached) {
      summaryHtmlParts.push(formatInlineAi(escapeAiHtml("Cache hit · no question charged")));
    } else if (data.outputLimit) {
      summaryHtmlParts.push(formatInlineAi(escapeAiHtml(`${data.outputTokens ?? "Unreported"} / ${data.outputLimit} tokens`)));
    }
    for (const day of data.studyDays ?? []) {
      if (!Number.isInteger(day) || day < 1 || day > 6) continue;
      const module = Math.ceil(day/2);
      const session = day % 2 || 2;
      summaryHtmlParts.push(`<a class="ai-source-link ai-study-day" href="../module-0${module}-day-${session}/" target="_blank" rel="noopener noreferrer">Module ${module} · Day ${session} ↗</a>`);
    }
    for (const path of data.projectFiles ?? []) {
      const file = path.split("/").pop();
      if (file && /^week[123]\/[a-zA-Z0-9_./-]+#L\d+-L\d+$/.test(path) && !path.includes("..")) {
        summaryHtmlParts.push(`<a class="ai-source-link ai-project-file" href="${AI_REPO_BLOB_BASE}${encodeURI(path)}" target="_blank" rel="noopener noreferrer">Open ${escapeAiHtml(file)} ↗</a>`);
      }
    }
    const evidence = data.intent === "off_topic" || data.provider==="course" ? "" : renderEvidence(data);


    const detailParts: string[] = [];
    if (data.historyChars) detailParts.push(`History used: ~${Math.ceil(data.historyChars/4)} tokens`);
    if (data.model) {
      const shortModel = data.model.split("/").pop() ?? data.model;
      detailParts.push(`Model: \`${shortModel}\``);
    }
    const tierLabels: Record<string, string> = {
      easy: "Fast tier",
      medium: "Standard tier",
      complex: "Deep tier",
    };
    const intentLabels: Record<string, string> = {
      code_debug: "Code help",
      homework_fishing: "Guided hint",
      off_topic: "Off-topic redirect",
    };
    if (data.routeTier) detailParts.push(tierLabels[data.routeTier] ?? data.routeTier);
    if (data.intent && intentLabels[data.intent]) detailParts.push(intentLabels[data.intent]!);
    if (data.cached && data.cacheAgeSeconds != null) {
      detailParts.push(`saved ${Math.floor(data.cacheAgeSeconds / 60)} min ago`);
    } else if (data.cacheStatus === "miss") {
      detailParts.push("Fresh answer");
    } else if (data.cacheStatus === "private") {
      detailParts.push("Private follow-up");
    } else if (data.cacheStatus === "unavailable") {
      detailParts.push("Cache unavailable");
    }
    if (data.cacheTtlSeconds) {
      detailParts.push(`Cached up to ${Math.round(data.cacheTtlSeconds / 3600)} h`);
    }
    if (typeof data.queuedMs === "number" && data.queuedMs >= 500) {
      detailParts.push(`Waited ${(data.queuedMs / 1000).toFixed(1)}s in queue`);
    }

    const metaHtml =
      evidence || summaryHtmlParts.length || detailParts.length
        ? `${evidence}<div class="ai-msg-meta">${summaryHtmlParts.length ? `<div class="ai-meta-summary">${summaryHtmlParts.join(" · ")}</div>` : ""}${detailParts.length ? `<details class="ai-meta-details"><summary>Details</summary><div class="ai-meta-body">${formatInlineAi(escapeAiHtml(detailParts.join(" · ")))}</div></details>` : ""}</div>`
        : "";
    stopThinking();
    if (pending) {
      await streamAiReply(pending, data.answer, metaHtml, epoch);
      if (epoch === conversation && pending.isConnected && data.intent !== "off_topic") {
        rememberTurn(ctx.id, q, data.answer, {confidence:data.confidence,excerpts:data.excerpts},data.topic);
      }
      if (epoch === conversation && data.intent !== "off_topic" && data.provider!=="course" && pending.isConnected) {
        pending.dispatchEvent(new CustomEvent("revision-answer",{bubbles:true,detail:{slide:ctx.id,receipt:data.receipt,slideRelevant:data.slideRelevant}}));
      }
    }
  } catch (err) {
    console.warn("[ai-tutor]", err);
    stopThinking();
    if (pending) {
      pending.className = "ai-msg ai-err";
      pending.innerHTML = formatAiError("Could not reach the AI Worker. Check your connection or use **Copy slide prompt**.");
      const retryBtn = document.createElement("button");
      retryBtn.type = "button";
      retryBtn.textContent = "Retry";
      retryBtn.style.marginTop = "8px";
      retryBtn.addEventListener("click", () => {
        pending.remove();
        void askSlideAi(q, true, ctx, context, true, epoch, 0);
      });
      pending.appendChild(retryBtn);
    }
  } finally {
    stopThinking();
    if(epoch===conversation){pendingTurn=false;showContext();}
    if (aiMessages) aiMessages.scrollTop = aiMessages.scrollHeight;
  }
}

addEventListener("keydown", (event: KeyboardEvent) => {
  if(aiPanel?.matches(".show.expanded") && event.key==="Escape"){
    event.preventDefault();expandTutor.click();return;
  }
  if(aiPanel?.matches(".show.view-learning") && event.key==="Escape"){
    event.preventDefault();toggleAiPanel(false);return;
  }
  if(aiPanel?.matches(".show.expanded") && ["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","PageUp","PageDown"," "].includes(event.key))return;
  if (
    event.target instanceof HTMLInputElement
    || event.target instanceof HTMLSelectElement
    || event.target instanceof HTMLTextAreaElement
  ) {
    if (event.key === "Escape") event.target.blur();
    return;
  }
  if (event.key === " " && event.target instanceof HTMLButtonElement) return;
  if (event.metaKey || event.ctrlKey || event.altKey) {
    return;
  }
  const key = event.key.toLowerCase();
  if (["arrowright", "pagedown", " "].includes(key)) {
    event.preventDefault();
    next();
  }
  if (["arrowleft", "pageup"].includes(key)) {
    event.preventDefault();
    back();
  }
  if (key === "home") {
    go(0);
  }
  if (key === "end") {
    go(slides.length - 1);
  }
  if (key === "o") {
    goTo(document.querySelector<HTMLElement>(".hud [data-go]")?.dataset.go ?? "");
  }
  if (key === "a") {
    const target = document.getElementById("outlineBtn")?.dataset.go;
    if (target) {
      goTo(target);
    }
  }
  if (key === "q") {
    event.preventDefault();
    toggleAiPanel();
  }
  if (key === "?") {
    helpPanel?.classList.toggle("show");
  }
  if (key === "escape") {
    helpPanel?.classList.remove("show");
    toggleAiPanel(false);
  }
  if (key === "n") {
    document.body.classList.toggle("notes-on");
    showNotes();
  }
  if (key === "t") {
    toggleTheme();
  }
  if (key === "h") {
    document.body.classList.toggle("hide-chrome");
  }
});

let notesTimer: ReturnType<typeof setTimeout> | undefined;
addEventListener("scroll", () => {
  clearTimeout(notesTimer);
  notesTimer = setTimeout(() => {
    showNotes();
    updateAiMeta();
  }, 120);
  const max = document.documentElement.scrollHeight - innerHeight;
  if (progress) {
    progress.style.width = `${max ? (scrollY / max) * 100 : 0}%`;
  }
}, { passive: true });

document.querySelectorAll<HTMLElement>("[data-go]").forEach((button) => {
  button.addEventListener("click", () => goTo(button.dataset.go ?? ""));
});
document.getElementById("prevSlideBtn")?.addEventListener("click", back);
document.getElementById("nextSlideBtn")?.addEventListener("click", next);
document.getElementById("themeToggle")?.addEventListener("click", toggleTheme);
aiToggle?.addEventListener("click", () => toggleAiPanel());
document.getElementById("aiClose")?.addEventListener("click", () => toggleAiPanel(false));

window.visualViewport?.addEventListener("resize", syncAiViewportHeight);
window.visualViewport?.addEventListener("scroll", syncAiViewportHeight);

// Swipe left/right to step through reveal steps and slides on touch devices.
let swipeStartX = 0;
let swipeStartY = 0;
let swipeTracking = false;
document.addEventListener("touchstart", (event: TouchEvent) => {
  if (event.touches.length !== 1) {
    swipeTracking = false;
    return;
  }
  if (aiPanel?.classList.contains("show") || helpPanel?.classList.contains("show")) {
    swipeTracking = false;
    return;
  }
  const target = event.target instanceof Element ? event.target : null;
  if (target?.closest("input, textarea, select, button, a, pre, table, .ws-panel, .hud, .notes-panel")) {
    swipeTracking = false;
    return;
  }
  const touch = event.touches[0]!;
  swipeStartX = touch.clientX;
  swipeStartY = touch.clientY;
  swipeTracking = true;
}, { passive: true });
document.addEventListener("touchend", (event: TouchEvent) => {
  if (!swipeTracking || event.changedTouches.length !== 1) {
    swipeTracking = false;
    return;
  }
  swipeTracking = false;
  const touch = event.changedTouches[0]!;
  const dx = touch.clientX - swipeStartX;
  const dy = touch.clientY - swipeStartY;
  if (Math.abs(dx) >= 56 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    if (dx < 0) next();
    else back();
  }
}, { passive: true });
aiResizeHandle?.addEventListener("pointerdown", (event: PointerEvent) => {
  if (event.button !== 0 || !aiPanel) return;
  event.preventDefault();
  isResizingDrawer = true;
  aiResizeHandle.setPointerCapture(event.pointerId);
  aiPanel.classList.add("resizing");
  document.body.classList.add("ai-resizing");
});
aiResizeHandle?.addEventListener("pointermove", (event: PointerEvent) => {
  if (!isResizingDrawer) return;
  applyDrawerWidth(window.innerWidth - event.clientX, false);
});
function stopDrawerResize(event: PointerEvent): void {
  if (!isResizingDrawer) return;
  isResizingDrawer = false;
  if (aiResizeHandle?.hasPointerCapture(event.pointerId)) {
    aiResizeHandle.releasePointerCapture(event.pointerId);
  }
  aiPanel?.classList.remove("resizing");
  document.body.classList.remove("ai-resizing");
  applyDrawerWidth(currentDrawerWidth, true);
}
aiResizeHandle?.addEventListener("pointerup", stopDrawerResize);
aiResizeHandle?.addEventListener("pointercancel", stopDrawerResize);
aiResizeHandle?.addEventListener("dblclick", () => {
  applyDrawerWidth(getDefaultDrawerWidth(), true);
});
aiResizeHandle?.addEventListener("keydown", (event: KeyboardEvent) => {
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    event.stopPropagation();
    applyDrawerWidth(currentDrawerWidth + 24, true);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    event.stopPropagation();
    applyDrawerWidth(currentDrawerWidth - 24, true);
  } else if (event.key === "Home") {
    event.preventDefault();
    event.stopPropagation();
    applyDrawerWidth(AI_DRAWER_MIN_W, true);
  } else if (event.key === "End") {
    event.preventDefault();
    event.stopPropagation();
    applyDrawerWidth(getMaxDrawerWidth(), true);
  }
});
aiIdentityChip?.addEventListener("click", () => {
  if (getStudentToken() || getConfiguredAiPin()) {
    if (aiSettings) aiSettings.hidden = !aiSettings.hidden;
    return;
  }
  const show = authEnforcedByServer || (aiAuthGate ? aiAuthGate.hidden === true : true);
  showAuthGate(show, authGateMode);
  if (show) {
    if (authGateMode === "pin") aiPinGateInput?.focus();
    else aiTraineeInput?.focus();
  }
});
document.getElementById("aiSettingsBtn")?.addEventListener("click", () => {
  if (aiSettings) aiSettings.hidden = !aiSettings.hidden;
});
document.getElementById("aiSaveSettings")?.addEventListener("click", () => {
  if (!localConnectionControls) return;
  const previousUrl=getConfiguredAiUrl();
  try {
    localStorage.setItem(AI_URL_KEY, (aiUrlInput?.value ?? "").trim());
    localStorage.setItem(AI_PIN_KEY, (aiPinInput?.value ?? "").trim());
  } catch {
    // Ignore storage errors in restricted browsers.
  }
  if (aiSettings) aiSettings.hidden = true;
  if(getConfiguredAiUrl()!==previousUrl)newConversation();
  appendAiMessage("bot", "Saved Worker settings in this browser.");
  void syncAiQuota();
});
aiTraineeInput?.addEventListener("input", () => clearAuthFeedback());
aiPinGateInput?.addEventListener("input", () => clearAuthFeedback());
aiModeRosterBtn?.addEventListener("click", () => {
  clearAuthFeedback();
  showAuthGate(true, "roster");
  aiTraineeInput?.focus();
});
aiModePinBtn?.addEventListener("click", () => {
  clearAuthFeedback();
  showAuthGate(true, "pin");
  aiPinGateInput?.focus();
});
aiSignOutBtn?.addEventListener("click", () => {
  clearHistoryCryptoKey();
  clearGuest();
  clearStudentSession();
  aiMessages?.replaceChildren();
  showDailyTokens({});
  lastPinExpiresAt = null;
  try {
    localStorage.removeItem(AI_PIN_KEY);
  } catch {
    // Ignore storage errors.
  }
  if (aiPinInput) aiPinInput.value = "";
  updateSessionStatus();
  appendAiMessage("bot", "Signed out from this browser.");
  if (!localConnectionControls) {
    if (aiSettings) aiSettings.hidden = true;
    authEnforcedByServer = true;
    showAuthGate(true,"roster");
  } else void syncAiQuota();
});
aiAuthGate?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (authGateMode === "roster") {
    const traineeId = (aiTraineeInput?.value ?? "").trim();
    if (!traineeId) {
      setAuthFeedback("Enter your LMS Trainee ID (for example, TRN-2026-014440).", "error", aiTraineeInput);
      return;
    }
    const baseUrl = getConfiguredAiUrl();
    if (!baseUrl) {
      setAuthFeedback("No Worker URL configured yet. Open Settings to add it.", "error");
      return;
    }
    if (aiSignInBtn) {
      aiSignInBtn.disabled = true;
      aiSignInBtn.textContent = "Signing in...";
    }
    setAuthFeedback("Verifying Trainee ID...", "info");
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const studentId = getStudentId();
      if (studentId) headers["X-Student-Id"] = studentId;
      const res = await fetch(`${baseUrl}/auth/student`, {
        method: "POST",
        headers,
        body: JSON.stringify({ traineeId }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        cohort?: string;
        detail?: string;
        error?: string;
      };
      if (!res.ok || !data.token) {
        const msg = data.detail ?? data.error ?? "Trainee ID was not recognized. Check your LMS ID and try again.";
        setAuthFeedback(msg, "error", aiTraineeInput);
        appendAiMessage("error", msg);
        return;
      }
      try {
        clearGuest();
        localStorage.setItem(AI_TOKEN_KEY, data.token);
        localStorage.setItem(AI_TRN_KEY, traineeId.toUpperCase());
        if (data.cohort) localStorage.setItem(AI_COHORT_KEY, data.cohort);
        localStorage.removeItem(AI_PIN_KEY);
      } catch {
        // Ignore storage errors.
      }
      window.dispatchEvent(new Event("revision-session"));
      if (aiTraineeInput) aiTraineeInput.value = "";
      if (aiPinInput) aiPinInput.value = "";
      updateSessionStatus();
      const unlocked = await syncAiQuota();
      if (unlocked) {
        clearAuthFeedback();
        appendAiMessage("bot", "Welcome! What bootcamp topic can I help with? Try “Walk me through a project one step at a time.”");
        aiInput?.focus();
      }
    } catch {
      const msg = "Could not reach the AI Worker to verify your Trainee ID.";
      setAuthFeedback(msg, "error");
      appendAiMessage("error", msg);
    } finally {
      if (aiSignInBtn) {
        aiSignInBtn.disabled = false;
        aiSignInBtn.textContent = "Sign in";
      }
    }
    return;
  }

  const pin = (aiPinGateInput?.value ?? "").trim();
  if (!pin) {
    setAuthFeedback("Enter the temporary Guest or Instructor PIN first.", "error", aiPinGateInput);
    return;
  }
  if (!getConfiguredAiUrl()) {
    setAuthFeedback("No Worker URL configured yet. Open Settings to add it.", "error");
    return;
  }
  if (aiUnlockBtn) {
    aiUnlockBtn.disabled = true;
    aiUnlockBtn.textContent = "Unlocking...";
  }
  setAuthFeedback("Checking PIN...", "info");
  try {
    const unlocked = await syncAiQuota(pin);
    if (unlocked && localConnectionControls) {
      try { localStorage.setItem(AI_PIN_KEY,pin); } catch {}
      if (aiPinInput) aiPinInput.value = pin;
      updateSessionStatus();
    }
    if (unlocked) {
      clearAuthFeedback();
      if (aiPinGateInput) aiPinGateInput.value = "";
      appendAiMessage("bot", "Welcome! Ask about a bootcamp lesson, lab or project.");
      aiInput?.focus();
    } else {
      const msg = "Could not verify that guest PIN. Check your connection or ask your instructor for a current PIN.";
      setAuthFeedback(msg, "error", aiPinGateInput);
      appendAiMessage("error", msg);
    }
  } finally {
    if (aiUnlockBtn) {
      aiUnlockBtn.disabled = false;
      aiUnlockBtn.textContent = "Unlock";
    }
  }
});
document.querySelectorAll<HTMLButtonElement>("[data-ai-preset]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const action = btn.dataset.follow as keyof typeof tutorActions | undefined;
    const context = action ? recent() : "";
    // Only explicit slide or project requests should discard the active topic.
    const question = action && context ? tutorActions[action] : btn.dataset.aiPreset;
    if (question) void askSlideAi(question,false,getActiveSlideContext(),context,true);
  });
});
aiForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  void askSlideAi(aiInput?.value ?? "");
});
const miniProjectPicker = document.querySelector<HTMLSelectElement>("#miniProjectPicker");
miniProjectPicker?.addEventListener("change", () => {
  const name = miniProjectPicker.value;
  if (!name || !aiInput) return;
  miniProjectPicker.value = "";
  const prompt = "Walk me through the " + name + " mini-project. Where should I start?";
  aiInput.value = aiInput.value.trim() ? name + ": " + aiInput.value : prompt;
  aiInput.focus();
});
aiInput?.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    void askSlideAi(aiInput.value);
  }
});
aiCopyBtn?.addEventListener("click", async () => {
  if (!aiMessages) return;
  const ctx = getActiveSlideContext();
  const prompt = `Explain this bootcamp slide to a complete beginner in simple English:\n\nDeck: ${document.title}\nSlide: ${ctx.title}\n\n${ctx.text}\n\nQuestion: ${aiInput?.value.trim() || "Walk me through the core idea and give one simple example."}`;
  let copied = false;
  try {
    await navigator.clipboard.writeText(prompt);
    copied = true;
  } catch {
    copied = false;
  }

  const card = document.createElement("div");
  card.className = "ai-msg ai-bot ai-prompt-card";

  const head = document.createElement("div");
  head.className = "ai-prompt-head";
  const title = document.createElement("strong");
  title.textContent = copied ? "Copied slide prompt" : "Slide prompt ready";
  const meta = document.createElement("span");
  meta.textContent = "0 AI tokens · preview below";
  head.append(title, meta);

  const pre = document.createElement("pre");
  pre.className = "ai-prompt-preview";
  pre.textContent = prompt;

  const actions = document.createElement("div");
  actions.className = "ai-prompt-actions";

  const hint = document.createElement("span");
  hint.className = "ai-prompt-hint";
  hint.textContent = copied
    ? "Copied to clipboard."
    : "Clipboard blocked. Select text above to copy.";

  const gptLink = document.createElement("a");
  gptLink.className = "ai-prompt-link";
  gptLink.href = `https://chatgpt.com/?q=${encodeURIComponent(prompt.slice(0, 1800))}`;
  gptLink.target = "_blank";
  gptLink.rel = "noopener noreferrer";
  gptLink.textContent = "Open in ChatGPT ↗";

  const geminiLink = document.createElement("a");
  geminiLink.className = "ai-prompt-link";
  geminiLink.href = "https://gemini.google.com/app";
  geminiLink.target = "_blank";
  geminiLink.rel = "noopener noreferrer";
  geminiLink.textContent = "Copy & open Gemini ↗";
  geminiLink.title = "Gemini does not support URL prefill. Click copies the prompt so you can press Ctrl+V or Cmd+V in Gemini.";
  geminiLink.addEventListener("click", () => {
    void navigator.clipboard?.writeText(prompt).then(
      () => {
        hint.textContent = "Copied. Press Ctrl+V or Cmd+V in Gemini.";
      },
      () => {
        hint.textContent = "Copy the preview text above and paste in Gemini.";
      },
    );
  });

  const copyAgainBtn = document.createElement("button");
  copyAgainBtn.type = "button";
  copyAgainBtn.className = "ai-prompt-copy";
  copyAgainBtn.textContent = "Copy again";
  copyAgainBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      hint.textContent = "Copied to clipboard.";
    } catch {
      hint.textContent = "Clipboard blocked. Select text above to copy.";
    }
  });

  actions.append(gptLink, geminiLink, copyAgainBtn);
  card.append(head, pre, actions, hint);
  aiMessages.appendChild(card);
  aiMessages.scrollTop = aiMessages.scrollHeight;
});
document.getElementById("help")?.addEventListener("click", () => helpPanel?.classList.toggle("show"));
document.getElementById("hintclose")?.addEventListener("click", () => document.body.classList.add("hide-chrome"));

// For the checker and the exporter: how many reveal steps a slide has, and show the first n of them.
window.agentSlides = {
  steps: (id) => {
    const slide = document.getElementById(id);
    return slide ? items(slide).length : 0;
  },
  reveal: (id, n) => {
    const slide = document.getElementById(id);
    if (slide) {
      shown.set(slide, n);
      apply(slide);
    }
  },
};

if (location.hash === "#ask") {
  toggleAiPanel(true);
}

export {};

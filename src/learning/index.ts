import { installGuide } from "../guide/ui";
import { renderViva } from "./viva";
import { concepts, findAnswer, labEntries } from "../guide/knowledge";
import { course } from "../guide/course";
import classes from "../guide/classes.json";
import bank from "../../worker/src/dto/learning.json";
type Topic = (typeof bank.topics)[number];
type Question = (typeof bank.questions)[number];
type Profile = {
  topics: Record<
    string,
    { revision: number; feedback: string; saved: boolean; at: number }
  >;
  answers: Record<string, { correct: boolean; choice: string; at: number }>;
};
const host = (
  window as unknown as {
    revisionHost: {
      ask: (q: string, example: string) => void;
      current: () => string;
      goTo: (id: string) => void;
      url: () => string;
      token: () => string;
      closeTutor: () => void;
      openLearning: (tabId: string) => void;
      closeLearning: () => void;
      askViva: (payload: {
        question: string;
        context: string;
        slideId: string;
        slideTitle: string;
        slideText: string;
        deckTitle: string;
      }) => Promise<{ answer: string; latencyMs: number }>;
    };
  }
).revisionHost;
const flags = document.body.dataset;
const checks = flags.checks === "1";
const localKey = "ned-revision-" + bank.contentVersion;
const empty = (): Profile => ({ topics: {}, answers: {} });
let profile = empty(),
  synced = false,
  remember = false,
  status = "",
  generation = 0;
let account = host.token(),
  pending: Promise<void> = Promise.resolve();
function readLocal() {
  try {
    const raw = localStorage.getItem(localKey);
    if (raw && !account) {
      const data = JSON.parse(raw);
      if (data?.answers && data?.topics) {
        profile = data;
        remember = true;
      }
    }
  } catch {
    status = "Session only. Local storage is unavailable.";
  }
}
readLocal();
function resetSession() {
  generation++;
  synced = false;
  remember = false;
  profile = empty();
  status = "";
  account = host.token();
  learningOpen = false;
  clearInterval(pollTimer);
  host.closeLearning();
  document.querySelectorAll(".revisionLinks").forEach((n) => n.remove());
}
function checkAccount() {
  if (host.token() !== account) resetSession();
}
window.addEventListener("storage", (event) => {
  checkAccount();
  if (event.key === localKey && remember) {
    profile = empty();
    remember = false;
    readLocal();
    if (learningOpen) home();
  }
});
window.addEventListener("revision-session", resetSession);
function element<K extends keyof HTMLElementTagNameMap>(
  parent: HTMLElement,
  tag: K,
  text = "",
  style = "",
) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (style) node.className = style;
  parent.append(node);
  return node;
}
function button(
  parent: HTMLElement,
  label: string,
  fn: () => unknown,
  primary = false,
) {
  const node = element(parent, "button", label, primary ? "primary" : "");
  node.type = "button";
  node.onclick = () => {
    if (host.token() !== account) {
      resetSession();
      return;
    }
    fn();
  };
  return node;
}
const svgNS = "http://www.w3.org/2000/svg";
function makeIcon(paths: string[]) {
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("class", "ai-icon");
  svg.setAttribute("width", "15");
  svg.setAttribute("height", "15");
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
function tabButton(
  parent: HTMLElement,
  label: string,
  iconPaths: string[],
  fn: () => unknown,
) {
  const node = document.createElement("button");
  node.type = "button";
  node.append(makeIcon(iconPaths));
  element(node, "span", label);
  node.onclick = () => {
    if (host.token() !== account) {
      resetSession();
      return;
    }
    fn();
  };
  parent.append(node);
  return node;
}
function row(parent: HTMLElement) {
  return element(parent, "div", "", "row");
}
const dialog =
  document.getElementById("revisionDialog") ??
  (() => {
    const fallback = element(document.body, "section");
    fallback.id = "revisionDialog";
    return fallback;
  })();
dialog.replaceChildren();
dialog.setAttribute("aria-label", "Revision, Guide and Live");
const header = element(dialog, "header", "", "learning-subhead");
const heading = element(header, "strong", "My Revision");
heading.id = "learningHeading";
const body = element(dialog, "article");
let pollTimer = 0;
let stopViva: (() => void) | null = null;
let learningOpen = false;
let activeTab = "revisionOpen";
window.addEventListener("learning-view-closed", () => {
  learningOpen = false;
  clearInterval(pollTimer);
  stopViva?.();
  stopViva = null;
});
dialog.onkeydown = (e) => e.stopPropagation();
function view(title: string, tabId?: string) {
  clearInterval(pollTimer);
  stopViva?.();
  stopViva = null;
  if (tabId) activeTab = tabId;
  heading.textContent = title;
  body.replaceChildren();
  learningOpen = true;
  host.openLearning(activeTab);
  dialog.scrollTop = 0;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  if (title !== "My Revision" && title !== "Viva Check" && activeTab === "revisionOpen")
    button(body, "‹ My Revision", () => home());
}
async function api<T>(
  path: string,
  data?: object,
  method = data ? "POST" : "GET",
): Promise<T> {
  const epoch = generation;
  if (!account || !host.url())
    throw Error(
      "Sign in through Ask AI with your LMS ID to use classroom features.",
    );
  const response = await fetch(host.url() + path, {
    method,
    headers: { "X-Student-Token": account, "Content-Type": "application/json" },
    body: data ? JSON.stringify(data) : undefined,
    signal: AbortSignal.timeout(9000),
  });
  const result = await response.json();
  if (epoch !== generation || account !== host.token())
    throw Error("Session changed.");
  if (!response.ok)
    throw Error(result.detail || "Classroom service unavailable.");
  return result as T;
}
function changed(path: string, payload: object) {
  if (remember)
    try {
      localStorage.setItem(localKey, JSON.stringify(profile));
    } catch {
      remember = false;
      status = "Session only.";
    }
  if (!synced) return;
  status = "Saving…";
  const epoch = generation;
  pending = pending.then(async () => {
    if (epoch !== generation || !synced) return;
    try {
      await api(path, { ...payload, contentVersion: bank.contentVersion });
      status = "Saved to classroom.";
    } catch {
      if (epoch !== generation) return;
      synced = false;
      status =
        "Sync paused. Your changes are here for this session. Refresh from class to load the server copy.";
    }
    const note = document.getElementById("syncNote");
    if (note) note.textContent = status;
  });
}
function syncControls(target: HTMLElement = body) {
  const details = element(target, "details");
  element(details, "summary", "Privacy & progress");
  const box = element(details, "div");
  element(
    box,
    "small",
    "Session only by default. Sync shares topic choices and first quiz attempts with your class for aggregate reporting. No chat text. Records expire after 30 days of inactivity.",
  );
  if (!account) {
    button(
      box,
      remember ? "Forget this device" : "Remember on this device",
      () => {
        try {
          remember = !remember;
          if (remember) localStorage.setItem(localKey, JSON.stringify(profile));
          else localStorage.removeItem(localKey);
          home();
        } catch {
          remember = false;
          status = "Storage unavailable.";
          home();
        }
      },
    );
  } else {
    const action = async (remove = false) => {
      const epoch = generation;
      await pending;
      if (epoch !== generation) return;
      try {
        if (remove) {
          await api("/learning/progress", undefined, "DELETE");
          profile = empty();
          synced = false;
          generation++;
          status = "Synced data deleted.";
        } else {
          profile = await api<Profile>("/learning/preferences", {
            enabled: true,
          });
          synced = true;
          status = "Sync on. Review progress from this class.";
        }
      } catch (e) {
        if (epoch !== generation) return;
        status = (e as Error).message;
      }
      home();
    };
    element(
      box,
      "small",
      "Loading class progress replaces this session's local copy. Local answers are never uploaded automatically.",
    );
    button(
      box,
      synced ? "Refresh from class" : "Enable sync & load class progress",
      () => action(),
    );
    button(box, "Withdraw & delete synced progress", () => {
      if (confirm("Delete your saved class revision history?"))
        void action(true);
    });
  }
  if (!synced)
    button(box, "Clear local practice", () => {
      profile = empty();
      remember = false;
      status = "";
      try {
        localStorage.removeItem(localKey);
      } catch {}
      home();
    });
}
function state(t: Topic) {
  return (
    profile.topics[t.id] ?? {
      feedback: "clear",
      revision: 0,
      saved: false,
      at: 0,
    }
  );
}
function feedback(t: Topic, kind: "bookmark" | "feedback", value: string) {
  const prior = state(t);
  profile.topics[t.id] = {
    feedback: kind === "feedback" ? value : prior.feedback,
    saved: kind === "bookmark" ? value === "saved" : prior.saved,
    revision: prior.revision + 1,
    at: Date.now(),
  };
  changed("/learning/events", {
    eventId: crypto.randomUUID(),
    topicId: t.id,
    expectedRevision: prior.revision,
    kind,
    value,
  });
  home(t);
}
const questions = (t: Topic, stage: string) =>
  bank.questions.filter((q) => q.topicId === t.id && q.stage === stage);
function reminder(t: Topic) {
  const s = state(t);
  const results = questions(t, "diagnostic").map(
    (q) => profile.answers[q.questionId],
  );
  const retest = profile.answers[questions(t, "retest")[0]!.questionId];
  const missed =
    checks && (retest ? !retest.correct : results.some((r) => r && !r.correct));
  const unsure = s.feedback === "confused";
  return {
    t,
    priority: missed && unsure ? 4 : missed ? 3 : unsure ? 2 : s.saved ? 1 : 0,
    at: Math.max(
      s.at,
      ...results.map((answer) => answer?.at ?? 0),
      retest?.at ?? 0,
    ),
    reason: [
      missed ? "Missed check" : "",
      unsure ? "Still confused" : "",
      s.saved ? "Saved" : "",
    ]
      .filter(Boolean)
      .join(" · "),
  };
}
function lookup(id: string) {
  return bank.topics.find(
    (t) => t.deck === flags.deck && t.slides.includes(id),
  );
}
function topicStatus(t: Topic) {
  const s = state(t);
  if (s.feedback === "confused")
    return { label: "Still confused", cls: "is-confused" };
  if (s.saved) return { label: "Saved", cls: "is-saved" };
  if (s.feedback === "understood") return { label: "Got it", cls: "is-ok" };
  return { label: "Not started", cls: "is-new" };
}
function home(selected: Topic | null = lookup(host.current()) ?? null) {
  view("My Revision", "revisionOpen");
  const list = bank.topics
    .map(reminder)
    .filter((r) => r.priority)
    .sort((a, b) => b.priority - a.priority || b.at - a.at);
  const totalMin = list.reduce((n, r) => n + r.t.minutes, 0);

  if (selected) {
    // Mode A: Single-focus topic view so students immediately see their next step.
    const topBar = element(body, "div", "", "rev-topbar");
    const select = element(topBar, "select");
    select.setAttribute("aria-label", "Revision topic");
    for (const t of bank.topics) select.add(new Option(t.title, t.id));
    select.value = selected.id;
    select.onchange = () =>
      home(bank.topics.find((t) => t.id === select.value) ?? null);
    button(topBar, "All topics", () => home(null));

    card(selected);

    const others = list.filter((r) => r.t.id !== selected.id);
    const queueStrip = element(body, "div", "", "rev-queue-strip");
    const queueInfo = element(queueStrip, "div", "", "rev-strip-copy");
    element(queueInfo, "strong", "Review queue · " + totalMin + " min");
    if (!list.length) {
      element(
        queueInfo,
        "small",
        "Nothing queued yet. Mark a topic as Still confused or Save it to build your queue.",
      );
    } else if (!others.length) {
      element(queueInfo, "small", "This topic is in your queue.");
    } else {
      element(
        queueInfo,
        "small",
        others.length + (others.length === 1 ? " other topic" : " other topics") + " queued:",
      );
      const otherList = element(queueStrip, "div", "", "rev-queue-list");
      for (const { t, reason } of others) {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "rev-queue-item";
        element(item, "strong", t.title + " · " + t.minutes + " min");
        if (reason) element(item, "span", reason, "rev-queue-reason");
        item.onclick = () => {
          if (host.token() !== account) {
            resetSession();
            return;
          }
          home(t);
        };
        otherList.append(item);
      }
    }

    if (checks) {
      const diagStrip = element(body, "div", "", "rev-diag-strip");
      const diagCopy = element(diagStrip, "div", "", "rev-strip-copy");
      element(diagCopy, "strong", "Full 6-question check");
      element(diagCopy, "small", "Spot all weak areas in 3 minutes. 0 AI tokens.");
      button(diagStrip, "Start diagnostic", () =>
        quiz(bank.questions.filter((q) => q.stage === "diagnostic")),
      );
    }
  } else {
    // Mode B: Simplified Revision home — pick ANY topic from synced modules (Modules 1 to 4).
    const SYNCED_MODULES = [1, 2, 3, 4];
    const moduleMatch = (
      document.title +
      " " +
      window.location.pathname
    ).match(/module[- ]?0?([1-4])/i);
    let selectedModule = moduleMatch ? Number(moduleMatch[1]) : 4;

    const customSection = element(body, "section", "", "rev-custom-section");
    const customHead = element(customSection, "div", "", "rev-section-head");
    element(customHead, "h3", "Revise any synced topic");
    element(
      customHead,
      "small",
      "Choose a module and topic (or type your own) to start a guided revision or 3-question quiz.",
    );

    const moduleLabel = element(customSection, "label", "Module", "rev-field-label");
    const moduleSelect = document.createElement("select");
    moduleSelect.setAttribute("aria-label", "Select module to revise");
    for (const modNum of SYNCED_MODULES) {
      const modInfo = course.find((m) => m.n === modNum);
      const opt = document.createElement("option");
      opt.value = String(modNum);
      opt.textContent = modInfo
        ? `Module ${modInfo.n} · ${modInfo.title}`
        : `Module ${modNum}`;
      if (modNum === selectedModule) opt.selected = true;
      moduleSelect.append(opt);
    }
    moduleLabel.append(moduleSelect);

    const topicLabel = element(customSection, "label", "Topic", "rev-field-label");
    const topicSelect = document.createElement("select");
    topicSelect.setAttribute("aria-label", "Select topic to revise");
    topicLabel.append(topicSelect);

    const customInputLabel = element(
      customSection,
      "label",
      "Or type a custom topic (optional)",
      "rev-field-label",
    );
    const customInput = document.createElement("input");
    customInput.type = "text";
    customInput.className = "rev-text-input";
    customInput.placeholder = "e.g. Backpropagation, AdamW, SQL joins, K-Means...";
    customInputLabel.append(customInput);

    function populateTopics(modNum: number) {
      topicSelect.innerHTML = "";
      const modClasses = classes[modNum - 1] ?? [];
      for (const cls of modClasses) {
        if (!cls.topics.length) continue;
        const group = document.createElement("optgroup");
        group.label = cls.title;
        for (const topicText of cls.topics) {
          const opt = document.createElement("option");
          opt.value = topicText;
          opt.textContent = topicText;
          group.append(opt);
        }
        topicSelect.append(group);
      }
    }
    populateTopics(selectedModule);
    moduleSelect.onchange = () => {
      selectedModule = Number(moduleSelect.value);
      populateTopics(selectedModule);
    };

    const getChosenTopic = () => {
      const typed = customInput.value.trim();
      return typed || topicSelect.value || "Core concepts";
    };
    const getModuleTitle = () => {
      const modInfo = course.find((m) => m.n === selectedModule);
      return modInfo ? `Module ${modInfo.n} (${modInfo.title})` : `Module ${selectedModule}`;
    };

    const customActions = row(customSection);
    customActions.className = "row rev-primary-actions";
    button(
      customActions,
      "Revise with AI Tutor",
      () => {
        const chosen = getChosenTopic();
        host.ask(
          `Walk me through a short revision of "${chosen}" from ${getModuleTitle()}. Start with a plain-English recap, one tiny concrete example, and then ask me 1 quick check question before moving on.`,
          chosen,
        );
      },
      true,
    );
    button(customActions, "Quiz me (3 questions)", () => {
      const chosen = getChosenTopic();
      host.ask(
        `Quiz me with 3 short check questions on "${chosen}" from ${getModuleTitle()}. Ask one question at a time and wait for my answer before giving feedback.`,
        chosen,
      );
    });
    button(customActions, "Viva check (voice)", () => {
      view("Viva Check", "revisionOpen");
      stopViva = renderViva(body, { host, onBack: () => home() });
    });

    const topicsSection = element(body, "section", "", "rev-topics-section");
    const topicsHead = element(topicsSection, "div", "", "rev-section-head");
    element(topicsHead, "h3", "Interactive walkthroughs (0 AI tokens)");
    element(
      topicsHead,
      "small",
      "Hands-on Module 3 mini-labs and diagnostic check that run completely offline.",
    );
    const topicList = element(topicsSection, "div", "", "rev-topic-list");
    for (const t of bank.topics) {
      const badgeInfo = topicStatus(t);
      const topicRow = document.createElement("button");
      topicRow.type = "button";
      topicRow.className = "rev-topic-row";
      const info = element(topicRow, "div", "", "rev-topic-row-copy");
      element(info, "strong", t.title);
      element(info, "small", t.minutes + " min");
      const tail = element(topicRow, "div", "", "rev-topic-row-tail");
      element(tail, "span", badgeInfo.label, "rev-badge " + badgeInfo.cls);
      element(tail, "span", "→", "rev-chevron").setAttribute(
        "aria-hidden",
        "true",
      );
      topicRow.onclick = () => {
        if (host.token() !== account) {
          resetSession();
          return;
        }
        home(t);
      };
      topicList.append(topicRow);
    }

    if (checks) {
      const diagStrip = element(body, "div", "", "rev-diag-strip");
      const diagCopy = element(diagStrip, "div", "", "rev-strip-copy");
      element(diagCopy, "strong", "Not sure where to start?");
      element(diagCopy, "small", "6 short questions · 0 AI tokens");
      button(
        diagStrip,
        "Start diagnostic",
        () => quiz(bank.questions.filter((q) => q.stage === "diagnostic")),
        true,
      );
    }

    const queueStrip = element(body, "div", "", "rev-queue-strip");
    const queueInfo = element(queueStrip, "div", "", "rev-strip-copy");
    element(queueInfo, "strong", "Review queue · " + totalMin + " min");
    if (!list.length) {
      element(
        queueInfo,
        "small",
        "No topics queued yet. Mark a topic as Still confused, Save it, or take the diagnostic.",
      );
    } else {
      button(
        queueStrip,
        "Start a short revision session",
        () => widget(list[0]!.t),
        true,
      );
      const queueList = element(queueStrip, "div", "", "rev-queue-list");
      for (const { t, reason } of list) {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "rev-queue-item";
        element(item, "strong", t.title + " · " + t.minutes + " min");
        if (reason) element(item, "span", reason, "rev-queue-reason");
        item.onclick = () => {
          if (host.token() !== account) {
            resetSession();
            return;
          }
          home(t);
        };
        queueList.append(item);
      }
    }
  }

  if (checks && Object.keys(profile.answers).length) report(body);
  const footer = element(body, "div", "", "rev-footer");
  const note = element(
    footer,
    "small",
    status ||
      (synced
        ? "Sync on"
        : remember
          ? "Saved on this device"
          : "Local session · no AI tokens"),
  );
  note.id = "syncNote";
  note.role = "status";
  syncControls(footer);
}
function card(t: Topic) {
  const box = element(body, "section", "", "rev-selected-card");
  const s = state(t);
  element(box, "h2", t.title);
  const guideText =
    s.feedback === "confused"
      ? "Marked as confusing. Start with the interactive walkthrough below, then test yourself."
      : s.feedback === "understood"
        ? "Marked as understood. You can still run a quick test or switch topics anytime."
        : "Practice this concept with a 2-minute interactive walkthrough or a quick question.";
  element(box, "p", guideText, "rev-guide");
  const actions = row(box);
  actions.className = "row rev-primary-actions";
  button(actions, "Try it", () => widget(t), true);
  if (checks) {
    const set = questions(t, "diagnostic");
    button(actions, "Test myself", () =>
      quiz([set.find((q) => !profile.answers[q.questionId]) ?? set[0]!]),
    );
    if (set.some((q) => profile.answers[q.questionId]))
      button(actions, "Retest", () => quiz(questions(t, "retest")));
  }
  const statusRow = row(box);
  statusRow.className = "row rev-status-row";
  element(statusRow, "span", "Your status:", "rev-status-label");
  for (const [label, value] of [
    ["Got it", "understood"],
    ["Still confused", "confused"],
  ] as const) {
    const active = s.feedback === value;
    button(statusRow, label, () =>
      feedback(t, "feedback", active ? "clear" : value),
    ).setAttribute("aria-pressed", String(active));
  }
  button(statusRow, s.saved ? "Saved ✓" : "Save for revision", () =>
    feedback(t, "bookmark", s.saved ? "removed" : "saved"),
  ).setAttribute("aria-pressed", String(s.saved));
  const more = element(box, "details");
  element(more, "summary", "Go deeper");
  const refs = element(more, "div");
  element(refs, "p", t.summary);
  const id = t.slides[0]!;
  if (t.deck === flags.deck)
    button(refs, "Review slide", () => {
      host.closeLearning();
      host.closeTutor();
      host.goTo(id);
    });
  else {
    const link = element(refs, "a", "Open lesson in companion deck");
    link.href = "../" + t.deck + "/index.html#" + id;
    link.target = "_blank";
    link.rel = "noopener";
  }
  const path = bank.resources.find((r) => r.id === t.resource)!.path;
  const link = element(refs, "a", "Python example ↗ · online");
  link.href =
    "https://github.com/ZafarAli110/ned-ai-bootcamp/blob/main/" + path;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  element(refs, "small", path);
}
function widget(t: Topic) {
  view("Try it · " + t.title);
  const box = element(body, "section");
  if (t.id === "m03.timing") {
    element(box, "h2", "The customer taps Pay.");
    element(
      box,
      "p",
      "Which details could the app know now? Select all that apply.",
    );
    const rows = [
      "Estimated cooking time",
      "Actual cooking time",
      "Delivery distance",
    ].map((name) => {
      const label = element(box, "label", "", "rev-option");
      const input = element(label, "input");
      input.type = "checkbox";
      element(label, "span", name);
      const tag = element(label, "span", "", "rev-tag");
      return { label, input, tag };
    });
    const answer = element(box, "output", "", "rev-feedback");
    const actionRow = row(box);
    button(
      actionRow,
      "Reveal timeline",
      () => {
        let correctCount = 0;
        rows.forEach(({ label, input, tag }, i) => {
          const expected = i !== 1;
          const ok = input.checked === expected;
          if (ok) correctCount += 1;
          label.classList.toggle("ok", ok);
          label.classList.toggle("wrong", !ok);
          tag.textContent = expected
            ? input.checked
              ? "✓ Known at checkout"
              : "! Missed"
            : input.checked
              ? "✗ Leaks future"
              : "✓ Correctly skipped";
        });
        const right = correctCount === rows.length;
        answer.className = `rev-feedback ${right ? "ok" : "wrong"}`;
        answer.textContent =
          (right
            ? "✓ Correct! "
            : `✗ Not quite (${correctCount}/${rows.length} right). `) +
          "At checkout we know the estimate and distance. Only after cooking finishes can we measure actual cooking time. Using it at checkout would leak the future.";
      },
      true,
    );
  } else {
    const split = t.id === "m03.split";
    element(
      box,
      "h2",
      split ? "Divide 20 delivery orders" : "Fill a blank study time",
    );
    element(
      box,
      "p",
      split
        ? "Predict the counts for 60% training, 20% validation and 20% test."
        : "The training records show 2, 5 and 8 hours. What value should replace a missing study time in a new batch?",
    );
    button(
      box,
      "Reveal and explore",
      () => {
        const controls = element(box, "div");
        const label = element(controls, "label");
        const input = element(label, "input");
        input.type = "range";
        input.min = split ? "1" : "0";
        input.max = split ? "15" : "20";
        input.value = split ? "12" : "7";
        const text = split
          ? "Training orders"
          : "Observed hours in the new batch";
        input.setAttribute("aria-label", text);
        const value = element(controls, "output");
        const bars = element(controls, "div");
        input.oninput = () => {
          const n = Number(input.value);
          value.textContent = split
            ? n + " train + " + (16 - n) + " validation + 4 locked test = 20"
            : n + " hours observed · blank filled with 5 hours";
          bars.replaceChildren();
          const values = split ? [n, 16 - n, 4] : [2, 5, 8, n];
          values.forEach((num, i) => {
            const track = element(bars, "progress");
            track.max = 20;
            track.value = num;
            track.setAttribute(
              "aria-label",
              (split
                ? ["Training", "Validation", "Test"]
                : ["First", "Median", "Third", "New batch"])[i]!,
            );
            element(bars, "span", " " + num);
            element(bars, "br");
          });
        };
        input.dispatchEvent(new Event("input"));
        element(
          controls,
          "p",
          split
            ? "20 × 0.60 = 12. Each 20% group has 4. Slide to move an order between training and validation. Keep the test group sealed."
            : "5 is the middle training value. Change the observed hours. The imputer keeps its original training median.",
        );
        input.focus();
      },
      true,
    ).addEventListener("click", (event) => {
      (event.target as HTMLButtonElement).disabled = true;
    });
  }
  const footerRow = row(body);
  if (checks) {
    const attempted = questions(t, "diagnostic").some(
      (q) => profile.answers[q.questionId],
    );
    button(footerRow, attempted ? "Try a follow-up" : "Check this topic", () =>
      quiz([questions(t, attempted ? "retest" : "diagnostic")[0]!]),
    );
  }
  button(footerRow, "Reset", () => widget(t));
  button(footerRow, "Review this topic", () => home(t));
}
function report(parent: HTMLElement) {
  element(parent, "h3", "First attempts");
  for (const t of bank.topics) {
    const initial = questions(t, "diagnostic")
      .map((q) => profile.answers[q.questionId])
      .filter(Boolean);
    const retest = profile.answers[questions(t, "retest")[0]!.questionId];
    element(
      parent,
      "small",
      t.title +
        " · " +
        initial.filter((a) => a!.correct).length +
        " correct of " +
        initial.length +
        " attempted" +
        (retest ? " · Retest " + (retest.correct ? "correct" : "missed") : ""),
    );
  }
}
function quiz(set: Question[], index = 0, correct = 0, skipped = 0) {
  const q = set[index];
  view("Knowledge check");
  if (!q) {
    element(
      body,
      "h2",
      correct +
        " correct of " +
        (set.length - skipped) +
        " attempted · " +
        skipped +
        " skipped",
    );
    report(body);
    button(body, "My revision plan", () => home(), true);
    return;
  }
  const t = bank.topics.find((topic) => topic.id === q.topicId)!;
  const repeat = !!profile.answers[q.questionId];
  element(
    body,
    "small",
    index +
      1 +
      " of " +
      set.length +
      " · " +
      (repeat ? "Repeat practice · first score preserved" : q.stage),
  );
  element(body, "h2", q.prompt);
  const box = element(body, "section");
  let chosen = "";
  for (const option of q.options) {
    const label = element(box, "label");
    const radio = element(label, "input");
    radio.type = "radio";
    radio.name = "answer";
    radio.onchange = () => {
      chosen = option.id;
      submit.disabled = false;
    };
    label.append(option.text);
  }
  const buttons = row(body);
  const submit = button(
    buttons,
    "Check answer",
    () => {
      const right = q.correctOptionId === chosen;
      if (!repeat) {
        profile.answers[q.questionId] = {
          choice: chosen,
          correct: right,
          at: Date.now(),
        };
        changed("/learning/quiz/submit", {
          questionId: q.questionId,
          optionId: chosen,
          attemptId: crypto.randomUUID(),
          version: q.version,
        });
      }
      buttons.remove();
      box.querySelectorAll("input").forEach((i) => (i.disabled = true));
      element(
        box,
        "output",
        (right
          ? "✓ Correct. "
          : "✗ Incorrect. Correct answer: " +
            q.options.find((o) => o.id === q.correctOptionId)!.text +
            ". ") + q.explanation,
        `rev-feedback ${right ? "ok" : "wrong"}`,
      );
      button(
        body,
        index + 1 === set.length ? "View results" : "Next question",
        () => quiz(set, index + 1, correct + Number(right), skipped),
        true,
      ).focus();
      if (set.length === 1)
        button(body, "Try the worked example", () => widget(t));
    },
    true,
  );
  submit.disabled = true;
  button(buttons, "Skip", () => quiz(set, index + 1, correct, skipped + 1));
}
type Poll = {
  id: string;
  prompt: string;
  choices: string[];
  total: number;
  totals?: number[];
  state: string;
  now: number;
  closesAt: number;
  mine?: { choice: number; revision: number };
};
async function live(path = "/polls/current", payload?: object, remaining = 6) {
  view("Live poll", "liveOpen");
  const area = element(body, "section");
  element(area, "p", "Connecting…");
  try {
    const { poll } = await api<{ poll: Poll | null }>(path, payload);
    if (!area.isConnected || !learningOpen) return;
    area.replaceChildren();
    if (!poll) {
      element(area, "p", "No poll is open.");
      button(area, "Refresh", () => live());
      return;
    }
    element(area, "h2", poll.prompt);
    const timer = element(area, "output");
    const deadline = Date.now() + poll.closesAt - poll.now;
    const open = poll.state === "open";
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      timer.textContent = open
        ? seconds + " seconds left"
        : poll.state === "revealed"
          ? poll.total + " votes received"
          : "Voting closed · waiting for reveal";
      if (document.hidden) {
        clearInterval(pollTimer);
        return;
      }
      if (open && !seconds) {
        clearInterval(pollTimer);
        void live();
      }
    };
    if (open) {
      element(
        area,
        "small",
        poll.mine
          ? "Vote received. Choose again to change it."
          : "One vote per account. Temporary voter keys prevent duplicates. No votes enter your learning record.",
      );
      pollTimer = window.setInterval(tick, 1000);
    } else if (poll.state === "closed" && remaining > 0) {
      pollTimer = window.setTimeout(
        () => {
          if (!document.hidden)
            void live("/polls/current", undefined, remaining - 1);
        },
        5000 + Math.random() * 500,
      );
    }
    poll.choices.forEach((label, i) => {
      if (open)
        button(
          area,
          label,
          () =>
            live("/polls/" + poll.id + "/vote", {
              requestId: crypto.randomUUID(),
              revision: poll.mine?.revision ?? 0,
              choice: i,
            }),
          poll.mine?.choice === i,
        );
      else if (poll.totals)
        element(
          area,
          "p",
          label +
            " · " +
            poll.totals[i] +
            " (" +
            Math.round((100 * poll.totals[i]!) / poll.total) +
            "%)",
        );
    });
    if (poll.state === "revealed" && !poll.totals)
      element(
        area,
        "p",
        poll.total ? "Results hidden below five voters." : "No votes received.",
      );
    tick();
  } catch (error) {
    area.textContent =
      (payload ? "Vote not confirmed. " : "") + (error as Error).message;
  }
  button(area, "Refresh", () => live());
}
const tabBar = document.getElementById("tutorTabs")!;
const guide = installGuide(body, {
  ...host,
  open: (title) => view(title, "guideOpen"),
  review: () => home(),
  go: host.goTo,
  ask: (q, context) => {
    host.closeLearning();
    host.ask(q, context);
  },
});
const trigger = tabButton(
  tabBar,
  "Revision",
  ["M22 11.08V12a10 10 0 1 1-5.93-9.14", "M22 4 12 14.01l-3-3"],
  () => home(),
);
trigger.id = "revisionOpen";
trigger.setAttribute("aria-pressed", "false");
trigger.setAttribute("aria-controls", "revisionDialog");
const guideButton = tabButton(
  tabBar,
  "Guide",
  [
    "M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z",
    "M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z",
  ],
  guide.home,
);
guideButton.id = "guideOpen";
guideButton.setAttribute("aria-pressed", "false");
guideButton.setAttribute("aria-controls", "revisionDialog");
if (flags.live === "1") {
  const liveButton = tabButton(
    tabBar,
    "Live",
    ["M12 20V10", "M18 20V4", "M6 20v-4"],
    () => live(),
  );
  liveButton.id = "liveOpen";
  liveButton.setAttribute("aria-pressed", "false");
  liveButton.setAttribute("aria-controls", "revisionDialog");
}
if (location.hash === "#guide") guide.home();
// Only open known local course material, never a model-supplied URL.
document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  const title = target.closest<HTMLElement>("[data-guide-source]")?.dataset.guideSource;
  if (!title) return;
  const entry = [...concepts, ...labEntries].find(item => item.title === title);
  if (entry) guide.detail(entry);
});
window.addEventListener("course-query", (event) => {
  const { question, respond } = (event as CustomEvent).detail;
  const entry = findAnswer(question);
  if (!entry) return;
  const answer = respond(entry.title, entry.answer) as HTMLElement | null;
  if (!answer) return;
  event.preventDefault();
  const links = document.createElement("div");
  links.className = "revisionLinks";
  answer.after(links);
  guide.explain(links, entry);
  button(links, "Guide", guide.home);
  links.scrollIntoView({ block: "nearest" });
});
document.addEventListener("revision-answer", (event) => {
  if (!(event.target instanceof HTMLElement) || flags.feedback !== "1") return;
  const { slide, receipt, slideRelevant } = (event as CustomEvent).detail;
  const topic = slideRelevant === false ? undefined : lookup(slide);
  const canRate = Boolean(receipt && account);
  if (!canRate && !topic) return;
  const links = document.createElement("div");
  links.className = "revisionLinks";
  event.target.after(links);
  if (canRate) {
    const audit = element(links, "div", "", "answerRating");
    audit.setAttribute("role", "group");
    audit.setAttribute("aria-label", "Rate this tutor reply");
    const head = element(audit, "div", "", "ratingHead");
    element(head, "span", "Was this helpful?", "ratingPrompt");
    const note = element(head, "small", "Anonymous · no chat text");
    note.title =
      "Optional ratings and model metadata are kept for 30 days. No chat text is stored.";
    note.role = "status";
    const controls = element(audit, "div", "", "ratingOptions");
    const buttons = new Map<string, HTMLButtonElement>();
    let selected = "";
    for (const [value, label] of Object.entries({
      helpful: "Helpful",
      partial: "Partly",
      unclear: "Unclear",
      incorrect: "Incorrect",
      irrelevant: "Off topic",
    })) {
      const option = button(controls, label, async () => {
        const next = selected === value ? "remove" : value;
        buttons.forEach((b) => (b.disabled = true));
        note.textContent = "Saving rating…";
        try {
          await api("/learning/feedback", { receipt, rating: next });
          selected = next === "remove" ? "" : next;
          buttons.forEach((b, v) =>
            b.setAttribute("aria-pressed", String(v === selected)),
          );
          note.textContent = selected
            ? "Rating saved. Tap again to remove."
            : "Rating removed.";
        } catch {
          note.textContent =
            "Rating not saved. Check your session or try again.";
        } finally {
          buttons.forEach((b) => (b.disabled = false));
        }
      });
      option.setAttribute("aria-pressed", "false");
      option.setAttribute("aria-label", label);
      if (value === "partial")
        option.setAttribute("aria-label", "Partly helpful");
      buttons.set(value, option);
    }
  }
  if (topic) {
    const topicBar = element(links, "div", "", "topicActions");
    element(topicBar, "span", "Practice this slide:", "topicLabel");
    button(topicBar, "Review · " + topic.title, () => home(topic));
    button(topicBar, "Try it", () => widget(topic));
    button(topicBar, "Still confused", () =>
      feedback(topic, "feedback", "confused"),
    );
    button(topicBar, "Got it", () => feedback(topic, "feedback", "understood"));
    button(topicBar, "Save for revision", () =>
      feedback(topic, "bookmark", "saved"),
    );
    if (checks)
      button(topicBar, "Test myself", () =>
        quiz([questions(topic, "diagnostic")[0]!]),
      );
  }
});
window.addEventListener("focus", checkAccount);
if (flags.live === "1" && location.hash === "#live") void live();

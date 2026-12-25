// Variant A ($0/mo): 3-turn oral/text Viva check running on the existing Cloudflare Worker
// (/ask) + browser-native Web Speech API (with automatic text fallback).
// Designed for A/B comparison against Variant B (GCP Conversational Agents).

export interface VivaHost {
  url: () => string;
  token: () => string;
  current: () => string;
}

interface VivaTopic {
  id: string;
  module: number;
  title: string;
  scenario: string;
  slideId: string;
}

const VIVA_TOPICS: VivaTopic[] = [
  {
    id: "data-leakage",
    module: 3,
    title: "Data leakage at checkout",
    slideId: "checkout",
    scenario:
      "QuickBite wants to predict delivery time at 7:00 PM when a customer taps Order. Your CSV has a column called actual_prep_time. Should you include it when training your model? Explain why in your own words.",
  },
  {
    id: "precision-recall",
    module: 3,
    title: "Precision vs recall (95/5 trap)",
    slideId: "confusion",
    scenario:
      "Out of 100 QuickBite orders, 95 arrive on time and 5 arrive late. A teammate's model scores 95% accuracy by always predicting 'on time'. Why is that model useless, and which metric tells you how many late orders you actually caught?",
  },
  {
    id: "overfitting",
    module: 3,
    title: "Overfitting vs underfitting",
    slideId: "underfit-overfit",
    scenario:
      "Your housing-price model scores 99% on training rows but only 58% on validation rows it has never seen. What is happening here, and what is one concrete step you would try first?",
  },
  {
    id: "backpropagation",
    module: 4,
    title: "Backpropagation intuition",
    slideId: "backprop",
    scenario:
      "A QuickBite order predicted 25 minutes but arrived in 40 minutes (15 minutes late). In plain English, how does backpropagation figure out which weight inside the network needs to change?",
  },
  {
    id: "self-attention",
    module: 4,
    title: "Self-attention in Transformers",
    slideId: "pronoun-heavy",
    scenario:
      "Read this sentence: 'The rider left the bag because it was heavy.' How does self-attention help a language model figure out that 'it' means 'bag' instead of 'rider'?",
  },
  {
    id: "rag",
    module: 4,
    title: "Why RAG beats guessing",
    slideId: "cover",
    scenario:
      "You want an AI tutor to answer questions about this week's private assignment rules. Why would you use RAG instead of just asking a general LLM directly?",
  },
];

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}
type SpeechCtor = new () => SpeechRecognitionLike;

function getSpeechCtor(): SpeechCtor | null {
  const w = window as unknown as {
    SpeechRecognition?: SpeechCtor;
    webkitSpeechRecognition?: SpeechCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function el<K extends keyof HTMLElementTagNameMap>(
  parent: HTMLElement,
  tag: K,
  text = "",
  cls = "",
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  parent.append(node);
  return node;
}

function speakText(text: string, enabled: boolean): void {
  if (!enabled || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.replace(/[*`#]/g, ""));
    utter.lang = "en-US";
    utter.rate = 1.02;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore speech synthesis errors on restricted mobile webviews.
  }
}

export function renderViva(
  box: HTMLElement,
  opts: { host: VivaHost; onBack: () => void; initialTopic?: string },
): () => void {
  const { host } = opts;
  let topic =
    VIVA_TOPICS.find((t) => t.id === opts.initialTopic) ?? VIVA_TOPICS[0]!;
  let studentTurns: string[] = [];
  let tutorReplies: string[] = [];
  let busy = false;
  let done = false;
  let lastFailedAnswer = "";
  let recognition: SpeechRecognitionLike | null = null;
  let listening = false;
  let destroyed = false;

  const stopAudio = () => {
    try {
      recognition?.stop();
    } catch {
      // Ignore already-stopped recognition.
    }
    recognition = null;
    listening = false;
    try {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors.
    }
  };

  const backBtn = el(box, "button", "‹ My Revision");
  backBtn.type = "button";
  backBtn.onclick = () => {
    stopAudio();
    opts.onBack();
  };

  const card = el(box, "section", "", "viva-card");

  const head = el(card, "div", "", "viva-head");
  const statusEl = el(head, "strong", "Viva Check · Turn 1 of 3");
  const badge = el(head, "span", "Variant A · Cloudflare ($0)", "viva-pill");
  badge.title = "Uses existing /ask Worker + browser Web Speech API";

  const pickerRow = el(card, "div", "", "viva-picker-row");
  const select = el(pickerRow, "select", "", "viva-select");
  select.setAttribute("aria-label", "Choose a Viva topic");
  for (const t of VIVA_TOPICS) {
    const opt = el(select, "option", `M${t.module} · ${t.title}`);
    opt.value = t.id;
    if (t.id === topic.id) opt.selected = true;
  }
  const resetBtn = el(pickerRow, "button", "Reset");
  resetBtn.type = "button";

  const turnsBox = el(card, "div", "", "viva-turns");
  turnsBox.setAttribute("aria-live", "polite");

  const voiceRow = el(card, "div", "", "viva-voice-row");
  const speechCtor = getSpeechCtor();
  const micBtn = el(voiceRow, "button", "🎙 Tap to speak", "viva-mic-btn");
  micBtn.type = "button";
  if (!speechCtor) {
    micBtn.disabled = true;
    micBtn.textContent = "Voice unavailable · type below";
  }

  const readLabel = el(voiceRow, "label", "", "viva-read-toggle");
  const readToggle = document.createElement("input");
  readToggle.type = "checkbox";
  readToggle.checked = false;
  readLabel.append(readToggle, document.createTextNode(" Read replies"));

  const voiceNote = el(card, "small", "", "viva-voice-note");

  const form = el(card, "form", "", "viva-form");
  const textarea = document.createElement("textarea");
  textarea.className = "viva-input";
  textarea.rows = 3;
  textarea.placeholder = "Explain in your own words (speak or type)...";
  form.append(textarea);

  const actions = el(form, "div", "", "row viva-actions");
  const retryBtn = el(actions, "button", "Retry last answer");
  retryBtn.type = "button";
  retryBtn.hidden = true;
  const nextTopicBtn = el(actions, "button", "Try next topic");
  nextTopicBtn.type = "button";
  nextTopicBtn.hidden = true;
  const sendBtn = el(actions, "button", "Send answer →", "primary");
  sendBtn.type = "submit";

  const addBubble = (
    who: "tutor" | "student" | "error",
    text: string,
    latencyMs?: number,
  ) => {
    const bubble = el(turnsBox, "div", "", `viva-bubble is-${who}`);
    el(
      bubble,
      "span",
      who === "tutor" ? "Tutor" : who === "student" ? "You" : "Notice",
      "viva-speaker",
    );
    el(bubble, "p", text);
    if (latencyMs !== undefined) {
      el(
        bubble,
        "small",
        `${(latencyMs / 1000).toFixed(1)}s`,
        "viva-latency",
      );
    }
    turnsBox.scrollTop = turnsBox.scrollHeight;
  };

  const updateStatus = () => {
    if (done) {
      statusEl.textContent = "Viva Check · Turn 3 of 3 (Complete)";
      sendBtn.disabled = true;
      textarea.disabled = true;
      micBtn.disabled = true;
      nextTopicBtn.hidden = false;
    } else {
      const turnNum = Math.min(3, studentTurns.length + 1);
      statusEl.textContent = `Viva Check · Turn ${turnNum} of 3`;
      sendBtn.disabled = busy;
      textarea.disabled = busy;
      micBtn.disabled = busy || !speechCtor;
      nextTopicBtn.hidden = true;
    }
  };

  const resetSession = () => {
    stopAudio();
    studentTurns = [];
    tutorReplies = [];
    busy = false;
    done = false;
    lastFailedAnswer = "";
    retryBtn.hidden = true;
    voiceNote.textContent = "";
    textarea.value = "";
    turnsBox.replaceChildren();
    addBubble("tutor", topic.scenario);
    updateStatus();
  };

  const submitAnswer = async (answerText: string) => {
    const cleaned = answerText.trim();
    if (!cleaned || busy || done) return;
    const baseUrl = host.url();
    const token = host.token();
    if (!baseUrl) {
      addBubble(
        "error",
        "No tutor endpoint configured. Open the published slides or set a Worker URL in Settings.",
      );
      return;
    }
    if (!token) {
      addBubble(
        "error",
        "Sign in through the Chat tab with your LMS Trainee ID or guest PIN first, then come back to run a live Viva check.",
      );
      return;
    }

    retryBtn.hidden = true;
    busy = true;
    const isFinal = studentTurns.length >= 1;
    if (!lastFailedAnswer) {
      addBubble("student", cleaned);
    }
    textarea.value = "";
    updateStatus();

    const prompt = isFinal
      ? [
          `You are running Turn 3 (final grading) of a 3-turn oral Viva check on "${topic.title}".`,
          `Scenario asked: ${topic.scenario}`,
          `Student Turn 1: ${studentTurns[0]}`,
          `Your Turn 2 probe: ${tutorReplies[0] ?? ""}`,
          `Student Turn 2: ${cleaned}`,
          "Reply in plain English under 90 words using EXACTLY these 3 short lines:",
          "Understanding: Strong (2/2) | Partial (1/2) | Needs review (0/2)",
          "What you nailed: <1 short sentence>",
          "One thing to watch: <1 short concrete misconception or next step>",
        ].join("\n")
      : [
          `You are running Turn 2 (probing) of a 3-turn oral Viva check on "${topic.title}".`,
          `Scenario asked: ${topic.scenario}`,
          `Student answer: ${cleaned}`,
          "Acknowledge what is right in 1 sentence, then ask 1 short concrete follow-up question that probes beyond buzzwords (for example: avoid using the term itself). Stay under 65 words. Do NOT lecture or give the full answer yet.",
        ].join("\n");

    const started = performance.now();
    try {
      const response = await fetch(baseUrl + "/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Student-Token": token,
        },
        body: JSON.stringify({
          question: prompt,
          slideId: topic.slideId,
          slideTitle: topic.title,
          slideText: topic.scenario,
          deckTitle: "Viva Check · Variant A",
        }),
        signal: AbortSignal.timeout(30_000),
      });
      const latencyMs = performance.now() - started;
      const data = (await response.json()) as {
        answer?: string;
        detail?: string;
        error?: string;
      };
      if (destroyed) return;
      if (!response.ok || !data.answer) {
        throw new Error(data.detail || data.error || `HTTP ${response.status}`);
      }
      studentTurns.push(cleaned);
      tutorReplies.push(data.answer);
      lastFailedAnswer = "";
      addBubble("tutor", data.answer, latencyMs);
      speakText(data.answer, readToggle.checked);
      if (isFinal) done = true;
    } catch (err) {
      if (destroyed) return;
      lastFailedAnswer = cleaned;
      retryBtn.hidden = false;
      addBubble(
        "error",
        `Could not reach the tutor (${String(err instanceof Error ? err.message : err)}). Tap Retry last answer.`,
      );
    } finally {
      if (!destroyed) {
        busy = false;
        updateStatus();
      }
    }
  };

  micBtn.onclick = () => {
    if (!speechCtor) return;
    if (listening) {
      stopAudio();
      micBtn.textContent = "🎙 Tap to speak";
      micBtn.classList.remove("is-listening");
      return;
    }
    try {
      const rec = new speechCtor();
      rec.lang = "en-US";
      rec.interimResults = true;
      rec.continuous = false;
      rec.onresult = (e) => {
        const parts: string[] = [];
        for (let i = 0; i < e.results.length; i++) {
          const item = e.results[i]?.[0]?.transcript;
          if (item) parts.push(item);
        }
        textarea.value = parts.join(" ").trim();
      };
      rec.onerror = (e) => {
        voiceNote.textContent =
          "Mic error: " + (e.error || "unavailable") + ". You can type instead.";
        listening = false;
        micBtn.textContent = "🎙 Tap to speak";
        micBtn.classList.remove("is-listening");
      };
      rec.onend = () => {
        listening = false;
        micBtn.textContent = "🎙 Tap to speak";
        micBtn.classList.remove("is-listening");
      };
      recognition = rec;
      listening = true;
      voiceNote.textContent = "Listening... speak your answer, then tap Stop.";
      micBtn.textContent = "⏹ Stop listening";
      micBtn.classList.add("is-listening");
      rec.start();
    } catch {
      voiceNote.textContent = "Could not start microphone. Type your answer below.";
    }
  };

  select.onchange = () => {
    topic = VIVA_TOPICS.find((t) => t.id === select.value) ?? VIVA_TOPICS[0]!;
    resetSession();
  };
  resetBtn.onclick = resetSession;
  retryBtn.onclick = () => {
    if (lastFailedAnswer) void submitAnswer(lastFailedAnswer);
  };
  nextTopicBtn.onclick = () => {
    const idx = VIVA_TOPICS.findIndex((t) => t.id === topic.id);
    topic = VIVA_TOPICS[(idx + 1) % VIVA_TOPICS.length]!;
    select.value = topic.id;
    resetSession();
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    stopAudio();
    lastFailedAnswer = "";
    void submitAnswer(textarea.value);
  };

  resetSession();
  return () => {
    destroyed = true;
    stopAudio();
  };
}

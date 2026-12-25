// Variant A ($0/mo): Hands-free 3-turn Oral Viva Examiner running on the existing
// Cloudflare Worker (/ask) + browser-native Web Speech API (STT + TTS).
// No Send button required when voice is enabled; includes a collapsible "Type instead" fallback.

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
      "QuickBite wants to predict delivery time at 7 PM when a customer taps Order. Your CSV has a column called actual_prep_time. Should you include it when training your model? Explain why in your own words.",
  },
  {
    id: "precision-recall",
    module: 3,
    title: "Precision vs recall (95/5 trap)",
    slideId: "confusion",
    scenario:
      "Out of 100 QuickBite orders, 95 arrive on time and 5 arrive late. A teammate's model scores 95 percent accuracy by always predicting on time. Why is that model useless, and which metric tells you how many late orders you actually caught?",
  },
  {
    id: "overfitting",
    module: 3,
    title: "Overfitting vs underfitting",
    slideId: "underfit-overfit",
    scenario:
      "Your housing-price model scores 99 percent on training rows but only 58 percent on validation rows it has never seen. What is happening here, and what is one concrete step you would try first?",
  },
  {
    id: "backpropagation",
    module: 4,
    title: "Backpropagation intuition",
    slideId: "backprop",
    scenario:
      "A QuickBite order predicted 25 minutes but arrived in 40 minutes, which is 15 minutes late. In plain English, how does backpropagation figure out which weight inside the network needs to change?",
  },
  {
    id: "self-attention",
    module: 4,
    title: "Self-attention in Transformers",
    slideId: "pronoun-heavy",
    scenario:
      "Read this sentence: The rider left the bag because it was heavy. How does self-attention help a language model figure out that it means bag instead of rider?",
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
type VivaPhase = "idle" | "speaking" | "listening" | "thinking" | "done";

function getSpeechCtor(): SpeechCtor | null {
  const w = window as unknown as {
    SpeechRecognition?: SpeechCtor;
    webkitSpeechRecognition?: SpeechCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function pickVoice(): SpeechSynthesisVoice | null {
  if (!("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  const preferred = [
    "Samantha",
    "Google US English",
    "Daniel",
    "Karen",
    "Google UK English Female",
  ];
  for (const name of preferred) {
    const found = voices.find((v) => v.name.includes(name));
    if (found) return found;
  }
  return voices.find((v) => v.lang.startsWith("en")) ?? null;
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

export function renderViva(
  box: HTMLElement,
  opts: { host: VivaHost; onBack: () => void; initialTopic?: string },
): () => void {
  const { host } = opts;
  const speechCtor = getSpeechCtor();
  let topic =
    VIVA_TOPICS.find((t) => t.id === opts.initialTopic) ?? VIVA_TOPICS[0]!;
  let studentTurns: string[] = [];
  let tutorReplies: string[] = [];
  let phase: VivaPhase = "idle";
  let muted = false;
  let lastFailedAnswer = "";
  let lastLatencyMs: number | null = null;
  let recognition: SpeechRecognitionLike | null = null;
  let liveTranscript = "";
  let destroyed = false;
  let runId = 0;

  const stopSpeech = () => {
    try {
      recognition?.stop();
    } catch {
      // Ignore already-stopped recognition.
    }
    recognition = null;
    try {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors.
    }
  };

  const backBtn = el(box, "button", "‹ My Revision");
  backBtn.type = "button";
  backBtn.onclick = () => {
    runId++;
    stopSpeech();
    opts.onBack();
  };

  const card = el(box, "section", "", "viva-card");

  const head = el(card, "div", "", "viva-head");
  const statusEl = el(head, "strong", "Viva Check · Turn 1 of 3");
  const badge = el(head, "span", "Variant A · Hands-Free ($0)", "viva-pill");
  badge.title = "Existing /ask Worker + browser Web Speech API";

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

  // Hands-free Voice Orb stage
  const stage = el(card, "div", "", "viva-stage");
  const orb = el(stage, "button", "▶", "viva-orb");
  orb.type = "button";
  orb.setAttribute("aria-label", "Start hands-free Viva");
  const phaseLabel = el(stage, "strong", "Tap to start hands-free Viva", "viva-phase");
  const promptPreview = el(stage, "p", topic.scenario, "viva-prompt");
  const liveBox = el(stage, "p", "", "viva-live-transcript");
  liveBox.setAttribute("aria-live", "polite");

  const controls = el(stage, "div", "", "row viva-controls");
  const stopBtn = el(controls, "button", "Stop");
  stopBtn.type = "button";
  stopBtn.hidden = true;
  const muteBtn = el(controls, "button", "🔊 Voice on");
  muteBtn.type = "button";
  muteBtn.setAttribute("aria-pressed", "true");
  const nextTopicBtn = el(controls, "button", "Next topic →", "primary");
  nextTopicBtn.type = "button";
  nextTopicBtn.hidden = true;
  const retryBtn = el(controls, "button", "Retry");
  retryBtn.type = "button";
  retryBtn.hidden = true;

  // Collapsible transcript log
  const logDetails = el(card, "details", "", "viva-log-details");
  el(logDetails, "summary", "Show transcript");
  const turnsBox = el(logDetails, "div", "", "viva-turns");

  // Collapsible "Type instead" fallback (auto-open if SpeechRecognition missing)
  const typeDetails = el(card, "details", "", "viva-type-fallback");
  if (!speechCtor) typeDetails.open = true;
  el(typeDetails, "summary", "Type instead");
  const form = el(typeDetails, "form", "", "viva-form");
  const textarea = document.createElement("textarea");
  textarea.className = "viva-input";
  textarea.rows = 2;
  textarea.placeholder = "Type your spoken answer here...";
  form.append(textarea);
  const sendBtn = el(form, "button", "Send answer →", "primary");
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
      who === "tutor" ? "Examiner" : who === "student" ? "You" : "Notice",
      "viva-speaker",
    );
    el(bubble, "p", text);
    if (latencyMs !== undefined) {
      el(bubble, "small", `${(latencyMs / 1000).toFixed(1)}s`, "viva-latency");
    }
    turnsBox.scrollTop = turnsBox.scrollHeight;
  };

  const setPhase = (next: VivaPhase, label?: string) => {
    phase = next;
    orb.classList.remove("is-speaking", "is-listening", "is-thinking", "is-done");
    if (next === "idle") {
      orb.textContent = "▶";
      orb.setAttribute("aria-label", "Start hands-free Viva");
      phaseLabel.textContent =
        label ??
        (speechCtor
          ? "Tap to start hands-free Viva"
          : "Voice unavailable — type your answer below");
      stopBtn.hidden = true;
      nextTopicBtn.hidden = true;
    } else if (next === "speaking") {
      orb.textContent = "🔊";
      orb.classList.add("is-speaking");
      orb.setAttribute("aria-label", "Skip speaking and listen now");
      phaseLabel.textContent = label ?? "Examiner speaking... (tap orb to answer)";
      stopBtn.hidden = false;
    } else if (next === "listening") {
      orb.textContent = "🎙";
      orb.classList.add("is-listening");
      orb.setAttribute("aria-label", "Done speaking, submit answer");
      phaseLabel.textContent = label ?? "Listening... pause or tap orb when done";
      stopBtn.hidden = false;
    } else if (next === "thinking") {
      orb.textContent = "…";
      orb.classList.add("is-thinking");
      orb.setAttribute("aria-label", "Examiner is reviewing");
      phaseLabel.textContent = label ?? "Examiner reviewing your answer...";
      stopBtn.hidden = false;
    } else if (next === "done") {
      orb.textContent = "✓";
      orb.classList.add("is-done");
      orb.setAttribute("aria-label", "Viva complete");
      const lat =
        lastLatencyMs !== null ? ` · ${(lastLatencyMs / 1000).toFixed(1)}s` : "";
      phaseLabel.textContent = label ?? `Viva Complete${lat}`;
      stopBtn.hidden = true;
      nextTopicBtn.hidden = false;
    }
    const turnNum = Math.min(3, studentTurns.length + 1);
    statusEl.textContent =
      next === "done"
        ? "Viva Check · Complete"
        : `Viva Check · Turn ${turnNum} of 3`;
    sendBtn.disabled = next === "thinking" || next === "done";
  };

  const speakThen = (text: string, myRun: number, onDone: () => void) => {
    promptPreview.textContent = text;
    if (muted || !("speechSynthesis" in window)) {
      setPhase("speaking", muted ? "Muted — tap orb to answer" : "Read prompt, then tap orb");
      if (!muted) onDone();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text.replace(/[*`#]/g, ""));
      utter.lang = "en-US";
      utter.rate = 1.0;
      const voice = pickVoice();
      if (voice) utter.voice = voice;
      utter.onend = () => {
        if (!destroyed && myRun === runId) onDone();
      };
      utter.onerror = () => {
        if (!destroyed && myRun === runId) onDone();
      };
      setPhase("speaking");
      window.speechSynthesis.speak(utter);
    } catch {
      onDone();
    }
  };

  const startListening = (myRun: number) => {
    if (destroyed || myRun !== runId || phase === "done") return;
    if (!speechCtor) {
      typeDetails.open = true;
      setPhase("idle", "Type your answer below to continue");
      return;
    }
    stopSpeech();
    liveTranscript = "";
    liveBox.textContent = "";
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
        liveTranscript = parts.join(" ").trim();
        liveBox.textContent = liveTranscript ? `“${liveTranscript}”` : "";
      };
      rec.onerror = (e) => {
        if (destroyed || myRun !== runId) return;
        recognition = null;
        if (e.error === "no-speech") {
          setPhase("idle", "No speech heard — tap orb to try again");
        } else {
          typeDetails.open = true;
          setPhase("idle", `Mic unavailable (${e.error || "error"}) — type below`);
        }
      };
      rec.onend = () => {
        if (destroyed || myRun !== runId) return;
        recognition = null;
        const captured = liveTranscript.trim();
        if (captured) {
          void submitAnswer(captured, myRun);
        } else if (phase === "listening") {
          setPhase("idle", "Tap orb to answer");
        }
      };
      recognition = rec;
      setPhase("listening");
      rec.start();
    } catch {
      typeDetails.open = true;
      setPhase("idle", "Could not start mic — type below");
    }
  };

  const submitAnswer = async (answerText: string, myRun: number) => {
    const cleaned = answerText.trim();
    if (!cleaned || phase === "thinking" || phase === "done") return;
    const baseUrl = host.url();
    const token = host.token();
    if (!baseUrl) {
      addBubble("error", "No tutor endpoint configured.");
      setPhase("idle", "No tutor endpoint configured");
      return;
    }
    if (!token) {
      addBubble(
        "error",
        "Sign in through the Chat tab with your Trainee ID or guest PIN first.",
      );
      setPhase("idle", "Sign in via Chat tab first");
      return;
    }

    retryBtn.hidden = true;
    setPhase("thinking");
    liveBox.textContent = `“${cleaned}”`;
    const isFinal = studentTurns.length >= 1;
    if (!lastFailedAnswer) addBubble("student", cleaned);
    textarea.value = "";

    const shortAnswer = cleaned.slice(0, 220);
    const context = isFinal
      ? [
          `Topic: ${topic.title}`,
          `Viva scenario: ${topic.scenario}`,
          `Question: ${studentTurns[0]}`,
          `Answer: ${tutorReplies[0] ?? ""}`,
        ].join("\n")
      : [`Topic: ${topic.title}`, `Viva scenario: ${topic.scenario}`].join(
          "\n",
        );
    const question = (
      isFinal
        ? `Viva Turn 3 final grade for: "${shortAnswer}". Spoken plain English under 85 words in 3 short lines:\nUnderstanding: Strong (2/2) | Partial (1/2) | Needs review (0/2)\nWhat you nailed: ...\nOne thing to watch: ...`
        : `Viva Turn 2 examiner for: "${shortAnswer}". If the student is wrong, gently challenge with a 1-sentence counter-example and ask 1 concrete follow-up question. If right, probe beyond buzzwords with 1 question. Under 65 words, spoken plain English, no markdown.`
    ).slice(0, 480);

    const started = performance.now();
    try {
      const response = await fetch(baseUrl + "/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Student-Token": token,
        },
        body: JSON.stringify({
          question,
          context,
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
      if (destroyed || myRun !== runId) return;
      if (!response.ok || !data.answer) {
        throw new Error(data.detail || data.error || `HTTP ${response.status}`);
      }
      lastLatencyMs = latencyMs;
      studentTurns.push(cleaned);
      tutorReplies.push(data.answer);
      lastFailedAnswer = "";
      addBubble("tutor", data.answer, latencyMs);
      if (isFinal) {
        logDetails.open = true;
        speakThen(data.answer, myRun, () => setPhase("done"));
        if (muted || !("speechSynthesis" in window)) setPhase("done");
      } else {
        speakThen(data.answer, myRun, () => startListening(myRun));
      }
    } catch (err) {
      if (destroyed || myRun !== runId) return;
      lastFailedAnswer = cleaned;
      retryBtn.hidden = false;
      logDetails.open = true;
      const msg = String(err instanceof Error ? err.message : err);
      addBubble("error", `Error: ${msg}`);
      setPhase("idle", "Could not reach tutor — tap Retry");
    }
  };

  const resetSession = () => {
    runId++;
    stopSpeech();
    studentTurns = [];
    tutorReplies = [];
    lastFailedAnswer = "";
    lastLatencyMs = null;
    liveTranscript = "";
    liveBox.textContent = "";
    textarea.value = "";
    retryBtn.hidden = true;
    logDetails.open = false;
    turnsBox.replaceChildren();
    promptPreview.textContent = topic.scenario;
    addBubble("tutor", topic.scenario);
    setPhase("idle");
  };

  orb.onclick = () => {
    if (phase === "idle") {
      const myRun = ++runId;
      speakThen(topic.scenario, myRun, () => startListening(myRun));
    } else if (phase === "speaking") {
      const myRun = ++runId;
      stopSpeech();
      startListening(myRun);
    } else if (phase === "listening") {
      try {
        recognition?.stop();
      } catch {
        // onend handles submission.
      }
    } else if (phase === "done") {
      resetSession();
    }
  };

  stopBtn.onclick = () => {
    runId++;
    stopSpeech();
    setPhase("idle", "Paused — tap orb to continue");
  };
  muteBtn.onclick = () => {
    muted = !muted;
    muteBtn.setAttribute("aria-pressed", String(!muted));
    muteBtn.textContent = muted ? "🔇 Voice muted" : "🔊 Voice on";
    if (muted && "speechSynthesis" in window) window.speechSynthesis.cancel();
  };
  select.onchange = () => {
    topic = VIVA_TOPICS.find((t) => t.id === select.value) ?? VIVA_TOPICS[0]!;
    resetSession();
  };
  resetBtn.onclick = resetSession;
  retryBtn.onclick = () => {
    if (lastFailedAnswer) void submitAnswer(lastFailedAnswer, ++runId);
  };
  nextTopicBtn.onclick = () => {
    const idx = VIVA_TOPICS.findIndex((t) => t.id === topic.id);
    topic = VIVA_TOPICS[(idx + 1) % VIVA_TOPICS.length]!;
    select.value = topic.id;
    resetSession();
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    const text = textarea.value.trim();
    if (!text) return;
    stopSpeech();
    lastFailedAnswer = "";
    void submitAnswer(text, ++runId);
  };

  resetSession();
  return () => {
    destroyed = true;
    runId++;
    stopSpeech();
  };
}

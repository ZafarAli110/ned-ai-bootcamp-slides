(function () {
  const EX = window.DL_EXAMPLES;
  const ROUTES = [
    { id: "neuron", day: 1, title: "1. Chai & ReLU", py: "https://github.com/ZafarAli110/ned-ai-bootcamp/blob/main/week4/day1/01_tensors_and_neurons/02_chai_temperature_neurons.py" },
    { id: "backprop", day: 1, title: "2. Blame Relay", py: "https://github.com/ZafarAli110/ned-ai-bootcamp/blob/main/week4/day1/02_backprop_and_pytorch_loop/01_backprop_by_hand.py" },
    { id: "curves", day: 1, title: "3. Overfitting Lab", py: "https://github.com/ZafarAli110/ned-ai-bootcamp/blob/main/week4/day1/04_checkpoints_and_experiment_lab/02_experiment_tracker.py" },
    { id: "cnn", day: 2, title: "4. 3x3 Flashlight", py: "https://github.com/ZafarAli110/ned-ai-bootcamp/blob/main/week4/day2/05_cnns_and_transfer_learning/01_convolution_by_hand.py" },
    { id: "attention", day: 2, title: "5. Pronoun Spotlight", py: "https://github.com/ZafarAli110/ned-ai-bootcamp/blob/main/week4/day2/06_attention_and_transformers/01_attention_by_hand.py" },
    { id: "inference", day: 2, title: "6. Tokens & Failures", py: "https://github.com/ZafarAli110/ned-ai-bootcamp/blob/main/week4/day2/06_attention_and_transformers/02_pretrained_transformer_colab.ipynb" },
  ];

  const state = {
    neuronMode: "relu",
    slope: 0,
    bias: 5.2,
    coldSlope: 0.2,
    hotSlope: 0.2,
    bpW1: 3.0,
    bpW2: 2.0,
    bpLr: 0.01,
    bpStep: 0,
    curveKey: "overfit",
    cnnPreset: "vertical",
    cnnFilter: "vertical",
    cnnOutR: 0,
    cnnOutC: 1,
    cnnPool: false,
    attnMode: "heavy",
    maxLen: 8,
  };

  function el(id) { return document.getElementById(id); }

  function renderNav(activeId) {
    const nav = el("routeNav");
    nav.innerHTML = ROUTES.map(
      (r) => `<a href="#${r.id}" class="${r.id === activeId ? "active" : ""}">${r.title}</a>`
    ).join("");
    const active = ROUTES.find((r) => r.id === activeId) || ROUTES[0];
    el("day1Link").classList.toggle("active", active.day === 1);
    el("day2Link").classList.toggle("active", active.day === 2);
    const idx = ROUTES.indexOf(active);
    el("routeCounter").textContent = `Lesson ${idx + 1} of ${ROUTES.length}`;
    el("prevBtn").disabled = idx === 0;
    el("nextBtn").disabled = idx === ROUTES.length - 1;
    el("prevBtn").onclick = () => { if (idx > 0) location.hash = ROUTES[idx - 1].id; };
    el("nextBtn").onclick = () => { if (idx < ROUTES.length - 1) location.hash = ROUTES[idx + 1].id; };
  }

  function setStory(eyebrow, title, paras, callout, pyPath) {
    el("story").innerHTML =
      `<div class="eyebrow">${eyebrow}</div>` +
      `<h1>${title}</h1>` +
      paras.map((p) => `<p>${p}</p>`).join("") +
      `<div class="callout">${callout}</div>` +
      `<a class="py-link" href="${pyPath}">Open matching Python file →</a>`;
  }

  function renderNeuron() {
    setStory(
      "Day 1 · Activation Functions",
      "Bend the Line: Chai Temperature",
      [
        "Five fictional chai tastings peak at 70°C (10/10) and drop on both sides: lukewarm (30°C -> 2) and boiling (110°C -> 2).",
        "Try fitting all 5 points with a <strong>Straight Line</strong> first. Notice it can never rise and then fall back down.",
        "Switch to the <strong>2-Neuron ReLU Tent</strong>. Each neuron bends at 70°C using <code>max(0, z)</code> so the pair hits every cup exactly."
      ],
      "<strong>Key idea:</strong> Without a bend like ReLU between layers, stacking 100 linear layers still produces one straight line.",
      ROUTES[0].py
    );
    el("labLabel").textContent = "Chai Taste Curve (Score out of 10)";
    const pts = EX.chai;
    const xOf = (t) => 52 + ((t - 20) / 100) * 520;
    const yOf = (s) => 226 - (s / 11) * 190;
    const predFn = (t) =>
      state.neuronMode === "linear"
        ? state.slope * ((t - 70) / 40) + state.bias
        : 10 - state.coldSlope * Math.max(0, 70 - t) - state.hotSlope * Math.max(0, t - 70);

    let linePts = [];
    for (let t = 25; t <= 115; t += 2) linePts.push(`${xOf(t).toFixed(1)},${yOf(predFn(t)).toFixed(1)}`);
    const mse = pts.reduce((acc, p) => acc + (predFn(p.temp) - p.score) ** 2, 0) / pts.length;

    el("visual").innerHTML = `
      <svg viewBox="0 0 600 265" role="img" aria-label="Chai temperature vs taste score plot">
        ${[0, 2, 4, 6, 8, 10].map((s) => `<line x1="52" x2="572" y1="${yOf(s)}" y2="${yOf(s)}" stroke="var(--edge)"/><text x="20" y="${yOf(s)+4}" fill="var(--muted)" font-size="12">${s}</text>`).join("")}
        ${[30, 50, 70, 90, 110].map((t) => `<text x="${xOf(t)}" y="246" text-anchor="middle" fill="var(--muted)" font-size="12">${t}°C</text>`).join("")}
        <text x="312" y="262" text-anchor="middle" fill="var(--muted)" font-size="12">Chai Temperature (°C)</text>
        <polyline points="${linePts.join(" ")}" fill="none" stroke="${state.neuronMode === "linear" ? "var(--coral)" : "var(--accent)"}" stroke-width="3.5" />
        ${pts.map((p) => `<circle cx="${xOf(p.temp)}" cy="${yOf(p.score)}" r="7" fill="var(--ink)" stroke="var(--paper)" stroke-width="2"/><text x="${xOf(p.temp)}" y="${yOf(p.score)-12}" text-anchor="middle" fill="var(--ink)" font-size="12" font-weight="700">${p.score}</text>`).join("")}
      </svg>`;

    el("controls").innerHTML = `
      <button id="mLin" class="${state.neuronMode === "linear" ? "chip-active" : ""}">Straight Line</button>
      <button id="mRelu" class="${state.neuronMode === "relu" ? "chip-active" : ""}">2-Neuron ReLU Tent</button>
      ${state.neuronMode === "linear"
        ? `<div class="slider-row"><span>Slope: ${state.slope.toFixed(1)}</span><input id="s1" type="range" min="-5" max="5" step="0.5" value="${state.slope}"></div>
           <div class="slider-row"><span>Bias: ${state.bias.toFixed(1)}</span><input id="s2" type="range" min="1" max="10" step="0.2" value="${state.bias}"></div>`
        : `<div class="slider-row"><span>Cold ReLU weight: ${state.coldSlope.toFixed(2)}</span><input id="s1" type="range" min="0" max="0.4" step="0.05" value="${state.coldSlope}"></div>
           <div class="slider-row"><span>Hot ReLU weight: ${state.hotSlope.toFixed(2)}</span><input id="s2" type="range" min="0" max="0.4" step="0.05" value="${state.hotSlope}"></div>`}`;

    el("output").innerHTML =
      state.neuronMode === "linear"
        ? `Mode: Straight line | MSE = <strong>${mse.toFixed(2)}</strong><br>At 50°C: ${predFn(50).toFixed(2)} (actual 6) · At 90°C: ${predFn(90).toFixed(2)} (actual 6)`
        : `Mode: 2-Neuron ReLU | MSE = <strong>${mse.toFixed(2)}</strong><br>At 50°C: 10 - ${state.coldSlope.toFixed(2)}*ReLU(70-50) - ${state.hotSlope.toFixed(2)}*ReLU(50-70) = <strong>${predFn(50).toFixed(2)}</strong>`;

    el("mLin").onclick = () => { state.neuronMode = "linear"; renderNeuron(); };
    el("mRelu").onclick = () => { state.neuronMode = "relu"; renderNeuron(); };
    el("s1").oninput = (e) => {
      if (state.neuronMode === "linear") state.slope = Number(e.target.value);
      else state.coldSlope = Number(e.target.value);
      renderNeuron();
    };
    el("s2").oninput = (e) => {
      if (state.neuronMode === "linear") state.bias = Number(e.target.value);
      else state.hotSlope = Number(e.target.value);
      renderNeuron();
    };
  }

  function renderBackprop() {
    setStory(
      "Day 1 · Backpropagation",
      "2-Station Delivery Blame Relay",
      [
        "Input <code>x = 2</code> flows through two weights: <code>h = x * w1</code>, then <code>ŷ = h * w2</code>. Actual target is <code>y = 10</code>.",
        "Forward math moves <strong>left to right</strong> to compute Loss <code>(ŷ - y)²</code>. Backpropagation moves <strong>right to left</strong> to measure each weight's blame.",
        "Click <strong>Take 1 Step</strong> with three learning rates to feel crawling (<code>0.002</code>), steady (<code>0.01</code>), and exploding (<code>0.12</code>)."
      ],
      "<strong>PyTorch check:</strong> At <code>w1=3, w2=2</code>, hand blame equals <code>w2.grad = 24.0</code> and <code>w1.grad = 16.0</code>.",
      ROUTES[1].py
    );
    el("labLabel").textContent = "Forward Pass -> Loss <- Backward Blame";
    const x = 2, y = 10, w1 = state.bpW1, w2 = state.bpW2;
    const h = x * w1, yhat = h * w2, loss = (yhat - y) ** 2;
    const dLoss = 2 * (yhat - y), gW2 = dLoss * h, gW1 = dLoss * w2 * x;

    el("visual").innerHTML = `
      <svg viewBox="0 0 600 190" role="img" aria-label="2-station forward and backward relay diagram">
        <rect x="18" y="54" width="76" height="58" rx="10" fill="var(--panel)" stroke="var(--accent)" stroke-width="2"/>
        <text x="56" y="79" text-anchor="middle" font-size="12" fill="var(--muted)">Input x</text>
        <text x="56" y="99" text-anchor="middle" font-size="18" font-weight="700" fill="var(--ink)">${x}</text>
        <line x1="94" y1="83" x2="160" y2="83" stroke="var(--accent)" stroke-width="3"/>
        <text x="127" y="72" text-anchor="middle" font-size="12" font-weight="700" fill="var(--accent)">w1=${w1.toFixed(2)}</text>

        <rect x="160" y="54" width="90" height="58" rx="10" fill="var(--panel)" stroke="var(--accent)" stroke-width="2"/>
        <text x="205" y="79" text-anchor="middle" font-size="12" fill="var(--muted)">Hidden h</text>
        <text x="205" y="99" text-anchor="middle" font-size="18" font-weight="700" fill="var(--ink)">${h.toFixed(2)}</text>
        <line x1="250" y1="83" x2="318" y2="83" stroke="var(--accent)" stroke-width="3"/>
        <text x="284" y="72" text-anchor="middle" font-size="12" font-weight="700" fill="var(--accent)">w2=${w2.toFixed(2)}</text>

        <rect x="318" y="54" width="96" height="58" rx="10" fill="var(--panel)" stroke="var(--accent)" stroke-width="2"/>
        <text x="366" y="79" text-anchor="middle" font-size="12" fill="var(--muted)">Pred ŷ</text>
        <text x="366" y="99" text-anchor="middle" font-size="18" font-weight="700" fill="var(--ink)">${yhat.toFixed(2)}</text>
        <line x1="414" y1="83" x2="466" y2="83" stroke="var(--coral)" stroke-width="3"/>

        <rect x="466" y="54" width="116" height="58" rx="10" fill="var(--coral-soft)" stroke="var(--coral)" stroke-width="2.5"/>
        <text x="524" y="79" text-anchor="middle" font-size="12" fill="var(--muted)">Loss (y=${y})</text>
        <text x="524" y="99" text-anchor="middle" font-size="18" font-weight="700" fill="var(--coral)">${loss.toFixed(2)}</text>

        <path d="M510 120 L510 150 L127 150 L127 120" fill="none" stroke="var(--coral)" stroke-width="2.5" stroke-dasharray="6 4"/>
        <text x="127" y="172" text-anchor="middle" font-size="12" font-weight="700" fill="var(--coral)">dL/dw1 = ${gW1.toFixed(1)}</text>
        <text x="284" y="172" text-anchor="middle" font-size="12" font-weight="700" fill="var(--coral)">dL/dw2 = ${gW2.toFixed(1)}</text>
        <text x="510" y="172" text-anchor="middle" font-size="12" font-weight="700" fill="var(--coral)">dL/dŷ = ${dLoss.toFixed(1)}</text>
      </svg>`;

    el("controls").innerHTML = `
      <button id="lrLow" class="${state.bpLr === 0.002 ? "chip-active" : ""}">lr=0.002 (Crawl)</button>
      <button id="lrOk" class="${state.bpLr === 0.01 ? "chip-active" : ""}">lr=0.01 (Good)</button>
      <button id="lrBig" class="${state.bpLr === 0.12 ? "chip-active" : ""}">lr=0.12 (Explode)</button>
      <button id="stepBtn" class="primary">Take 1 Step</button>`;

    el("output").innerHTML = `Step ${state.bpStep} · <strong>w_new = w - lr * grad</strong><br>w1: ${w1.toFixed(2)} - ${state.bpLr}*(${gW1.toFixed(1)}) = <strong>${(w1 - state.bpLr * gW1).toFixed(2)}</strong><br>w2: ${w2.toFixed(2)} - ${state.bpLr}*(${gW2.toFixed(1)}) = <strong>${(w2 - state.bpLr * gW2).toFixed(2)}</strong>`;

    el("lrLow").onclick = () => { state.bpLr = 0.002; renderBackprop(); };
    el("lrOk").onclick = () => { state.bpLr = 0.01; renderBackprop(); };
    el("lrBig").onclick = () => { state.bpLr = 0.12; renderBackprop(); };
    el("stepBtn").onclick = () => {
      state.bpW1 = Math.max(-20, Math.min(20, state.bpW1 - state.bpLr * gW1));
      state.bpW2 = Math.max(-20, Math.min(20, state.bpW2 - state.bpLr * gW2));
      state.bpStep += 1;
      renderBackprop();
    };
  }

  function renderCurves() {
    setStory(
      "Day 1 · Generalization",
      "Overfitting & Regularization Lab",
      [
        "Compare four learning curves on the exact same train/validation split.",
        "When <strong>train loss drops near 0</strong> while <strong>validation loss bends upward</strong>, your model is memorizing training noise.",
        "The dashed line marks the <strong>best validation epoch</strong> where safe checkpointing saves <code>state_dict</code>."
      ],
      "<strong>Rule of thumb:</strong> Never trust the final epoch blindly. Track validation loss every epoch and save the best checkpoint.",
      ROUTES[2].py
    );
    const cur = EX.curves[state.curveKey];
    el("labLabel").textContent = cur.label;
    const xOf = (i) => 48 + (i / (cur.train.length - 1)) * 520;
    const yOf = (v) => 222 - (v / 0.9) * 185;
    const trPath = cur.train.map((v, i) => `${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(" ");
    const vaPath = cur.val.map((v, i) => `${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(" ");
    const bx = xOf(cur.bestEpoch - 1);

    el("visual").innerHTML = `
      <svg viewBox="0 0 600 258" role="img" aria-label="Train vs validation loss curve">
        ${[0, 0.2, 0.4, 0.6, 0.8].map((v) => `<line x1="48" x2="568" y1="${yOf(v)}" y2="${yOf(v)}" stroke="var(--edge)"/><text x="12" y="${yOf(v)+4}" fill="var(--muted)" font-size="12">${v.toFixed(1)}</text>`).join("")}
        <line x1="${bx}" x2="${bx}" y1="30" y2="222" stroke="var(--good)" stroke-width="2" stroke-dasharray="5 4"/>
        <text x="${bx}" y="22" text-anchor="middle" fill="var(--good)" font-size="11" font-weight="700">Best ep ${cur.bestEpoch}</text>
        <polyline points="${trPath}" fill="none" stroke="var(--accent)" stroke-width="3"/>
        <polyline points="${vaPath}" fill="none" stroke="var(--coral)" stroke-width="3"/>
        <text x="568" y="246" text-anchor="end" fill="var(--muted)" font-size="12">Epoch (1 to 25)</text>
        <text x="64" y="246" fill="var(--accent)" font-size="12" font-weight="700">● Train Loss</text>
        <text x="170" y="246" fill="var(--coral)" font-size="12" font-weight="700">● Val Loss</text>
      </svg>`;

    el("controls").innerHTML = Object.entries(EX.curves)
      .map(([k, v]) => `<button data-curve="${k}" class="${k === state.curveKey ? "chip-active" : ""}">${v.label}</button>`)
      .join("");
    el("controls").querySelectorAll("button").forEach((b) => {
      b.onclick = () => { state.curveKey = b.dataset.curve; renderCurves(); };
    });
    el("output").innerHTML = cur.diagnosis;
  }

  function renderCNN() {
    setStory(
      "Day 2 · Convolutions & Pooling",
      "3×3 Flashlight Scanner",
      [
        "A convolution slides a tiny <code>3×3</code> filter over an image, multiplies each overlapping pixel by its filter weight, and adds all 9 results.",
        "Click any output cell on the right to see the exact <code>3×3</code> patch and all 9 multiply-and-add terms.",
        "Toggle <strong>2×2 Max Pooling</strong> to shrink the feature map while keeping the strongest edge signal."
      ],
      "<strong>Why it works:</strong> One tiny filter reuses just 9 weights across the whole image, unlike a flat MLP needing 19 million weights in layer 1.",
      ROUTES[3].py
    );
    el("labLabel").textContent = "5×5 Input × 3×3 Filter -> Feature Map";
    const img = EX.cnnPresets[state.cnnPreset];
    const filt = EX.cnnFilters[state.cnnFilter];
    const outMap = [];
    for (let r = 0; r < 3; r++) {
      let row = [];
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        for (let fr = 0; fr < 3; fr++) for (let fc = 0; fc < 3; fc++) sum += img[r + fr][c + fc] * filt.k[fr][fc];
        row.push(sum);
      }
      outMap.push(row);
    }

    const terms = [];
    let selectedSum = 0;
    for (let fr = 0; fr < 3; fr++) {
      for (let fc = 0; fc < 3; fc++) {
        const px = img[state.cnnOutR + fr][state.cnnOutC + fc];
        const wt = filt.k[fr][fc];
        selectedSum += px * wt;
        terms.push(`${px}×(${wt})`);
      }
    }

    const inHtml = img.map((row, r) =>
      row.map((val, c) => {
        const inPatch = r >= state.cnnOutR && r < state.cnnOutR + 3 && c >= state.cnnOutC && c < state.cnnOutC + 3;
        return `<div class="cell-btn ${inPatch ? "cell-in-patch" : ""}" style="background:${val ? "var(--accent-soft)" : "var(--panel)"}">${val}</div>`;
      }).join("")
    ).join("");

    const filtHtml = filt.k.flat().map((v) => `<div class="cell-btn" style="background:var(--panel)">${v}</div>`).join("");

    const outHtml = outMap.map((row, r) =>
      row.map((v, c) => `<button class="cell-btn ${r === state.cnnOutR && c === state.cnnOutC ? "cell-selected" : ""}" data-or="${r}" data-oc="${c}">${v}</button>`).join("")
    ).join("");

    const pooledMax = Math.max(outMap[0][0], outMap[0][1], outMap[1][0], outMap[1][1]);
    el("visual").innerHTML = `
      <div class="matrix-wrap">
        <div class="grid-box"><h4>5×5 Image</h4><div class="pixel-grid" style="grid-template-columns:repeat(5,auto)">${inHtml}</div></div>
        <div class="grid-box"><h4>3×3 ${filt.name}</h4><div class="pixel-grid" style="grid-template-columns:repeat(3,auto)">${filtHtml}</div></div>
        <div class="grid-box"><h4>${state.cnnPool ? "Max Pool (2×2 -> top-left)" : "3×3 Output Map"}</h4>${
          state.cnnPool
            ? `<div class="cell-btn cell-selected" style="width:76px;height:76px;font-size:20px;margin:auto">${pooledMax}</div>`
            : `<div class="pixel-grid" style="grid-template-columns:repeat(3,auto)">${outHtml}</div>`
        }</div>
      </div>`;

    el("controls").innerHTML =
      `<button data-p="vertical" class="${state.cnnPreset === "vertical" ? "chip-active" : ""}">Wall/Door</button>` +
      `<button data-p="horizontal" class="${state.cnnPreset === "horizontal" ? "chip-active" : ""}">Sky/Ground</button>` +
      `<button data-p="corner" class="${state.cnnPreset === "corner" ? "chip-active" : ""}">Corner</button>` +
      `<button data-f="vertical" class="${state.cnnFilter === "vertical" ? "chip-active" : ""}">Vertical Filter</button>` +
      `<button data-f="horizontal" class="${state.cnnFilter === "horizontal" ? "chip-active" : ""}">Horizontal Filter</button>` +
      `<button id="poolBtn" class="${state.cnnPool ? "chip-active" : ""}">${state.cnnPool ? "Pooling: ON" : "2×2 Max Pool"}</button>`;

    el("output").innerHTML = state.cnnPool
      ? `MaxPool2d keeps the strongest score from the top-left 2×2 patch: <strong>${pooledMax}</strong>`
      : `Cell (${state.cnnOutR}, ${state.cnnOutC}) = ${terms.join(" + ")} = <strong>${selectedSum}</strong>`;

    el("controls").querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => { state.cnnPreset = b.dataset.p; renderCNN(); }));
    el("controls").querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => { state.cnnFilter = b.dataset.f; renderCNN(); }));
    el("poolBtn").onclick = () => { state.cnnPool = !state.cnnPool; renderCNN(); };
    el("visual").querySelectorAll("[data-or]").forEach((b) => (b.onclick = () => {
      state.cnnOutR = Number(b.dataset.or);
      state.cnnOutC = Number(b.dataset.oc);
      renderCNN();
    }));
  }

  function renderAttention() {
    setStory(
      "Day 2 · Self-Attention (Q, K, V)",
      "Pronoun Spotlight: Heavy vs Tired",
      [
        "In <em>\"The rider dropped the box because <strong>it</strong> was ___\"</em>, a single word at the end flips what pronoun <strong>it</strong> means.",
        "<strong>Query (Q):</strong> what <em>it</em> searches for. <strong>Key (K):</strong> label on each earlier word. <strong>Value (V):</strong> meaning delivered once matched.",
        "Toggle <strong>heavy</strong> vs <strong>tired</strong> to watch Softmax attention weights swing between <code>box</code> (86%) and <code>rider</code> (86%)."
      ],
      "<strong>Encoder vs Decoder:</strong> DistilBERT reads the full sentence both ways; GPT-2 predicts only the next token left to right.",
      ROUTES[4].py
    );
    const data = EX.attention[state.attnMode];
    el("labLabel").textContent = "Attention Weights from Pronoun \"it\"";
    const xOf = (i) => 40 + i * 64;
    const itX = xOf(6);

    const arcs = data.candidates.map((c) => {
      const cx = xOf(c.idx);
      const midX = (cx + itX) / 2;
      const topY = 128 - (itX - cx) * 0.34;
      const peakY = 134 + (topY - 134) * 0.5;
      const width = 1.5 + c.weight * 8;
      return `<path d="M${cx} 134 Q${midX} ${topY} ${itX} 134" fill="none" stroke="${c.weight > 0.5 ? "var(--coral)" : "var(--accent)"}" stroke-width="${width.toFixed(1)}" opacity="${(0.35 + c.weight * 0.65).toFixed(2)}"/>
              <rect x="${midX - 21}" y="${peakY - 21}" width="42" height="18" rx="4" fill="var(--paper)"/>
              <text x="${midX}" y="${peakY - 8}" text-anchor="middle" fill="${c.weight > 0.5 ? "var(--coral)" : "var(--accent)"}" font-size="12" font-weight="700">${Math.round(c.weight * 100)}%</text>`;
    }).join("");

    const words = data.words.map((w, i) => {
      const isIt = i === 6;
      const isFocus = i === 8;
      return `<rect x="${xOf(i) - 27}" y="138" width="54" height="32" rx="6" fill="${isIt ? "var(--coral-soft)" : isFocus ? "var(--accent-soft)" : "var(--panel)"}" stroke="${isIt ? "var(--coral)" : "var(--edge)"}"/>
              <text x="${xOf(i)}" y="159" text-anchor="middle" font-size="12.5" font-weight="${isIt || isFocus ? 700 : 500}" fill="var(--ink)">${w}</text>`;
    }).join("");

    el("visual").innerHTML = `<svg viewBox="0 0 595 190" role="img" aria-label="Attention arcs from word it">${arcs}${words}</svg>`;
    el("controls").innerHTML =
      `<button id="aHeavy" class="${state.attnMode === "heavy" ? "chip-active" : ""}">...because it was HEAVY</button>` +
      `<button id="aTired" class="${state.attnMode === "tired" ? "chip-active" : ""}">...because it was TIRED</button>`;
    el("output").innerHTML = data.candidates
      .map((c) => `${c.word.padEnd(8)} | scaled Q·K=${c.qk.toFixed(2)} | Softmax=<strong>${Math.round(c.weight * 100)}%</strong>`)
      .join("<br>") + `<br><br>${data.meaning}`;

    el("aHeavy").onclick = () => { state.attnMode = "heavy"; renderAttention(); };
    el("aTired").onclick = () => { state.attnMode = "tired"; renderAttention(); };
  }

  function renderInference() {
    setStory(
      "Day 2 · Tokens & Failure Cases",
      "Next-Token Preview & Real Failures",
      [
        "Transformers never read raw words. They split text into <strong>subword tokens</strong> with integer IDs and cut anything past <code>max_length</code>.",
        "Slide <code>max_length</code> down to watch the critical final complaint (<code>\"spoiled.\"</code>) vanish silently.",
        "Below are three real reasons why a 95% confidence score from a pretrained model can still be wrong."
      ],
      "<strong>Modules 6 & 7:</strong> Prompt engineering and RAG build on top of this next-token mechanism.",
      ROUTES[5].py
    );
    el("labLabel").textContent = "Token Truncation, Next-Token & Failure Explorer";
    const toks = EX.inference.tokens.map((item, idx) =>
      `<div class="tok ${idx >= state.maxLen ? "tok-cut" : ""}">${item.t}<small>#${item.id}</small></div>`
    ).join("");
    const bars = EX.inference.nextTokens.map((n) =>
      `<div class="prob-bar-row"><span>${JSON.stringify(n.token)}</span><div class="prob-track"><div class="prob-fill" style="width:${Math.round(n.prob * 200)}%"></div></div><span>${Math.round(n.prob * 100)}%</span></div>`
    ).join("");
    const fails = EX.inference.failures.map((f) =>
      `<div class="fail-card"><strong>${f.title}</strong> · <span>${f.pred}</span><br><em>${f.input}</em><br>${f.why}</div>`
    ).join("");

    el("visual").innerHTML =
      `<div style="font:700 12px var(--mono);color:var(--muted);margin-bottom:6px">Tokenization (max_length = ${state.maxLen})</div>` +
      `<div class="tok-row">${toks}</div>` +
      `<div style="font:700 12px var(--mono);color:var(--muted);margin:10px 0 4px">Decoder next-token probs after "The rider dropped the box because"</div>` +
      bars;
    el("controls").innerHTML = `<div class="slider-row"><span>max_length = ${state.maxLen} tokens</span><input id="maxLenSlider" type="range" min="4" max="10" step="1" value="${state.maxLen}"></div>`;
    el("output").innerHTML = `<strong>3 Pretrained Transformer Failure Cases</strong>${fails}`;
    el("maxLenSlider").oninput = (e) => { state.maxLen = Number(e.target.value); renderInference(); };
  }

  function render() {
    const hash = location.hash.replace("#", "") || "neuron";
    const active = ROUTES.some((r) => r.id === hash) ? hash : "neuron";
    renderNav(active);
    if (active === "neuron") renderNeuron();
    else if (active === "backprop") renderBackprop();
    else if (active === "curves") renderCurves();
    else if (active === "cnn") renderCNN();
    else if (active === "attention") renderAttention();
    else renderInference();
  }

  el("resetBtn").onclick = () => {
    Object.assign(state, {
      neuronMode: "relu", slope: 0, bias: 5.2, coldSlope: 0.2, hotSlope: 0.2,
      bpW1: 3.0, bpW2: 2.0, bpLr: 0.01, bpStep: 0,
      curveKey: "overfit", cnnPreset: "vertical", cnnFilter: "vertical",
      cnnOutR: 0, cnnOutC: 1, cnnPool: false, attnMode: "heavy", maxLen: 8,
    });
    render();
  };

  el("themeBtn").onclick = () => {
    document.documentElement.classList.toggle("dark");
  };

  window.addEventListener("hashchange", render);
  render();
})();

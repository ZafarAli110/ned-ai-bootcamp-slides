/*
 * Module 4 Offline Interactive Deep Learning Playground
 * Works via file:// and local HTTP with zero external dependencies.
 */
(function () {
  "use strict";

  const app = document.getElementById("app");
  const labTitle = document.getElementById("lab-title");
  const labSubtitle = document.getElementById("lab-subtitle");
  const navLinks = Array.from(document.querySelectorAll("nav a[data-tab]"));
  const themeBtn = document.getElementById("theme-toggle");

  // --- Theme toggle (light / dark using CSS variables) ---
  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("ned-dl-playground-theme", theme);
    } catch (_) {
      // Ignore storage errors on restricted file:// origins.
    }
  }
  const savedTheme = (() => {
    try {
      return localStorage.getItem("ned-dl-playground-theme");
    } catch (_) {
      return null;
    }
  })();
  setTheme(savedTheme === "dark" ? "dark" : "light");
  themeBtn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    setTheme(current === "dark" ? "light" : "dark");
  });

  // =========================================================================
  // TAB 1: NEURON & ACTIVATIONS (ReLU, Sigmoid, GELU)
  // =========================================================================
  const neuronState = {
    x1: 1.0,
    x2: 0.5,
    w1: 0.9,
    w2: -0.3,
    b: 0.1,
    activation: "relu",
  };

  function applyActivation(name, z) {
    if (name === "relu") return Math.max(0, z);
    if (name === "sigmoid") return 1 / (1 + Math.exp(-z));
    // Standard tanh approximation for GELU used in PyTorch / Transformers.
    const c = Math.sqrt(2 / Math.PI) * (z + 0.044715 * z * z * z);
    return 0.5 * z * (1 + Math.tanh(c));
  }

  function renderNeuronCurveSvg(name, zVal, outVal) {
    const W = 440;
    const H = 220;
    const pad = 34;
    const xMin = -4;
    const xMax = 4;
    const yMin = name === "sigmoid" ? -0.2 : -1.5;
    const yMax = name === "sigmoid" ? 1.2 : 4.0;
    const toX = (x) => pad + ((x - xMin) / (xMax - xMin)) * (W - 2 * pad);
    const toY = (y) => H - pad - ((y - yMin) / (yMax - yMin)) * (H - 2 * pad);

    const pts = [];
    for (let i = 0; i <= 80; i++) {
      const x = xMin + (i / 80) * (xMax - xMin);
      const y = applyActivation(name, x);
      pts.push(`${toX(x).toFixed(1)},${toY(y).toFixed(1)}`);
    }
    const clampedZ = Math.max(xMin, Math.min(xMax, zVal));
    const clampedY = Math.max(yMin, Math.min(yMax, outVal));
    const px = toX(clampedZ).toFixed(1);
    const py = toY(clampedY).toFixed(1);
    const xAxisY = toY(0).toFixed(1);
    const yAxisX = toX(0).toFixed(1);

    return `
      <svg class="plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="${name} activation curve">
        <line x1="${pad}" y1="${xAxisY}" x2="${W - pad}" y2="${xAxisY}" stroke="var(--border)" stroke-width="1.5" />
        <line x1="${yAxisX}" y1="${pad}" x2="${yAxisX}" y2="${H - pad}" stroke="var(--border)" stroke-width="1.5" />
        <polyline fill="none" stroke="var(--accent)" stroke-width="3" points="${pts.join(" ")}" />
        <circle cx="${px}" cy="${py}" r="6" fill="var(--warn)" stroke="var(--panel)" stroke-width="2" />
        <text x="${W - pad}" y="${Number(xAxisY) - 6}" text-anchor="end" fill="var(--muted)" font-size="11">z (before activation)</text>
        <text x="${Number(yAxisX) + 6}" y="${pad + 10}" fill="var(--muted)" font-size="11">output</text>
      </svg>
    `;
  }

  function renderNeuronTab() {
    labTitle.textContent = "1. Neuron, Weights, Bias & Activation Functions";
    labSubtitle.textContent =
      "Matches Day 1 Class 1 slides and 02_neurons_and_layers.py. Move one slider at a time while holding the others constant.";

    const weightedSum = neuronState.w1 * neuronState.x1 + neuronState.w2 * neuronState.x2;
    const z = weightedSum + neuronState.b;
    const out = applyActivation(neuronState.activation, z);
    const actLabel = { relu: "ReLU", sigmoid: "Sigmoid", gelu: "GELU" }[neuronState.activation];
    const torchLine = {
      relu: "nn.ReLU()",
      sigmoid: "nn.Sigmoid()",
      gelu: "nn.GELU()",
    }[neuronState.activation];

    app.innerHTML = `
      <div class="grid-two">
        <section class="card">
          <h2>Controls</h2>
          <div class="control-group">
            ${sliderHtml("x1", "Input x₁", neuronState.x1, -2, 2, 0.5)}
            ${sliderHtml("x2", "Input x₂", neuronState.x2, -2, 2, 0.5)}
            ${sliderHtml("w1", "Weight w₁", neuronState.w1, -2, 2, 0.1)}
            ${sliderHtml("w2", "Weight w₂", neuronState.w2, -2, 2, 0.1)}
            ${sliderHtml("b", "Bias b", neuronState.b, -2, 2, 0.1)}
            <label class="slider-row">
              <span class="slider-head"><span>Activation function</span><span>${actLabel}</span></span>
              <select id="act-select">
                <option value="relu" ${neuronState.activation === "relu" ? "selected" : ""}>ReLU (hidden layers in MLPs & CNNs)</option>
                <option value="sigmoid" ${neuronState.activation === "sigmoid" ? "selected" : ""}>Sigmoid (binary probability 0 to 1)</option>
                <option value="gelu" ${neuronState.activation === "gelu" ? "selected" : ""}>GELU (smooth ReLU used in Transformers)</option>
              </select>
            </label>
          </div>
          <div class="btn-row">
            <button id="neuron-reset" type="button">Reset to slide values</button>
          </div>
        </section>

        <section class="card">
          <h2>Forward Calculation & Curve</h2>
          <div class="stat-row">
            <div class="stat"><small>Weighted sum</small><strong>${weightedSum.toFixed(2)}</strong></div>
            <div class="stat"><small>Before activation (z)</small><strong>${z.toFixed(2)}</strong></div>
            <div class="stat"><small>After ${actLabel}</small><strong>${out.toFixed(3)}</strong></div>
          </div>
          ${renderNeuronCurveSvg(neuronState.activation, z, out)}
          <div class="formula-box">z = (${neuronState.w1.toFixed(1)} × ${neuronState.x1.toFixed(1)}) + (${neuronState.w2.toFixed(1)} × ${neuronState.x2.toFixed(1)}) + ${neuronState.b.toFixed(1)} = ${z.toFixed(2)}
output = ${actLabel}(${z.toFixed(2)}) = ${out.toFixed(3)}

# Matching PyTorch:
layer = nn.Linear(in_features=2, out_features=1)
output = ${torchLine}(layer(inputs))</div>
        </section>
      </div>
    `;

    ["x1", "x2", "w1", "w2", "b"].forEach((key) => {
      document.getElementById(`slider-${key}`).addEventListener("input", (e) => {
        neuronState[key] = parseFloat(e.target.value);
        renderNeuronTab();
      });
    });
    document.getElementById("act-select").addEventListener("change", (e) => {
      neuronState.activation = e.target.value;
      renderNeuronTab();
    });
    document.getElementById("neuron-reset").addEventListener("click", () => {
      Object.assign(neuronState, { x1: 1.0, x2: 0.5, w1: 0.9, w2: -0.3, b: 0.1, activation: "relu" });
      renderNeuronTab();
    });
  }

  // =========================================================================
  // TAB 2: BACKPROPAGATION & OPTIMIZERS (SGD vs Adam vs AdamW)
  // =========================================================================
  // Toy convex loss L(w) = (w - 2)^2 so gradient dL/dw = 2*(w - 2).
  const TARGET_W = 2.0;
  function createOptState(startW) {
    return {
      step: 0,
      lr: 0.15,
      weightDecay: 0.05,
      sgd: { w: startW, history: [startW] },
      adam: { w: startW, m: 0, v: 0, history: [startW] },
      adamw: { w: startW, m: 0, v: 0, history: [startW] },
    };
  }
  let optState = createOptState(-1.5);

  function stepOptimizers(count) {
    const beta1 = 0.9;
    const beta2 = 0.999;
    const eps = 1e-8;
    for (let k = 0; k < count; k++) {
      optState.step += 1;
      const t = optState.step;
      const lr = optState.lr;
      const wd = optState.weightDecay;

      // 1. SGD
      const gSgd = 2 * (optState.sgd.w - TARGET_W);
      optState.sgd.w -= lr * gSgd;
      optState.sgd.history.push(optState.sgd.w);

      // 2. Adam (coupled L2 penalty)
      const gAdam = 2 * (optState.adam.w - TARGET_W) + wd * optState.adam.w;
      optState.adam.m = beta1 * optState.adam.m + (1 - beta1) * gAdam;
      optState.adam.v = beta2 * optState.adam.v + (1 - beta2) * gAdam * gAdam;
      const mHatA = optState.adam.m / (1 - Math.pow(beta1, t));
      const vHatA = optState.adam.v / (1 - Math.pow(beta2, t));
      optState.adam.w -= (lr * mHatA) / (Math.sqrt(vHatA) + eps);
      optState.adam.history.push(optState.adam.w);

      // 3. AdamW (decoupled weight decay applied directly to weight)
      const gAdamW = 2 * (optState.adamw.w - TARGET_W);
      optState.adamw.m = beta1 * optState.adamw.m + (1 - beta1) * gAdamW;
      optState.adamw.v = beta2 * optState.adamw.v + (1 - beta2) * gAdamW * gAdamW;
      const mHatW = optState.adamw.m / (1 - Math.pow(beta1, t));
      const vHatW = optState.adamw.v / (1 - Math.pow(beta2, t));
      optState.adamw.w = optState.adamw.w * (1 - lr * wd) - (lr * mHatW) / (Math.sqrt(vHatW) + eps);
      optState.adamw.history.push(optState.adamw.w);
    }
  }

  function renderLossCurveSvg() {
    const W = 460;
    const H = 230;
    const pad = 34;
    const wMin = -2.5;
    const wMax = 4.5;
    const lMax = 20;
    const toX = (w) => pad + ((w - wMin) / (wMax - wMin)) * (W - 2 * pad);
    const toY = (l) => H - pad - (Math.min(lMax, l) / lMax) * (H - 2 * pad);

    const pts = [];
    for (let i = 0; i <= 80; i++) {
      const w = wMin + (i / 80) * (wMax - wMin);
      const loss = (w - TARGET_W) * (w - TARGET_W);
      pts.push(`${toX(w).toFixed(1)},${toY(loss).toFixed(1)}`);
    }

    const dot = (w, color) => {
      const cw = Math.max(wMin, Math.min(wMax, w));
      const loss = (cw - TARGET_W) * (cw - TARGET_W);
      return `<circle cx="${toX(cw).toFixed(1)}" cy="${toY(loss).toFixed(1)}" r="6" fill="${color}" stroke="var(--panel)" stroke-width="2" />`;
    };

    return `
      <svg class="plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="Loss curve L(w) = (w - 2)^2 with SGD, Adam, and AdamW positions">
        <line x1="${pad}" y1="${H - pad}" x2="${W - pad}" y2="${H - pad}" stroke="var(--border)" stroke-width="1.5" />
        <line x1="${toX(TARGET_W).toFixed(1)}" y1="${pad}" x2="${toX(TARGET_W).toFixed(1)}" y2="${H - pad}" stroke="var(--border)" stroke-dasharray="4 4" />
        <polyline fill="none" stroke="var(--muted)" stroke-width="2.5" points="${pts.join(" ")}" />
        ${dot(optState.sgd.w, "#0ea5e9")}
        ${dot(optState.adam.w, "#f59e0b")}
        ${dot(optState.adamw.w, "var(--accent)")}
        <text x="${toX(TARGET_W).toFixed(1)}" y="${pad - 8}" text-anchor="middle" fill="var(--muted)" font-size="11">Minimum loss at w = 2.0</text>
        <text x="${W - pad}" y="${H - 10}" text-anchor="end" fill="var(--muted)" font-size="11">Weight w</text>
      </svg>
    `;
  }

  function renderBackpropTab() {
    labTitle.textContent = "2. Backpropagation & Optimizers (SGD vs Adam vs AdamW)";
    labSubtitle.textContent =
      "Watch forward pass -> loss L(w) = (w - 2)² -> backward gradient dL/dw = 2(w - 2) -> parameter update across 3 optimizers.";

    const lossOf = (w) => (w - TARGET_W) * (w - TARGET_W);
    const gradOf = (w) => 2 * (w - TARGET_W);

    app.innerHTML = `
      <div class="grid-two">
        <section class="card">
          <h2>Training Step Controls</h2>
          <p>All 3 optimizers start at the exact same weight <strong>w = -1.50</strong> and try to reach the minimum at <strong>w = 2.00</strong>.</p>
          <div class="control-group">
            ${sliderHtml("lr", "Learning rate (step size)", optState.lr, 0.05, 0.6, 0.05)}
            ${sliderHtml("wd", "Weight decay (AdamW shrinks large weights)", optState.weightDecay, 0.0, 0.2, 0.01)}
          </div>
          <div class="btn-row">
            <button id="step-1" class="primary" type="button">Step 1 update</button>
            <button id="step-10" type="button">Run 10 steps</button>
            <button id="opt-reset" type="button">Reset</button>
          </div>
          <div class="formula-box"># 5-step PyTorch training loop (04_training_loop.py)
predictions = model(inputs)             # 1. Forward pass
loss = loss_function(predictions, y)    # 2. Measure error
optimizer.zero_grad()                   # 3. Clear old gradients
loss.backward()                         # 4. Backpropagation (chain rule)
optimizer.step()                        # 5. Update weights (SGD / Adam / AdamW)</div>
        </section>

        <section class="card">
          <h2>Step ${optState.step} · Live Loss Curve</h2>
          ${renderLossCurveSvg()}
          <div class="stat-row">
            <div class="stat">
              <small style="color:#0ea5e9">SGD</small>
              <strong>w=${optState.sgd.w.toFixed(2)}</strong>
              <small>loss=${lossOf(optState.sgd.w).toFixed(2)} · grad=${gradOf(optState.sgd.w).toFixed(2)}</small>
            </div>
            <div class="stat">
              <small style="color:#f59e0b">Adam</small>
              <strong>w=${optState.adam.w.toFixed(2)}</strong>
              <small>loss=${lossOf(optState.adam.w).toFixed(2)} · grad=${gradOf(optState.adam.w).toFixed(2)}</small>
            </div>
            <div class="stat">
              <small style="color:var(--accent)">AdamW</small>
              <strong>w=${optState.adamw.w.toFixed(2)}</strong>
              <small>loss=${lossOf(optState.adamw.w).toFixed(2)} · grad=${gradOf(optState.adamw.w).toFixed(2)}</small>
            </div>
          </div>
        </section>
      </div>
    `;

    document.getElementById("slider-lr").addEventListener("input", (e) => {
      optState.lr = parseFloat(e.target.value);
      renderBackpropTab();
    });
    document.getElementById("slider-wd").addEventListener("input", (e) => {
      optState.weightDecay = parseFloat(e.target.value);
      renderBackpropTab();
    });
    document.getElementById("step-1").addEventListener("click", () => {
      stepOptimizers(1);
      renderBackpropTab();
    });
    document.getElementById("step-10").addEventListener("click", () => {
      stepOptimizers(10);
      renderBackpropTab();
    });
    document.getElementById("opt-reset").addEventListener("click", () => {
      const lr = optState.lr;
      const wd = optState.weightDecay;
      optState = createOptState(-1.5);
      optState.lr = lr;
      optState.weightDecay = wd;
      renderBackpropTab();
    });
  }

  // =========================================================================
  // TAB 3: CNN FILTER & MAX POOLING
  // =========================================================================
  const CNN_PRESETS = {
    vertical: [
      [0, 0, 1, 0, 0],
      [0, 0, 1, 0, 0],
      [0, 0, 1, 0, 0],
      [0, 0, 1, 0, 0],
      [0, 0, 1, 0, 0],
    ],
    horizontal: [
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
      [1, 1, 1, 1, 1],
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
    ],
    plus: [
      [0, 0, 1, 0, 0],
      [0, 0, 1, 0, 0],
      [1, 1, 1, 1, 1],
      [0, 0, 1, 0, 0],
      [0, 0, 1, 0, 0],
    ],
  };

  const CNN_FILTERS = {
    vertical: {
      name: "Vertical edge filter",
      grid: [
        [-1, 2, -1],
        [-1, 2, -1],
        [-1, 2, -1],
      ],
    },
    horizontal: {
      name: "Horizontal edge filter",
      grid: [
        [-1, -1, -1],
        [2, 2, 2],
        [-1, -1, -1],
      ],
    },
    blur: {
      name: "Box sum (smoothing)",
      grid: [
        [1, 1, 1],
        [1, 1, 1],
        [1, 1, 1],
      ],
    },
  };

  const cnnState = {
    image: CNN_PRESETS.vertical.map((r) => r.slice()),
    filterKey: "vertical",
    focusR: 1,
    focusC: 1,
  };

  function renderCnnTab() {
    labTitle.textContent = "3. CNN 3x3 Convolution Filter & Max Pooling";
    labSubtitle.textContent =
      "Click any pixel in the 5x5 image to flip it (0 or 1). Click any cell in the 3x3 feature map to inspect its multiply-and-add calculation.";

    const filter = CNN_FILTERS[cnnState.filterKey].grid;
    const fmap = [];
    for (let r = 0; r < 3; r++) {
      const row = [];
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        for (let fr = 0; fr < 3; fr++) {
          for (let fc = 0; fc < 3; fc++) {
            sum += cnnState.image[r + fr][c + fc] * filter[fr][fc];
          }
        }
        row.push(Math.max(0, sum)); // ReLU
      }
      fmap.push(row);
    }

    // 2x2 Max Pooling (stride 1) over the 3x3 feature map -> 2x2 pooled output
    const pooled = [
      [
        Math.max(fmap[0][0], fmap[0][1], fmap[1][0], fmap[1][1]),
        Math.max(fmap[0][1], fmap[0][2], fmap[1][1], fmap[1][2]),
      ],
      [
        Math.max(fmap[1][0], fmap[1][1], fmap[2][0], fmap[2][1]),
        Math.max(fmap[1][1], fmap[1][2], fmap[2][1], fmap[2][2]),
      ],
    ];

    // Detailed calculation for focused output cell
    const terms = [];
    let rawSum = 0;
    for (let fr = 0; fr < 3; fr++) {
      for (let fc = 0; fc < 3; fc++) {
        const px = cnnState.image[cnnState.focusR + fr][cnnState.focusC + fc];
        const wt = filter[fr][fc];
        rawSum += px * wt;
        terms.push(`(${px}×${wt})`);
      }
    }
    const reluVal = Math.max(0, rawSum);

    const imgCells = cnnState.image
      .map((row, r) =>
        row
          .map((val, c) => {
            const inPatch =
              r >= cnnState.focusR &&
              r < cnnState.focusR + 3 &&
              c >= cnnState.focusC &&
              c < cnnState.focusC + 3;
            const bg = val ? "var(--ink)" : "var(--surface)";
            const fg = val ? "var(--panel)" : "var(--muted)";
            return `<button type="button" class="pixel-cell ${inPatch ? "active-patch" : ""}" data-r="${r}" data-c="${c}" style="background:${bg};color:${fg}">${val}</button>`;
          })
          .join(""),
      )
      .join("");

    const filterCells = filter
      .flat()
      .map(
        (v) =>
          `<div class="pixel-cell" style="background:var(--surface);color:var(--ink)">${v}</div>`,
      )
      .join("");

    const fmapCells = fmap
      .map((row, r) =>
        row
          .map((val, c) => {
            const active = r === cnnState.focusR && c === cnnState.focusC;
            const bg = val > 0 ? "var(--accent-soft)" : "var(--surface)";
            return `<button type="button" class="pixel-cell ${active ? "active-patch" : ""}" data-fr="${r}" data-fc="${c}" style="background:${bg};color:var(--ink)">${val}</button>`;
          })
          .join(""),
      )
      .join("");

    const poolCells = pooled
      .flat()
      .map(
        (v) =>
          `<div class="pixel-cell" style="background:var(--accent);color:var(--accent-ink)">${v}</div>`,
      )
      .join("");

    app.innerHTML = `
      <section class="card">
        <div class="btn-row">
          <button type="button" data-preset="vertical">Preset: Vertical line</button>
          <button type="button" data-preset="horizontal">Preset: Horizontal line</button>
          <button type="button" data-preset="plus">Preset: Plus sign</button>
          <label style="min-width:220px">
            <select id="cnn-filter-select">
              <option value="vertical" ${cnnState.filterKey === "vertical" ? "selected" : ""}>Filter: Vertical edge detector</option>
              <option value="horizontal" ${cnnState.filterKey === "horizontal" ? "selected" : ""}>Filter: Horizontal edge detector</option>
              <option value="blur" ${cnnState.filterKey === "blur" ? "selected" : ""}>Filter: Box sum (smoothing)</option>
            </select>
          </label>
        </div>

        <div class="matrix-wrap">
          <div>
            <h3>5x5 Input Image (click to toggle)</h3>
            <div class="pixel-grid" style="grid-template-columns:repeat(5,auto);margin-top:8px">${imgCells}</div>
          </div>
          <div>
            <h3>3x3 Learned Filter</h3>
            <div class="pixel-grid" style="grid-template-columns:repeat(3,auto);margin-top:8px">${filterCells}</div>
          </div>
          <div>
            <h3>3x3 Feature Map + ReLU</h3>
            <div class="pixel-grid" style="grid-template-columns:repeat(3,auto);margin-top:8px">${fmapCells}</div>
          </div>
          <div>
            <h3>2x2 Max Pooling</h3>
            <div class="pixel-grid" style="grid-template-columns:repeat(2,auto);margin-top:8px">${poolCells}</div>
          </div>
        </div>

        <div class="formula-box">Selected Feature Map Cell [${cnnState.focusR}, ${cnnState.focusC}]:
Patch × Filter = ${terms.join(" + ")} = ${rawSum}
After ReLU = max(0, ${rawSum}) = ${reluVal}</div>
      </section>
    `;

    app.querySelectorAll("button[data-r]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const r = Number(btn.dataset.r);
        const c = Number(btn.dataset.c);
        cnnState.image[r][c] = cnnState.image[r][c] ? 0 : 1;
        renderCnnTab();
      });
    });
    app.querySelectorAll("button[data-fr]").forEach((btn) => {
      btn.addEventListener("click", () => {
        cnnState.focusR = Number(btn.dataset.fr);
        cnnState.focusC = Number(btn.dataset.fc);
        renderCnnTab();
      });
    });
    app.querySelectorAll("button[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        cnnState.image = CNN_PRESETS[btn.dataset.preset].map((r) => r.slice());
        renderCnnTab();
      });
    });
    document.getElementById("cnn-filter-select").addEventListener("change", (e) => {
      cnnState.filterKey = e.target.value;
      renderCnnTab();
    });
  }

  // =========================================================================
  // TAB 4: SELF-ATTENTION & NEXT-TOKEN SAMPLING
  // =========================================================================
  const TOKENS = ["The", "tired", "cat", "slept"];
  // Illustrative query-key similarity matrix (before causal mask + softmax).
  const RAW_SCORES = [
    [1.8, 0.2, 0.4, 0.1],
    [0.3, 1.5, 1.4, 0.2],
    [0.5, 1.7, 2.0, 0.3],
    [0.2, 1.3, 2.2, 1.6],
  ];
  const NEXT_TOKENS = [
    { token: "on", logit: 3.1 },
    { token: "peacefully", logit: 2.5 },
    { token: "all", logit: 1.8 },
    { token: "under", logit: 1.1 },
    { token: "loudly", logit: 0.2 },
    { token: "banana", logit: -1.4 },
  ];

  const attnState = {
    queryIndex: 3,
    causalMask: true,
    temperature: 1.0,
    topK: 6,
  };

  function softmax(scores) {
    const valid = scores.filter((v) => Number.isFinite(v));
    const maxVal = Math.max(...valid);
    const exps = scores.map((v) => (Number.isFinite(v) ? Math.exp(v - maxVal) : 0));
    const total = exps.reduce((a, b) => a + b, 0) || 1;
    return exps.map((e) => e / total);
  }

  function renderAttentionTab() {
    labTitle.textContent = "4. Self-Attention & Next-Token Sampling";
    labSubtitle.textContent =
      "Matches Day 2 Class 4 slides (bonus/02_attention.py & bonus/04_tiny_transformer.py). Inspect causal self-attention weights and temperature / top-k sampling.";

    const rawRow = RAW_SCORES[attnState.queryIndex].map((score, j) =>
      attnState.causalMask && j > attnState.queryIndex ? -Infinity : score,
    );
    const weights = softmax(rawRow);

    // Next-token probabilities with temperature + top-k
    const scaled = NEXT_TOKENS.map((item) => item.logit / attnState.temperature);
    const masked = scaled.map((val, idx) => (idx < attnState.topK ? val : -Infinity));
    const probs = softmax(masked);

    const tokenButtons = TOKENS.map(
      (tok, idx) =>
        `<button type="button" class="token-pill ${idx === attnState.queryIndex ? "selected" : ""}" data-q="${idx}">${idx}: "${tok}"</button>`,
    ).join("");

    const attnBars = TOKENS.map((tok, j) => {
      const blocked = attnState.causalMask && j > attnState.queryIndex;
      const pct = (weights[j] * 100).toFixed(1);
      return `
        <div class="bar-item ${blocked ? "muted" : ""}">
          <strong>"${tok}"</strong>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
          <span>${blocked ? "masked" : pct + "%"}</span>
        </div>
      `;
    }).join("");

    const sampleBars = NEXT_TOKENS.map((item, idx) => {
      const excluded = idx >= attnState.topK;
      const pct = (probs[idx] * 100).toFixed(1);
      return `
        <div class="bar-item ${excluded ? "muted" : ""}">
          <code>${item.token}</code>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
          <span>${excluded ? "cut" : pct + "%"}</span>
        </div>
      `;
    }).join("");

    app.innerHTML = `
      <div class="grid-two">
        <section class="card">
          <h2>Self-Attention Weights (Q · K -> Softmax)</h2>
          <p>Pick a query token to see how much attention it pays to each token in the sentence:</p>
          <div class="token-row">${tokenButtons}</div>
          <label style="display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600">
            <input id="causal-toggle" type="checkbox" ${attnState.causalMask ? "checked" : ""} />
            Apply causal mask (block future tokens during next-token prediction)
          </label>
          <div class="bar-list">${attnBars}</div>
          <div class="formula-box">Query token: "${TOKENS[attnState.queryIndex]}"
Notice: with causal mask ON, "${TOKENS[attnState.queryIndex]}" can only attend to tokens 0..${attnState.queryIndex}.</div>
        </section>

        <section class="card">
          <h2>Next-Token Sampling: "The tired cat slept ___"</h2>
          <p>Temperature and top-k change variety without changing the model's underlying learned logits.</p>
          <div class="control-group">
            ${sliderHtml("temp", "Temperature (lower = sharper, higher = flatter)", attnState.temperature, 0.2, 2.0, 0.1)}
            ${sliderHtml("topk", "Top-k (keep only the k highest-logit tokens)", attnState.topK, 1, 6, 1)}
          </div>
          <div class="bar-list">${sampleBars}</div>
        </section>
      </div>
    `;

    app.querySelectorAll("button[data-q]").forEach((btn) => {
      btn.addEventListener("click", () => {
        attnState.queryIndex = Number(btn.dataset.q);
        renderAttentionTab();
      });
    });
    document.getElementById("causal-toggle").addEventListener("change", (e) => {
      attnState.causalMask = e.target.checked;
      renderAttentionTab();
    });
    document.getElementById("slider-temp").addEventListener("input", (e) => {
      attnState.temperature = parseFloat(e.target.value);
      renderAttentionTab();
    });
    document.getElementById("slider-topk").addEventListener("input", (e) => {
      attnState.topK = parseInt(e.target.value, 10);
      renderAttentionTab();
    });
  }

  // --- Shared slider helper ---
  function sliderHtml(id, label, value, min, max, step) {
    return `
      <label class="slider-row">
        <span class="slider-head"><span>${label}</span><code>${value}</code></span>
        <input id="slider-${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" />
      </label>
    `;
  }

  // --- Hash routing ---
  const ROUTES = {
    neuron: renderNeuronTab,
    backprop: renderBackpropTab,
    cnn: renderCnnTab,
    attention: renderAttentionTab,
  };

  function route() {
    const hash = (window.location.hash || "#neuron").replace("#", "");
    const activeKey = ROUTES[hash] ? hash : "neuron";
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.dataset.tab === activeKey);
    });
    ROUTES[activeKey]();
  }

  window.addEventListener("hashchange", route);
  route();
})();

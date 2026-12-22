import type { Deck, Slide } from "../src/types.ts";
import { bootcampOutlineSlides } from "./bootcamp-outline.ts";

const route = [
  ["intro", "9:00 AM", "Module 4 overview & LeafLens"],
  ["neurons", "9:05 AM", "Ch 1 · Neurons, ReLU & tensors"],
  ["backprop", "9:55 AM", "Ch 2 · Backprop & PyTorch loop"],
  ["generalize", "11:45 AM", "Ch 3 · Optimizers & regularization"],
  ["checkpoints", "2:00 PM", "Ch 4 · Scheduling, checkpoints & TrainLab"],
] as const;

export const deck: Deck = {
  title: "Module 4 · Day 1: Neural Networks & PyTorch",
  brand: "NED AI Bootcamp",
  footer: "Module 4 · Day 1 (Saturday)  /  O for chapters  ·  N for notes",
  parts: route.map(([id, time, title]) => ({ id, title: `${time} · ${title}` })),
  overview: "day1-chapters",
  outline: "bootcamp-outline",
};

export const slides: Slide[] = [];
let part = "intro";

function section(index: number, title: string, subtitle: string, notes: string) {
  const [id, time, name] = route[index]!;
  part = id;
  slides.push({ id, part, layout: "section", eyebrow: `${time}   /   ${name}`, title, subtitle, notes });
}

function visual(id: string, title: string, question: string, panelHtml: string, conclusion: string, notes: string) {
  slides.push({
    id,
    part,
    layout: "workshop",
    eyebrow: `Module 04  /  Day 01  •  ${route.find((r) => r[0] === part)![2]}`,
    title,
    question,
    panelHtml,
    conclusion,
    notes,
  });
}

const svgWrap = (w: number, h: number, label: string, body: string) =>
  `<svg viewBox="0 0 ${w} ${h}" style="width:100%;max-width:${w}px;height:auto" role="img" aria-label="${label}">${body}</svg>`;

// -------- SVG Graphics --------
const c4LeaflensSvg = svgWrap(
  980,
  250,
  "Colab GPU training producing best_model.pt loaded locally by LeafLens Streamlit app",
  `<defs><marker id="m4a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1L10 5L0 9Z" fill="var(--cyan)"/></marker></defs>
  <rect x="8" y="8" width="964" height="106" rx="10" fill="none" stroke="var(--rule)" stroke-dasharray="6 5" stroke-width="2"/>
  <text x="22" y="29" style="font:700 13px var(--mono);fill:var(--cyan2)">GOOGLE COLAB T4 GPU (TRAINING + CPU FALLBACK)</text>
  <rect x="24" y="42" width="240" height="58" rx="8" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2"/>
  <text x="144" y="67" text-anchor="middle" style="font:700 16px var(--sans);fill:var(--ink)">Beans Dataset (CC BY 4.0)</text>
  <text x="144" y="87" text-anchor="middle" style="font:400 13px var(--sans);fill:var(--muted)">1,295 leaves · 3 classes · zero PII</text>
  <line x1="264" y1="71" x2="334" y2="71" stroke="var(--cyan)" stroke-width="3" marker-end="url(#m4a)"/>
  <rect x="340" y="42" width="290" height="58" rx="8" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2"/>
  <text x="485" y="67" text-anchor="middle" style="font:700 16px var(--sans);fill:var(--ink)">Transfer Learning (train.py)</text>
  <text x="485" y="87" text-anchor="middle" style="font:400 13px var(--sans);fill:var(--muted)">Frozen MobileNetV3 / ResNet18</text>
  <line x1="630" y1="71" x2="700" y2="71" stroke="var(--cyan)" stroke-width="3" marker-end="url(#m4a)"/>
  <rect x="706" y="42" width="248" height="58" rx="8" fill="var(--panel)" stroke="var(--coral)" stroke-width="2.5"/>
  <text x="830" y="67" text-anchor="middle" style="font:700 16px var(--sans);fill:var(--ink)">best_model.pt (state_dict)</text>
  <text x="830" y="87" text-anchor="middle" style="font:400 13px var(--sans);fill:var(--muted)">Gitignored weights · metrics.json</text>
  <rect x="8" y="132" width="964" height="106" rx="10" fill="none" stroke="var(--rule)" stroke-dasharray="6 5" stroke-width="2"/>
  <text x="22" y="153" style="font:700 13px var(--mono);fill:var(--coral)">LOCAL LAPTOP SERVING (EVAL MODE + NO_GRAD)</text>
  <rect x="24" y="166" width="240" height="58" rx="8" fill="var(--panel)" stroke="var(--coral)" stroke-width="2"/>
  <text x="144" y="191" text-anchor="middle" style="font:700 16px var(--sans);fill:var(--ink)">Farmer / User Photo</text>
  <text x="144" y="211" text-anchor="middle" style="font:400 13px var(--sans);fill:var(--muted)">PNG/JPG upload or sample leaf</text>
  <line x1="264" y1="195" x2="334" y2="195" stroke="var(--cyan)" stroke-width="3" marker-end="url(#m4a)"/>
  <rect x="340" y="166" width="290" height="58" rx="8" fill="var(--panel)" stroke="var(--coral)" stroke-width="2"/>
  <text x="485" y="191" text-anchor="middle" style="font:700 16px var(--sans);fill:var(--ink)">predict.py + app.py</text>
  <text x="485" y="211" text-anchor="middle" style="font:400 13px var(--sans);fill:var(--muted)">Validate image -> exact eval transform</text>
  <line x1="630" y1="195" x2="700" y2="195" stroke="var(--cyan)" stroke-width="3" marker-end="url(#m4a)"/>
  <rect x="706" y="166" width="248" height="58" rx="8" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2"/>
  <text x="830" y="191" text-anchor="middle" style="font:700 16px var(--sans);fill:var(--ink)">Top-3 Probs + Latency</text>
  <text x="830" y="211" text-anchor="middle" style="font:400 13px var(--sans);fill:var(--muted)">+ Model Card limitations</text>`,
);

const chaiPlotSvg = (mode: "linear" | "tent") => {
  const x = (t: number) => 90 + ((t - 20) / 100) * 620;
  const y = (s: number) => 228 - (s / 11) * 186;
  const pts: [number, number][] = [[30, 2], [50, 6], [70, 10], [90, 6], [110, 2]];
  const line =
    mode === "linear"
      ? `<line x1="${x(25)}" y1="${y(5.2)}" x2="${x(115)}" y2="${y(5.2)}" stroke="var(--coral)" stroke-width="4"/>
         <text x="${x(92)}" y="${y(5.2) - 10}" style="font:700 14px var(--mono);fill:var(--coral)">Best flat line = 5.2 (MSE 8.96)</text>`
      : `<polyline points="${x(25)},${y(1)} ${x(30)},${y(2)} ${x(70)},${y(10)} ${x(110)},${y(2)} ${x(115)},${y(1)}" fill="none" stroke="var(--cyan)" stroke-width="4"/>
         <text x="${x(70)}" y="18" text-anchor="middle" style="font:700 14px var(--mono);fill:var(--cyan2)">2-Neuron ReLU Tent (MSE = 0.00)</text>`;
  return svgWrap(
    780,
    265,
    mode === "linear" ? "Straight line failing chai temperature points" : "2-neuron ReLU tent fitting all chai temperature points",
    `${[0, 2, 4, 6, 8, 10].map((v) => `<line x1="90" x2="710" y1="${y(v)}" y2="${y(v)}" stroke="var(--rule)" stroke-opacity="0.45"/><text x="72" y="${y(v) + 5}" text-anchor="end" style="font:500 14px var(--mono);fill:var(--muted)">${v}</text>`).join("")}
     ${pts.map(([t]) => `<text x="${x(t)}" y="250" text-anchor="middle" style="font:500 14px var(--mono);fill:var(--muted)">${t}°C</text>`).join("")}
     ${line}
     ${pts.map(([t, s]) => `<circle cx="${x(t)}" cy="${y(s)}" r="8" fill="var(--heading)" stroke="var(--paper)" stroke-width="2"/><text x="${x(t)}" y="${y(s) - 13}" text-anchor="middle" style="font:700 14px var(--mono);fill:var(--ink)">${s}</text>`).join("")}
     <text x="24" y="135" transform="rotate(-90 24 135)" text-anchor="middle" style="font:600 14px var(--sans);fill:var(--muted)">Taste score (0 to 10)</text>`,
  );
};

const reluSvg = svgWrap(
  780,
  240,
  "ReLU activation curve turning negative inputs to zero",
  `<line x1="90" y1="190" x2="700" y2="190" stroke="var(--rule)" stroke-width="2"/>
   <line x1="395" y1="24" x2="395" y2="210" stroke="var(--rule)" stroke-width="2"/>
   <polyline points="120,190 395,190 660,36" fill="none" stroke="var(--cyan)" stroke-width="5"/>
   <circle cx="395" cy="190" r="8" fill="var(--coral)"/>
   <text x="235" y="170" text-anchor="middle" style="font:700 16px var(--mono);fill:var(--coral)">z &lt;= 0 -> output is 0</text>
   <text x="560" y="90" style="font:700 16px var(--mono);fill:var(--cyan2)">z &gt; 0 -> output is z</text>
   <text x="395" y="228" text-anchor="middle" style="font:600 14px var(--sans);fill:var(--muted)">Input z (weighted sum + bias)</text>
   <text x="645" y="32" style="font:700 15px var(--mono);fill:var(--ink)">ReLU(z) = max(0, z)</text>`,
);

const mlpSvg = svgWrap(
  820,
  250,
  "Multi-Layer Perceptron diagram with input, hidden ReLU layer, and output",
  `<text x="110" y="26" text-anchor="middle" style="font:700 14px var(--mono);fill:var(--muted)">INPUT (x)</text>
   <text x="410" y="26" text-anchor="middle" style="font:700 14px var(--mono);fill:var(--cyan2)">HIDDEN LAYER (+ ReLU)</text>
   <text x="700" y="26" text-anchor="middle" style="font:700 14px var(--mono);fill:var(--coral)">OUTPUT (ŷ)</text>
   ${[75, 130, 185].map((iy) => [60, 110, 160, 210].map((hy) => `<line x1="138" y1="${iy}" x2="382" y2="${hy}" stroke="var(--rule)" stroke-width="1.5"/>`).join("")).join("")}
   ${[60, 110, 160, 210].map((hy) => `<line x1="438" y1="${hy}" x2="672" y2="135" stroke="var(--rule)" stroke-width="2"/>`).join("")}
   ${[[75, "km"], [130, "items"], [185, "rain"]].map(([cy, lbl]) => `<circle cx="110" cy="${cy}" r="26" fill="var(--panel)" stroke="var(--ink)" stroke-width="2"/><text x="110" y="${Number(cy) + 5}" text-anchor="middle" style="font:700 13px var(--mono);fill:var(--ink)">${lbl}</text>`).join("")}
   ${[60, 110, 160, 210].map((cy, i) => `<circle cx="410" cy="${cy}" r="22" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2.5"/><text x="410" y="${cy + 5}" text-anchor="middle" style="font:700 13px var(--mono);fill:var(--ink)">h${i + 1}</text>`).join("")}
   <circle cx="700" cy="135" r="28" fill="var(--panel)" stroke="var(--coral)" stroke-width="3"/>
   <text x="700" y="140" text-anchor="middle" style="font:700 14px var(--mono);fill:var(--coral)">logit</text>`,
);

const tensorDimsSvg = svgWrap(
  920,
  210,
  "Tensor dimensions from 0D scalar loss to 4D image batch",
  `<rect x="14" y="42" width="140" height="110" rx="8" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2"/>
   <text x="84" y="75" text-anchor="middle" style="font:700 16px var(--mono);fill:var(--cyan2)">0D Scalar</text>
   <text x="84" y="108" text-anchor="middle" style="font:700 22px var(--mono);fill:var(--ink)">0.42</text>
   <text x="84" y="138" text-anchor="middle" style="font:500 12px var(--sans);fill:var(--muted)">one loss value</text>
   <rect x="174" y="42" width="160" height="110" rx="8" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2"/>
   <text x="254" y="75" text-anchor="middle" style="font:700 16px var(--mono);fill:var(--cyan2)">1D Vector</text>
   <text x="254" y="108" text-anchor="middle" style="font:700 17px var(--mono);fill:var(--ink)">[30, 70, 110]</text>
   <text x="254" y="138" text-anchor="middle" style="font:500 12px var(--sans);fill:var(--muted)">shape (3,)</text>
   <rect x="354" y="42" width="170" height="110" rx="8" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2"/>
   <text x="439" y="75" text-anchor="middle" style="font:700 16px var(--mono);fill:var(--cyan2)">2D Table</text>
   <text x="439" y="108" text-anchor="middle" style="font:700 17px var(--mono);fill:var(--ink)">[rows, cols]</text>
   <text x="439" y="138" text-anchor="middle" style="font:500 12px var(--sans);fill:var(--muted)">e.g. (240, 5)</text>
   <rect x="544" y="42" width="170" height="110" rx="8" fill="var(--panel)" stroke="var(--coral)" stroke-width="2"/>
   <text x="629" y="75" text-anchor="middle" style="font:700 16px var(--mono);fill:var(--coral)">3D Image</text>
   <text x="629" y="108" text-anchor="middle" style="font:700 17px var(--mono);fill:var(--ink)">[C, H, W]</text>
   <text x="629" y="138" text-anchor="middle" style="font:500 12px var(--sans);fill:var(--muted)">(3, 224, 224)</text>
   <rect x="734" y="42" width="172" height="110" rx="8" fill="var(--panel)" stroke="var(--coral)" stroke-width="2.5"/>
   <text x="820" y="75" text-anchor="middle" style="font:700 16px var(--mono);fill:var(--coral)">4D Batch</text>
   <text x="820" y="108" text-anchor="middle" style="font:700 17px var(--mono);fill:var(--ink)">[B, C, H, W]</text>
   <text x="820" y="138" text-anchor="middle" style="font:500 12px var(--sans);fill:var(--muted)">(32, 3, 224, 224)</text>
   <text x="460" y="188" text-anchor="middle" style="font:600 14px var(--mono);fill:var(--muted)">Features/regression -> float32   ·   Class IDs -> int64   ·   Device -> cpu / cuda / mps</text>`,
);

const backpropSvg = svgWrap(
  920,
  245,
  "2-station delivery relay showing forward pass and backward gradients",
  `<defs><marker id="fa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1L10 5L0 9Z" fill="var(--cyan)"/></marker>
   <marker id="ba" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1L10 5L0 9Z" fill="var(--coral)"/></marker></defs>
   <text x="460" y="28" text-anchor="middle" style="font:700 14px var(--mono);fill:var(--cyan2)">FORWARD PASS (COMPUTE PREDICTION AND LOSS ->)</text>
   <rect x="26" y="52" width="120" height="72" rx="10" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2"/>
   <text x="86" y="80" text-anchor="middle" style="font:500 13px var(--sans);fill:var(--muted)">Input x</text>
   <text x="86" y="106" text-anchor="middle" style="font:700 22px var(--mono);fill:var(--ink)">2</text>
   <line x1="146" y1="88" x2="250" y2="88" stroke="var(--cyan)" stroke-width="3" marker-end="url(#fa)"/>
   <text x="198" y="76" text-anchor="middle" style="font:700 15px var(--mono);fill:var(--cyan2)">w1 = 3</text>
   <rect x="256" y="52" width="130" height="72" rx="10" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2"/>
   <text x="321" y="80" text-anchor="middle" style="font:500 13px var(--sans);fill:var(--muted)">Hidden h</text>
   <text x="321" y="106" text-anchor="middle" style="font:700 22px var(--mono);fill:var(--ink)">6</text>
   <line x1="386" y1="88" x2="490" y2="88" stroke="var(--cyan)" stroke-width="3" marker-end="url(#fa)"/>
   <text x="438" y="76" text-anchor="middle" style="font:700 15px var(--mono);fill:var(--cyan2)">w2 = 2</text>
   <rect x="496" y="52" width="140" height="72" rx="10" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2"/>
   <text x="566" y="80" text-anchor="middle" style="font:500 13px var(--sans);fill:var(--muted)">Pred ŷ</text>
   <text x="566" y="106" text-anchor="middle" style="font:700 22px var(--mono);fill:var(--ink)">12</text>
   <line x1="636" y1="88" x2="720" y2="88" stroke="var(--coral)" stroke-width="3" marker-end="url(#ba)"/>
   <rect x="726" y="52" width="166" height="72" rx="10" fill="var(--panel)" stroke="var(--coral)" stroke-width="3"/>
   <text x="809" y="79" text-anchor="middle" style="font:500 13px var(--sans);fill:var(--muted)">Loss (y = 10)</text>
   <text x="809" y="107" text-anchor="middle" style="font:700 20px var(--mono);fill:var(--coral)">(12-10)² = 4</text>
   <path d="M809 128 L809 170 L198 170 L198 128" fill="none" stroke="var(--coral)" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#ba)"/>
   <text x="809" y="196" text-anchor="middle" style="font:700 15px var(--mono);fill:var(--coral)">dL/dŷ = 4</text>
   <text x="438" y="196" text-anchor="middle" style="font:700 15px var(--mono);fill:var(--coral)">w2.grad = 4 × 6 = 24.0</text>
   <text x="198" y="196" text-anchor="middle" style="font:700 15px var(--mono);fill:var(--coral)">w1.grad = 4 × 2 × 2 = 16.0</text>
   <text x="460" y="228" text-anchor="middle" style="font:600 14px var(--sans);fill:var(--muted)">BACKWARD PASS (CHAIN RULE PASSES BLAME FROM LOSS TO EVERY WEIGHT &lt;-)</text>`,
);

const lrSvg = svgWrap(
  920,
  210,
  "Three learning rates compared on a loss valley: too small, just right, and too big",
  `<g transform="translate(20,20)">
     <rect width="275" height="170" rx="8" fill="var(--panel)" stroke="var(--rule)"/>
     <path d="M25 50 Q138 195 250 50" fill="none" stroke="var(--muted)" stroke-width="3"/>
     <circle cx="52" cy="84" r="7" fill="var(--warm)"/><circle cx="64" cy="96" r="6" fill="var(--warm)"/><circle cx="76" cy="106" r="5" fill="var(--warm)"/>
     <text x="138" y="30" text-anchor="middle" style="font:700 15px var(--mono);fill:var(--warm)">Too small (lr = 0.001)</text>
     <text x="138" y="156" text-anchor="middle" style="font:500 13px var(--sans);fill:var(--muted)">Barely moves downhill</text>
   </g>
   <g transform="translate(322,20)">
     <rect width="275" height="170" rx="8" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2"/>
     <path d="M25 50 Q138 195 250 50" fill="none" stroke="var(--muted)" stroke-width="3"/>
     <polyline points="52,84 88,112 118,121 138,123" fill="none" stroke="var(--cyan)" stroke-width="3"/>
     <circle cx="52" cy="84" r="6" fill="var(--cyan)"/><circle cx="88" cy="112" r="6" fill="var(--cyan)"/><circle cx="138" cy="123" r="8" fill="var(--cyan)"/>
     <text x="138" y="30" text-anchor="middle" style="font:700 15px var(--mono);fill:var(--cyan2)">Just right (lr = 0.01)</text>
     <text x="138" y="156" text-anchor="middle" style="font:500 13px var(--sans);fill:var(--muted)">Reaches bottom smoothly</text>
   </g>
   <g transform="translate(624,20)">
     <rect width="275" height="170" rx="8" fill="var(--panel)" stroke="var(--coral)" stroke-width="2"/>
     <path d="M25 50 Q138 195 250 50" fill="none" stroke="var(--muted)" stroke-width="3"/>
     <polyline points="55,86 220,82 32,46 250,40" fill="none" stroke="var(--coral)" stroke-width="3"/>
     <circle cx="55" cy="86" r="6" fill="var(--coral)"/><circle cx="220" cy="82" r="6" fill="var(--coral)"/><circle cx="250" cy="40" r="7" fill="var(--coral)"/>
     <text x="138" y="30" text-anchor="middle" style="font:700 15px var(--mono);fill:var(--coral)">Too big (lr = 0.12)</text>
     <text x="138" y="156" text-anchor="middle" style="font:500 13px var(--sans);fill:var(--muted)">Overshoots &amp; explodes</text>
   </g>`,
);

const heartbeatSvg = svgWrap(
  920,
  170,
  "5-line PyTorch training loop repeated for every mini-batch",
  `<defs><marker id="hb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L10 5L0 9Z" fill="var(--cyan)"/></marker></defs>
   ${[
     [16, "1. Forward", "model(X_batch)"],
     [196, "2. Loss", "loss_fn(pred, y)"],
     [376, "3. Zero Grad", "opt.zero_grad()"],
     [556, "4. Backward", "loss.backward()"],
     [736, "5. Step", "opt.step()"],
   ].map(([x, title, code], idx) => `
     <rect x="${x}" y="38" width="162" height="78" rx="10" fill="var(--panel)" stroke="${idx === 2 ? "var(--coral)" : "var(--cyan)"}" stroke-width="2.5"/>
     <text x="${Number(x) + 81}" y="68" text-anchor="middle" style="font:700 16px var(--sans);fill:var(--ink)">${title}</text>
     <text x="${Number(x) + 81}" y="96" text-anchor="middle" style="font:600 12.5px var(--mono);fill:var(--muted)">${code}</text>
     ${idx < 4 ? `<line x1="${Number(x) + 162}" y1="77" x2="${Number(x) + 178}" y2="77" stroke="var(--cyan)" stroke-width="3" marker-end="url(#hb)"/>` : ""}
   `).join("")}
   <path d="M817 118 L817 148 L97 148 L97 118" fill="none" stroke="var(--rule)" stroke-dasharray="6 5" stroke-width="2"/>
   <text x="460" y="164" text-anchor="middle" style="font:600 13px var(--mono);fill:var(--muted)">Repeat for every mini-batch (1 full pass through data = 1 epoch)</text>`,
);

const curvesQuadSvg = svgWrap(
  920,
  270,
  "Four learning curve diagnosis patterns: underfit, healthy, overfit, unstable",
  `<g transform="translate(10,10)">
     <rect width="215" height="245" rx="8" fill="var(--panel)" stroke="var(--rule)"/>
     <text x="107" y="28" text-anchor="middle" style="font:700 15px var(--sans);fill:var(--warm)">1. Underfitting</text>
     <polyline points="25,65 190,58" fill="none" stroke="var(--cyan)" stroke-width="3.5"/>
     <polyline points="25,75 190,70" fill="none" stroke="var(--coral)" stroke-width="3.5"/>
     <text x="107" y="198" text-anchor="middle" style="font:500 13px var(--sans);fill:var(--muted)">Both stay high &amp; flat.</text>
     <text x="107" y="220" text-anchor="middle" style="font:700 12px var(--mono);fill:var(--ink)">Fix: more capacity / lr</text>
   </g>
   <g transform="translate(238,10)">
     <rect width="215" height="245" rx="8" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2"/>
     <text x="107" y="28" text-anchor="middle" style="font:700 15px var(--sans);fill:var(--cyan2)">2. Healthy Fit</text>
     <polyline points="25,60 75,115 135,145 190,152" fill="none" stroke="var(--cyan)" stroke-width="3.5"/>
     <polyline points="25,68 75,122 135,152 190,159" fill="none" stroke="var(--coral)" stroke-width="3.5"/>
     <text x="107" y="198" text-anchor="middle" style="font:500 13px var(--sans);fill:var(--muted)">Both fall together.</text>
     <text x="107" y="220" text-anchor="middle" style="font:700 12px var(--mono);fill:var(--ink)">Action: save state_dict</text>
   </g>
   <g transform="translate(466,10)">
     <rect width="215" height="245" rx="8" fill="var(--panel)" stroke="var(--coral)" stroke-width="2"/>
     <text x="107" y="28" text-anchor="middle" style="font:700 15px var(--sans);fill:var(--coral)">3. Overfitting</text>
     <polyline points="25,60 80,125 140,158 190,166" fill="none" stroke="var(--cyan)" stroke-width="3.5"/>
     <polyline points="25,68 80,118 140,86 190,56" fill="none" stroke="var(--coral)" stroke-width="3.5"/>
     <line x1="80" y1="42" x2="80" y2="174" stroke="var(--cyan2)" stroke-dasharray="4 3" stroke-width="2"/>
     <text x="107" y="198" text-anchor="middle" style="font:500 13px var(--sans);fill:var(--muted)">Train low, val climbs!</text>
     <text x="107" y="220" text-anchor="middle" style="font:700 12px var(--mono);fill:var(--ink)">Fix: Dropout / WD / stop</text>
   </g>
   <g transform="translate(694,10)">
     <rect width="215" height="245" rx="8" fill="var(--panel)" stroke="var(--rule)"/>
     <text x="107" y="28" text-anchor="middle" style="font:700 15px var(--sans);fill:var(--coral)">4. Unstable LR</text>
     <polyline points="25,130 55,60 90,145 125,48 160,152 190,52" fill="none" stroke="var(--coral)" stroke-width="3.5"/>
     <text x="107" y="198" text-anchor="middle" style="font:500 13px var(--sans);fill:var(--muted)">Wild spikes or NaN.</text>
     <text x="107" y="220" text-anchor="middle" style="font:700 12px var(--mono);fill:var(--ink)">Fix: cut lr 5x to 10x</text>
   </g>`,
);

const dropoutSvg = svgWrap(
  860,
  230,
  "Dropout randomly turns off neurons in training mode and uses all neurons in eval mode",
  `<g transform="translate(15,15)">
     <rect width="400" height="200" rx="10" fill="var(--panel)" stroke="var(--coral)" stroke-width="2"/>
     <text x="200" y="28" text-anchor="middle" style="font:700 15px var(--mono);fill:var(--coral)">model.train() · Practice (Dropout ON)</text>
     ${[[110, 75, true], [110, 140, false], [200, 70, false], [200, 115, true], [200, 160, true], [295, 115, true]].map(([cx, cy, alive]) =>
       alive
         ? `<circle cx="${cx}" cy="${cy}" r="18" fill="var(--paper)" stroke="var(--cyan)" stroke-width="2.5"/>`
         : `<circle cx="${cx}" cy="${cy}" r="18" fill="var(--paper)" stroke="var(--coral)" stroke-dasharray="4 3" stroke-width="2"/><text x="${cx}" y="${Number(cy)+6}" text-anchor="middle" style="font:700 16px var(--mono);fill:var(--coral)">×</text>`
     ).join("")}
     <text x="200" y="190" text-anchor="middle" style="font:500 13px var(--sans);fill:var(--muted)">~30% benched so no neuron carries alone</text>
   </g>
   <g transform="translate(445,15)">
     <rect width="400" height="200" rx="10" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2"/>
     <text x="200" y="28" text-anchor="middle" style="font:700 15px var(--mono);fill:var(--cyan2)">model.eval() · Match Day (Dropout OFF)</text>
     ${[[110, 75], [110, 140], [200, 70], [200, 115], [200, 160], [295, 115]].map(([cx, cy]) =>
       `<circle cx="${cx}" cy="${cy}" r="18" fill="var(--paper)" stroke="var(--cyan)" stroke-width="2.5"/>`
     ).join("")}
     <text x="200" y="190" text-anchor="middle" style="font:500 13px var(--sans);fill:var(--muted)">Full team plays; deterministic outputs</text>
   </g>`,
);

// ============================================================================
// SLIDES
// ============================================================================

slides.push({
  id: "cover",
  part: "intro",
  layout: "cover",
  eyebrow: "Module 04  /  Day 1 of 2  •  Saturday  ·  9:00 AM to 5:00 PM",
  title: "Deep learning from first principles",
  subtitle: "Stack simple weighted sums with ReLU bends, compute blame with PyTorch autograd, stop overfitting, and train reliable neural networks.",
  kicker: "**Weekend project:** **LeafLens**, a crop-leaf health classifier trained with transfer learning on Colab GPU and served locally in Streamlit.",
  motto: "Bend -> Backprop -> Regularize -> Checkpoint",
  notes: "Welcome to Module 4! Bridge straight from Week 3's 2-parameter pizza line to neural networks.",
});

slides.push({
  id: "day1-chapters",
  part: "intro",
  layout: "table",
  eyebrow: "Saturday Timetable & Chapters",
  title: "Module 4, Day 1 schedule (9:00 AM to 5:00 PM)",
  definition: "140 minutes of protected hands-on PyTorch coding across four focused folders inside `week4/day1/`.",
  columns: ["Time", "Section & Folder", "Core Simple Example"],
  rows: [
    ["9:00 AM – 9:55 AM", "**Ch 1** (`01_tensors_and_neurons/`)", "Chai Temperature sweet spot + ReLU + tensor shapes"],
    ["9:55 AM – 11:00 AM", "**Ch 2** (`02_backprop_and_pytorch_loop/`)", "2-Station Delivery Relay + `DeliveryMLP` + Lab 1"],
    ["11:45 AM – 1:00 PM", "**Ch 3** (`03_optimizers_and_regularization/`)", "SGD vs AdamW, Dropout, Weight Decay, BatchNorm"],
    ["2:00 PM – 4:30 PM", "**Ch 4** (`04_checkpoints_and_experiment_lab/`)", "`StepLR`, Early Stopping, **TrainLab Inspector**, Notebook"],
  ],
  takeaway: "Breaks: 11:00 AM – 11:15 AM, **1:00 PM to 2:00 PM (lunch & prayer)**, 3:00 PM – 3:15 PM.",
  notes: "Highlight the 4-folder rhythm matching Week 2 and Week 3. Press O anytime to return here.",
});

visual(
  "leaflens-preview",
  "Weekend destination: LeafLens (Colab GPU -> Local App)",
  "Train heavy vision models on a free Google Colab T4 GPU, then download `best_model.pt` to run Streamlit locally.",
  c4LeaflensSvg,
  "Every Day 2 chapter also ships a fast local **CPU fallback** so zero students get blocked.",
  "Give students the big picture early without rushing into Colab setup yet.",
);

// -------- CHAPTER 1 --------
section(1, "Neurons, ReLU & PyTorch tensors", "Turn Week 3's straight line into a curve-learning building block.", "Open playground/dl/#neuron alongside Chapter 1.");

visual(
  "chai-linear-fail",
  "Chai temperature: why one straight line fails",
  "Five fictional chai cups rated out of 10: lukewarm (30°C -> 2), warm (50°C -> 6), perfect (70°C -> 10), hot (90°C -> 6), boiling (110°C -> 2).",
  chaiPlotSvg("linear"),
  "A straight line can only go up, down, or stay flat. It cannot climb to 70°C and come back down.",
  "Ask students to guess what a single straight line predicts at 70°C before revealing MSE 8.96.",
);

visual(
  "relu-curve",
  "One tiny bend: ReLU(z) = max(0, z)",
  "An **activation function** bends a straight line. Think of ReLU as a dimmer switch that stops at zero.",
  reluSvg,
  "Examples: `ReLU(-5) = 0`, `ReLU(0) = 0`, `ReLU(3) = 3`, `ReLU(12) = 12`.",
  "Have the room call out the output for -8, 0, and 7.",
);

visual(
  "chai-tent",
  "Two ReLU neurons build a perfect tent",
  "`score = 10 - 0.2 * ReLU(70 - temp) - 0.2 * ReLU(temp - 70)`. Check 50°C: `10 - 0.2(20) - 0 = 6.0`.",
  chaiPlotSvg("tent"),
  "Neuron 1 fires only when chai is **too cold**. Neuron 2 fires only when chai is **too hot**.",
  "Demo 2 in 02_chai_temperature_neurons.py prints all 5 cups with MSE = 0.00.",
);

slides.push({
  id: "no-relu-proof",
  part,
  layout: "compare",
  eyebrow: "Why Activation Matters",
  title: "What happens if you remove ReLU between layers?",
  definition: "Without a non-linear bend like ReLU, stacking layers does not add any new curve power.",
  leftTitle: "Without ReLU (collapses!)",
  left: [
    "Layer 1: `h = 3x + 1`",
    "Layer 2: `y = 2h + 4 = 2(3x + 1) + 4`",
    "Simplifies to **`y = 6x + 6`** (still one straight line!)",
  ],
  rightTitle: "With ReLU (learns curves!)",
  right: [
    "Layer 1: `h = ReLU(3x + 1)`",
    "Negative values flatten to `0`",
    "Combined layers form tents, hills, edges, and shapes",
  ],
  takeaway: "ReLU is the tiny hinge that separates deep learning from plain linear regression.",
  notes: "Plug in x = 4 aloud: 2*(13) + 4 = 30, same as 6*(4) + 6 = 30.",
});

visual(
  "mlp-diagram",
  "Anatomy of a Multi-Layer Perceptron (MLP)",
  "Stack neurons side by side into **layers**. A **forward pass** pushes input `x` left to right until you get a prediction `ŷ`.",
  mlpSvg,
  "A 1-input -> 8-hidden -> 1-output MLP has `(1×8 + 8) + (8×1 + 1) = 25` learned parameters.",
  "Connect directly to Week 3's 2 parameters (w, b).",
);

visual(
  "tensor-dims",
  "PyTorch tensors: NumPy arrays with superpowers",
  "A **tensor** stores numbers in 0D to 4D grids and adds **(1) autograd** slope tracking and **(2) GPU support**.",
  tensorDimsSvg,
  "Always set `torch.manual_seed(42)` so every student starts with the exact same initial weights.",
  "Run demo_1 and demo_2 in 01_tensors_basics.py right after this slide.",
);

slides.push({
  id: "dl-four-values",
  part,
  layout: "table",
  eyebrow: "Vocabulary Precision",
  title: "Four kinds of values in deep learning",
  definition: "Keeping these four categories separate prevents training, tuning, and inference bugs.",
  columns: ["Category", "Examples", "Learned by `.backward()`?"],
  rows: [
    ["**Learned parameters**", "Weights `W`, biases `b`, BatchNorm `gamma`/`beta`", "**Yes** (frozen at inference)"],
    ["**Fitted data statistics**", "Scaler mean/std, BatchNorm `running_mean`/`var`", "No (computed from train rows)"],
    ["**Model hyperparameters**", "`hidden_size`, `lr`, `dropout_p`, `weight_decay`, `batch_size`", "No (chosen before training)"],
    ["**Experiment settings**", "Split ratios, `manual_seed(42)`, `max_epochs`, `device`", "No (controls fairness/compute)"],
  ],
  takeaway: "Always fit scalers and compute stats on **training rows only** before creating DataLoaders.",
  notes: "Direct callback to Week 3's parameter vs hyperparameter vs experiment setting distinction.",
});

// -------- CHAPTER 2 --------
section(2, "Backpropagation & the PyTorch loop", "Compute exact weight blame by hand, match `loss.backward()`, and train `DeliveryMLP`.", "Open playground/dl/#backprop during this chapter.");

visual(
  "backprop-relay",
  "2-Station Delivery Relay: backpropagation by hand",
  "Forward: `x=2 -> [w1=3] -> h=6 -> [w2=2] -> ŷ=12` (actual `y=10`). Loss = `(12 - 10)² = 4`.",
  backpropSvg,
  "PyTorch `loss.backward()` runs the exact same chain rule and prints `w2.grad = 24.0`, `w1.grad = 16.0`.",
  "Run 01_backprop_by_hand.py demo_1 live right after walking the arrows.",
);

visual(
  "learning-rate-valley",
  "Learning rate: three step sizes downhill",
  "Update rule: **`w_new = w_old - lr * grad`**. Walk opposite the slope to reduce loss.",
  lrSvg,
  "Choosing `lr` is the single highest-impact hyperparameter when training neural networks.",
  "Ask students to predict what happens at lr = 0.12 before clicking Take 1 Step in the playground.",
);

visual(
  "five-line-heartbeat",
  "The 5-line PyTorch training heartbeat",
  "Every PyTorch model, from a 25-parameter chai MLP to a 70B LLM, repeats these five lines.",
  heartbeatSvg,
  "**Classic bug:** PyTorch **adds** gradients into `.grad`. Skip `zero_grad()` and old slopes pile up!",
  "Run demo_3_forgetting_zero_grad() to show -16 -> -32 -> -48 live.",
);

slides.push({
  id: "loss-mapping",
  part,
  layout: "table",
  eyebrow: "Matching Task to Loss",
  title: "Pick the output layer, loss, and target dtype together",
  definition: "A **logit** is the raw unbounded score emitted by the final `nn.Linear` layer before sigmoid or softmax.",
  columns: ["Task", "Output Layer", "Loss Function", "Target `dtype`"],
  rows: [
    ["Regression (minutes)", "`nn.Linear(h, 1)`", "`nn.MSELoss()`", "`float32`"],
    ["Binary (`0` or `1`)", "`nn.Linear(h, 1)` (1 logit)", "`nn.BCEWithLogitsLoss()`", "`float32`"],
    ["Multi-class (`0..C-1`)", "`nn.Linear(h, C)` (`C` logits)", "`nn.CrossEntropyLoss()`", "`int64`"],
  ],
  takeaway: "Use `BCEWithLogitsLoss` and `CrossEntropyLoss` with **raw logits** (never apply sigmoid/softmax twice).",
  notes: "Reiterate that wrong target dtype (float vs long) is one of the top 3 PyTorch errors.",
});

slides.push({
  id: "dataset-dataloader",
  part,
  layout: "explain",
  eyebrow: "Data Feeding",
  title: "Mini-batches and epochs: the textbook analogy",
  definition: "Instead of pushing all rows at once or one row at a time, `DataLoader` feeds small groups called **mini-batches**.",
  points: [
    { label: "Batch size (e.g., 16 or 32)", text: "Reading 16 pages of a 160-page textbook per sitting gives 10 weight updates per pass.", example: "Train loader uses `shuffle=True`; val/test use `shuffle=False`." },
    { label: "One epoch", text: "Finishing the entire 160-page textbook once (all batches seen).", example: "40 epochs means the model studies the training rows 40 times." },
  ],
  takeaway: "Always compare your neural network against `DummyClassifier` so you know it actually learned.",
  notes: "Transition straight into 02_tabular_mlp.py and Lab 1.",
});

slides.push({
  id: "lab-1-slide",
  part,
  layout: "demo",
  eyebrow: "11:15 AM   •   Class 1 Lab (30 min)",
  title: "Lab 1: Train & inspect DeliveryMLP",
  subtitle: "Open `week4/day1/02_backprop_and_pytorch_loop/02_tabular_mlp.py` and `lab1_tensors_and_mlp.md`.",
  steps: [
    { label: "Predict", text: "Count learned parameters in `DeliveryMLP(5, 16)` by hand first." },
    { label: "Experiment", text: "Compare `lr=0.001`, `0.01`, and `0.2`, then test `hidden_size=4, 16, 64`." },
    { label: "Break it", text: "Comment out `optimizer.zero_grad()` once, observe the curve, then restore it." },
  ],
  rule: "Done when you have saved `artifacts/day1_loss_curve.png` and explained why we beat `DummyClassifier`.",
  notes: "Walk around checking shapes, dtypes, and that students understand why StandardScaler fits on train rows only.",
});

// -------- CHAPTER 3 --------
section(3, "Optimizers & regularization", "Diagnose overfitting from learning curves and stop models from memorizing noise.", "Open playground/dl/#curves.");

visual(
  "curves-quadrant",
  "How to diagnose any learning curve in 5 seconds",
  "Always plot **training loss** and **validation loss** together on identical rows.",
  curvesQuadSvg,
  "A near-zero training loss means nothing if validation loss is climbing.",
  "Point to quadrant 3's vertical dashed line as a preview of Early Stopping.",
);

slides.push({
  id: "optimizers-table",
  part,
  layout: "table",
  eyebrow: "Choosing an Optimizer",
  title: "SGD, Momentum, and AdamW",
  definition: "An **optimizer** decides how to turn each gradient into the next weight update.",
  columns: ["Optimizer", "Plain Analogy", "When to Use"],
  rows: [
    ["**SGD**", "One careful step straight downhill", "Tiny simple demos or tuned vision schedules"],
    ["**SGD + Momentum**", "Heavy bowling ball rolling past small bumps", "Smooths noisy gradients in deep CNNs"],
    ["**Adam / AdamW**", "Per-weight adaptive step sizes + clean weight decay", "**Strong default** for MLPs & Transformers"],
  ],
  takeaway: "Run `01_optimizers_compare.py` to compare all four fairly with the exact same seed and split.",
  notes: "Emphasize that AdamW decouples weight decay cleanly from adaptive step scaling.",
});

visual(
  "dropout-visual",
  "Dropout: randomly bench players in practice",
  "`nn.Dropout(p=0.3)` randomly zeroes 30% of neuron outputs during `.train()`, forcing the whole team to contribute.",
  dropoutSvg,
  "Forgetting **`model.eval()`** before prediction causes random, changing answers for the exact same input!",
  "Run demo_2_dropout_and_weight_decay() to show 3 different outputs in .train() vs identical outputs in .eval().",
);

slides.push({
  id: "regularization-toolkit",
  part,
  layout: "explain",
  eyebrow: "Generalization Toolkit",
  title: "Weight decay, BatchNorm, imbalance & jitter",
  definition: "Each technique solves one specific training problem without adding complexity blindly.",
  points: [
    { label: "Weight Decay (rubber-band leash)", text: "Gently pulls large weights back toward zero so no single clue dominates.", example: "`AdamW(model.parameters(), lr=0.005, weight_decay=0.02)`" },
    { label: "BatchNorm1d (re-center scores)", text: "Normalizes layer outputs using learned `gamma`/`beta` and training `running_mean`/`running_var`." },
    { label: "Class imbalance (`pos_weight`)", text: "Raises the penalty for missing rare late orders so Recall improves.", example: "Training-only Gaussian jitter previews Day 2 image augmentation." },
  ],
  takeaway: "Change **one knob at a time** so you know which fix actually improved validation.",
  notes: "Tie BatchNorm back to the 4-category table (learned params vs running training statistics).",
});

// -------- CHAPTER 4 --------
section(4, "Scheduling, checkpoints & TrainLab", "Save the best epoch safely, run controlled experiments, and inspect curves in Streamlit.", "Demo TrainLab Inspector right after running 02_experiment_tracker.py.");

slides.push({
  id: "scheduling-early-stop",
  part,
  layout: "compare",
  eyebrow: "Knowing When to Slow Down & Stop",
  title: "LR scheduling & early stopping",
  definition: "Pair smaller late-epoch steps with automatic stopping once validation stops improving.",
  leftTitle: "LR Scheduling (`StepLR`)",
  left: [
    "Analogy: parking a car",
    "Start fast (`lr=0.01`), halve every 15 epochs",
  ],
  rightTitle: "Early Stopping (`patience=8`)",
  right: [
    "Track `best_val_loss`, copy best `state_dict`",
    "Stop after 8 epochs without gain",
  ],
  takeaway: "Save **weights only (`state_dict`)** and reload with **`weights_only=True`** inside gitignored `artifacts/`.",
  notes: "Explain why full Python pickle loading is a security risk compared to weights_only=True.",
});

slides.push({
  id: "experiment-table",
  part,
  layout: "table",
  eyebrow: "Scientific Discipline",
  title: "Controlled 1-variable experiment table",
  definition: "`02_experiment_tracker.py` saves all four runs to `artifacts/experiments.json` for **TrainLab Inspector**.",
  columns: ["Run", "Changed Setting", "Best Checkpoint", "Question Answered"],
  rows: [
    ["`run_1_sgd_baseline`", "SGD (`lr=0.02`)", "Saved per run", "What is our simple floor?"],
    ["`run_2_adamw`", "Switch to `AdamW`", "Saved per run", "Does adaptive stepping converge faster?"],
    ["`run_3_dropout_wd`", "Add Dropout 0.25 + WD", "Saved per run", "Does regularization shrink the val gap?"],
    ["`run_4_scheduler`", "Add `StepLR`", "Best winner saved", "Does decaying `lr` refine the minimum?"],
  ],
  takeaway: "Optional for larger projects: log the same scalars to **TensorBoard** (`SummaryWriter`).",
  notes: "Run 02_experiment_tracker.py live and open streamlit run week4/day1/04_checkpoints_and_experiment_lab/web/app.py.",
});

slides.push({
  id: "trainlab-exit",
  part,
  layout: "demo",
  eyebrow: "3:15 PM – 5:00 PM   •   App, Notebook & Exit Check",
  title: "TrainLab Inspector & Day 1 Companion Lab",
  subtitle: "Finish your Saturday by inspecting saved curves in Streamlit and completing `week4/Module_4_Day1_PyTorch_Lab.ipynb`.",
  steps: [
    { label: "Inspect", text: "Open **TrainLab Inspector** (`web/app.py`) and compare all 4 runs." },
    { label: "Practice", text: "Finish 3 tasks in `Module_4_Day1_PyTorch_Lab.ipynb`." },
    { label: "Check", text: "Verify zero `.pt` files in `git status` and explain best epoch." },
  ],
  rule: "Sunday: why 224×224 photos need CNNs & Transformers.",
  notes: "Wrap up cleanly at 5:00 PM. Remind students to have Google Colab ready for Sunday morning.",
});

slides.push(...bootcampOutlineSlides);

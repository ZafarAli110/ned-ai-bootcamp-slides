import type { Deck, Slide } from "../src/types.ts";
import { bootcampOutlineSlides } from "./bootcamp-outline.ts";

const route = [
  ["kickoff", "9:00 AM", "Sunday overview & image hook"],
  ["cnns", "9:05 AM", "Ch 5 · CNNs & transfer learning"],
  ["transformers", "10:45 AM", "Ch 6 · Attention & Transformers"],
  ["serving", "12:10 PM", "Ch 7 · FastAPI & Streamlit serving"],
  ["leaflens", "2:00 PM", "Ch 8 · LeafLens TA sprint"],
] as const;

export const deck: Deck = {
  title: "Module 4 · Day 2: CNNs, Transformers & LeafLens",
  brand: "NED AI Bootcamp",
  footer: "Module 4 · Day 2 (Sunday)  /  O for chapters  ·  N for notes",
  parts: route.map(([id, time, title]) => ({ id, title: `${time} · ${title}` })),
  overview: "day2-chapters",
  outline: "bootcamp-outline",
};

export const slides: Slide[] = [];
let part = "kickoff";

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
    eyebrow: `Module 04  /  Day 02  •  ${route.find((r) => r[0] === part)![2]}`,
    title,
    question,
    panelHtml,
    conclusion,
    notes,
  });
}

const svgWrap = (w: number, h: number, label: string, body: string) =>
  `<svg viewBox="0 0 ${w} ${h}" style="width:100%;max-width:${w}px;height:auto" role="img" aria-label="${label}">${body}</svg>`;

// -------- Day 2 SVG Graphics --------
const mlpVsConvSvg = svgWrap(
  900,
  230,
  "Comparison of flattened 224x224 RGB MLP layer 1 (19.2 million weights) versus Conv2d layer 1 (896 weights)",
  `<g transform="translate(20,20)">
     <rect width="415" height="190" rx="10" fill="var(--panel)" stroke="var(--coral)" stroke-width="2.5"/>
     <text x="208" y="34" text-anchor="middle" style="font:700 17px var(--sans);fill:var(--coral)">Flattened MLP Layer 1</text>
     <text x="208" y="66" text-anchor="middle" style="font:600 15px var(--mono);fill:var(--ink)">3 × 224 × 224 = 150,528 inputs</text>
     <rect x="48" y="88" width="320" height="36" rx="6" fill="var(--coral)"/>
     <text x="208" y="112" text-anchor="middle" style="font:700 16px var(--mono);fill:var(--paper)">19,267,712 weights!</text>
     <text x="208" y="156" text-anchor="middle" style="font:500 13.5px var(--sans);fill:var(--muted)">Shift cat 10 pixels left -> breaks!</text>
   </g>
   <g transform="translate(465,20)">
     <rect width="415" height="190" rx="10" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2.5"/>
     <text x="208" y="34" text-anchor="middle" style="font:700 17px var(--sans);fill:var(--cyan2)">Conv2d Layer 1 (32 filters, 3×3)</text>
     <text x="208" y="66" text-anchor="middle" style="font:600 15px var(--mono);fill:var(--ink)">Shares tiny 3×3 filters everywhere</text>
     <rect x="158" y="88" width="100" height="36" rx="6" fill="var(--cyan)"/>
     <text x="208" y="112" text-anchor="middle" style="font:700 16px var(--mono);fill:var(--paper)">896</text>
     <text x="208" y="156" text-anchor="middle" style="font:500 13.5px var(--sans);fill:var(--muted)">21,500× fewer weights · shift tolerant!</text>
   </g>`,
);

const convFlashlightSvg = (() => {
  const img = [
    [10, 10, 10, 0, 0],
    [10, 10, 10, 0, 0],
    [10, 10, 10, 0, 0],
    [10, 10, 10, 0, 0],
    [10, 10, 10, 0, 0],
  ];
  const flt = [[1, 0, -1], [1, 0, -1], [1, 0, -1]];
  const out = [[0, 30, 30], [0, 30, 30], [0, 30, 30]];
  const cell = (x: number, y: number, val: number, highlight: boolean, accent = false) =>
    `<rect x="${x}" y="${y}" width="38" height="38" rx="4" fill="${accent ? "var(--coral)" : highlight ? "var(--paper)" : "var(--panel)"}" stroke="${highlight ? "var(--coral)" : "var(--rule)"}" stroke-width="${highlight ? 2.5 : 1}"/>
     <text x="${x + 19}" y="${y + 24}" text-anchor="middle" style="font:700 13px var(--mono);fill:${accent ? "var(--paper)" : "var(--ink)"}">${val}</text>`;
  return svgWrap(
    880,
    245,
    "5x5 wall and door image convolved with 3x3 vertical edge filter producing strong 30 on the vertical edge",
    `<text x="115" y="24" text-anchor="middle" style="font:700 14px var(--mono);fill:var(--muted)">5×5 Image (wall=10, door=0)</text>
     ${img.map((row, r) => row.map((v, c) => cell(20 + c * 40, 36 + r * 40, v, r < 3 && c >= 1 && c < 4)).join("")).join("")}
     <text x="275" y="138" text-anchor="middle" style="font:700 28px var(--mono);fill:var(--cyan2)">×</text>
     <text x="395" y="24" text-anchor="middle" style="font:700 14px var(--mono);fill:var(--muted)">3×3 Vertical Filter</text>
     ${flt.map((row, r) => row.map((v, c) => cell(336 + c * 40, 76 + r * 40, v, false)).join("")).join("")}
     <text x="515" y="138" text-anchor="middle" style="font:700 28px var(--mono);fill:var(--cyan2)">=</text>
     <text x="645" y="24" text-anchor="middle" style="font:700 14px var(--mono);fill:var(--coral)">3×3 Feature Map</text>
     ${out.map((row, r) => row.map((v, c) => cell(586 + c * 40, 76 + r * 40, v, false, r === 0 && c === 1)).join("")).join("")}
     <text x="740" y="110" style="font:700 14px var(--mono);fill:var(--coral)">10(1)+10(0)+0(-1)</text>
     <text x="740" y="132" style="font:700 14px var(--mono);fill:var(--coral)">× 3 rows = 30!</text>
     <text x="740" y="162" style="font:500 13px var(--sans);fill:var(--muted)">Smooth wall = 0</text>`,
  );
})();

const cnnHierarchySvg = svgWrap(
  920,
  180,
  "CNN feature hierarchy from simple edges to textures, leaf parts, and final class label",
  `<defs><marker id="ch" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L10 5L0 9Z" fill="var(--cyan)"/></marker></defs>
   ${[
     [20, "Input Photo", "[3, 224, 224]", "var(--rule)"],
     [204, "Layer 1: Edges", "lines & corners", "var(--cyan)"],
     [388, "Layer 2: Textures", "spots & veins", "var(--cyan)"],
     [572, "Layer 3: Parts", "lesion shapes", "var(--cyan2)"],
     [756, "Classifier Head", "healthy / rust", "var(--coral)"],
   ].map(([x, title, sub, stroke], i) => `
     <rect x="${x}" y="44" width="150" height="88" rx="10" fill="var(--panel)" stroke="${stroke}" stroke-width="2.5"/>
     <text x="${Number(x) + 75}" y="82" text-anchor="middle" style="font:700 15px var(--sans);fill:var(--ink)">${title}</text>
     <text x="${Number(x) + 75}" y="108" text-anchor="middle" style="font:600 12.5px var(--mono);fill:var(--muted)">${sub}</text>
     ${i < 4 ? `<line x1="${Number(x) + 150}" y1="88" x2="${Number(x) + 184}" y2="88" stroke="var(--cyan)" stroke-width="3" marker-end="url(#ch)"/>` : ""}
   `).join("")}`,
);

const transferSvg = svgWrap(
  900,
  210,
  "Transfer learning comparing frozen pretrained backbone versus fine-tuning last block",
  `<g transform="translate(15,15)">
     <rect width="420" height="180" rx="10" fill="var(--panel)" stroke="var(--cyan)" stroke-width="2"/>
     <text x="210" y="28" text-anchor="middle" style="font:700 15px var(--mono);fill:var(--cyan2)">Strategy A: Frozen Backbone</text>
     <rect x="28" y="64" width="215" height="68" rx="8" fill="var(--paper)" stroke="var(--rule)" stroke-width="2"/>
     <text x="135" y="94" text-anchor="middle" style="font:700 14px var(--sans);fill:var(--muted)">Pretrained Backbone</text>
     <text x="135" y="116" text-anchor="middle" style="font:600 12px var(--mono);fill:var(--muted)">LOCKED (requires_grad=False)</text>
     <rect x="268" y="64" width="126" height="68" rx="8" fill="var(--paper)" stroke="var(--coral)" stroke-width="2.5"/>
     <text x="331" y="94" text-anchor="middle" style="font:700 14px var(--sans);fill:var(--coral)">New 3-Class</text>
     <text x="331" y="116" text-anchor="middle" style="font:600 12px var(--mono);fill:var(--coral)">Head (lr=1e-3)</text>
     <text x="210" y="160" text-anchor="middle" style="font:500 13px var(--sans);fill:var(--muted)">Fastest &amp; safe on tiny datasets</text>
   </g>
   <g transform="translate(465,15)">
     <rect width="420" height="180" rx="10" fill="var(--panel)" stroke="var(--coral)" stroke-width="2"/>
     <text x="210" y="28" text-anchor="middle" style="font:700 15px var(--mono);fill:var(--coral)">Strategy B: Fine-Tune Last Block</text>
     <rect x="28" y="64" width="130" height="68" rx="8" fill="var(--paper)" stroke="var(--rule)" stroke-width="2"/>
     <text x="93" y="94" text-anchor="middle" style="font:700 13px var(--sans);fill:var(--muted)">Early Layers</text>
     <text x="93" y="116" text-anchor="middle" style="font:600 11.5px var(--mono);fill:var(--muted)">LOCKED</text>
     <rect x="172" y="64" width="96" height="68" rx="8" fill="var(--paper)" stroke="var(--warm)" stroke-width="2.5"/>
     <text x="220" y="94" text-anchor="middle" style="font:700 13px var(--sans);fill:var(--warm)">Last Block</text>
     <text x="220" y="116" text-anchor="middle" style="font:600 11px var(--mono);fill:var(--warm)">lr=1e-4</text>
     <rect x="282" y="64" width="112" height="68" rx="8" fill="var(--paper)" stroke="var(--coral)" stroke-width="2.5"/>
     <text x="338" y="94" text-anchor="middle" style="font:700 13px var(--sans);fill:var(--coral)">3-Class Head</text>
     <text x="338" y="116" text-anchor="middle" style="font:600 11px var(--mono);fill:var(--coral)">TRAIN</text>
     <text x="210" y="160" text-anchor="middle" style="font:500 13px var(--sans);fill:var(--muted)">Adapts textures; small lr avoids forgetting</text>
   </g>`,
);

const attentionSvg = (mode: "heavy" | "tired") => {
  const words = ["The", "rider", "dropped", "the", "box", "because", "it", "was", mode];
  const xOf = (i: number) => 56 + i * 94;
  const itX = xOf(6);
  const weights: [number, number, string][] =
    mode === "heavy"
      ? [[1, 6, "var(--cyan)"], [2, 8, "var(--cyan)"], [4, 86, "var(--coral)"]]
      : [[1, 86, "var(--coral)"], [2, 8, "var(--cyan)"], [4, 6, "var(--cyan)"]];
  return svgWrap(
    865,
    210,
    `Pronoun spotlight attention arcs for sentence ending in ${mode}`,
    `${weights.map(([idx, pct, col]) => {
      const cx = xOf(idx);
      const midX = (cx + itX) / 2;
      const topY = 126 - (itX - cx) * 0.24;
      const peakY = 132 + (topY - 132) * 0.5;
      const sw = 2 + (pct / 100) * 9;
      return `<path d="M${cx} 132 Q${midX} ${topY} ${itX} 132" fill="none" stroke="${col}" stroke-width="${sw.toFixed(1)}"/>
              <rect x="${midX - 24}" y="${peakY - 24}" width="48" height="20" rx="4" fill="var(--paper)"/>
              <text x="${midX}" y="${peakY - 9}" text-anchor="middle" style="font:700 14px var(--mono);fill:${col}">${pct}%</text>`;
    }).join("")}
     ${words.map((w, i) => {
       const isIt = i === 6;
       const isEnd = i === 8;
       return `<rect x="${xOf(i) - 41}" y="138" width="82" height="42" rx="7" fill="var(--panel)" stroke="${isIt ? "var(--coral)" : isEnd ? "var(--cyan)" : "var(--rule)"}" stroke-width="${isIt || isEnd ? 2.5 : 1.5}"/>
               <text x="${xOf(i)}" y="164" text-anchor="middle" style="font:${isIt || isEnd ? 700 : 500} 15px var(--sans);fill:var(--ink)">${w}</text>`;
     }).join("")}`,
  );
};

const nextTokenSvg = svgWrap(
  820,
  210,
  "Top 5 predicted next token probabilities after The rider dropped the box because",
  `${[
    ['" it"', 36, "var(--cyan)"],
    ['" the"', 21, "var(--cyan2)"],
    ['" he"', 14, "var(--muted)"],
    ['" of"', 9, "var(--muted)"],
    ['" someone"', 5, "var(--muted)"],
  ].map(([tok, pct, col], i) => {
    const y = 26 + i * 36;
    return `<text x="115" y="${y + 18}" text-anchor="end" style="font:700 15px var(--mono);fill:var(--ink)">${tok}</text>
            <rect x="130" y="${y + 2}" width="${Number(pct) * 14}" height="24" rx="5" fill="${col}"/>
            <text x="${140 + Number(pct) * 14}" y="${y + 19}" style="font:700 14px var(--mono);fill:var(--ink)">${pct}%</text>`;
  }).join("")}
   <text x="410" y="205" text-anchor="middle" style="font:600 13px var(--sans);fill:var(--muted)">Illustrative distilgpt2 probabilities · Prompt engineering &amp; RAG arrive in Modules 5 and 6</text>`,
);

const servingArchSvg = svgWrap(
  920,
  175,
  "Golden deep learning serving pipeline: startup load once, Pydantic validate, eval and no_grad, JSON response",
  `<defs><marker id="sv" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L10 5L0 9Z" fill="var(--cyan)"/></marker></defs>
   ${[
     [20, "1. Startup Load", "load state_dict once", "var(--cyan)"],
     [245, "2. Validate Input", "Pydantic / image check", "var(--coral)"],
     [470, "3. Exact Transform", "eval_tf / tokenizer", "var(--cyan)"],
     [695, "4. Predict & Return", "eval() + no_grad() + ms", "var(--cyan2)"],
   ].map(([x, title, sub, stroke], i) => `
     <rect x="${x}" y="42" width="195" height="84" rx="10" fill="var(--panel)" stroke="${stroke}" stroke-width="2.5"/>
     <text x="${Number(x) + 97}" y="78" text-anchor="middle" style="font:700 16px var(--sans);fill:var(--ink)">${title}</text>
     <text x="${Number(x) + 97}" y="106" text-anchor="middle" style="font:600 12.5px var(--mono);fill:var(--muted)">${sub}</text>
     ${i < 3 ? `<line x1="${Number(x) + 195}" y1="84" x2="${Number(x) + 225}" y2="84" stroke="var(--cyan)" stroke-width="3" marker-end="url(#sv)"/>` : ""}
   `).join("")}`,
);

// ============================================================================
// SLIDES
// ============================================================================

slides.push({
  id: "cover",
  part: "kickoff",
  layout: "cover",
  eyebrow: "Module 04  /  Day 2 of 2  •  Sunday  ·  9:00 AM to 5:00 PM",
  title: "CNNs, Transformers & LeafLens",
  subtitle: "See how convolutions read photos, how attention tracks meaning across text, how to serve PyTorch safely, and ship LeafLens.",
  kicker: "**Compute strategy:** Google Colab T4 GPU notebooks (primary) + fast offline local CPU fallbacks in every folder.",
  motto: "Scan -> Attend -> Fine-Tune -> Serve",
  notes: "Welcome back for Sunday! Highlight 225 minutes of protected hands-on work today.",
});

slides.push({
  id: "day2-chapters",
  part: "kickoff",
  layout: "table",
  eyebrow: "Sunday Timetable & Chapters",
  title: "Module 4, Day 2 schedule (9:00 AM to 5:00 PM)",
  definition: "Colab GPU handles heavy training; local laptops handle serving, testing, and Streamlit UI.",
  columns: ["Time", "Section & Folder", "Primary / Fallback"],
  rows: [
    ["9:00 AM – 10:30 AM", "**Ch 5** (`05_cnns_and_transfer_learning/`)", "Colab `ResNet18` on Beans / CPU synthetic leaf CNN"],
    ["10:45 AM – 12:10 PM", "**Ch 6** (`06_attention_and_transformers/`)", "Colab `DistilBERT` + `distilgpt2` / CPU hand math"],
    ["12:10 PM – 1:00 PM", "**Ch 7** (`07_inference_fastapi_and_streamlit/`)", "Local FastAPI `/predict` + Streamlit inference UI"],
    ["2:00 PM – 4:45 PM", "**Ch 8** (`08_leaflens_starter/`)", "150-min **LeafLens** TA project sprint & demos"],
  ],
  takeaway: "Breaks: 10:30 AM – 10:45 AM, **1:00 PM to 2:00 PM (lunch & prayer)**, 3:00 PM – 3:15 PM.",
  notes: "Press O anytime to return to this Sunday timetable.",
});

visual(
  "mlp-explosion",
  "Why flattening a photo breaks yesterday's MLP",
  "A single `224 × 224` RGB image has `150,528` pixel numbers, shaped **`[B, C, H, W]`**.",
  mlpVsConvSvg,
  "Convolutions reuse small `3×3` filters across the entire image instead of wiring every pixel to every neuron.",
  "Run 01_convolution_by_hand.py demo_3 live to verify 19,267,712 vs 896.",
);

// -------- CHAPTER 5: CNNs --------
section(1, "CNNs & transfer learning", "Turn pixel grids into edge maps and reuse pretrained vision backbones.", "Open playground/dl/#cnn alongside this chapter.");

visual(
  "conv-flashlight",
  "The 3×3 flashlight scanner (convolution by hand)",
  "Slide a `3×3` vertical-edge filter over a bright wall (`10`) next to a dark door (`0`). Multiply and sum all 9 cells.",
  convFlashlightSvg,
  "Output is **`0`** on the smooth wall and **`30`** right along the vertical edge. Exact match with `nn.Conv2d`!",
  "Click cells in playground/dl/#cnn to trace each 9-term sum live.",
);

slides.push({
  id: "stride-pad-pool",
  part,
  layout: "table",
  eyebrow: "Shaping Feature Maps",
  title: "Stride, padding, and 2×2 max pooling",
  definition: "Three simple controls govern how big each CNN layer's output map is.",
  columns: ["Term", "Plain Meaning", "Example on `5×5` / `4×4` Input"],
  rows: [
    ["**Stride**", "How many pixels the flashlight jumps per step", "`stride=1` -> `3×3`; `stride=2` -> `2×2`"],
    ["**Padding**", "Add a zero border around the image edges", "`padding=1` keeps `5×5` output size"],
    ["**Max Pooling**", "Keep only the strongest number inside each `2×2` patch", "`4×4` shrinks to `2×2` (faster + shift tolerant)"],
  ],
  takeaway: "Verify all three output shapes in `01_convolution_by_hand.py` (`demo_2`).",
  notes: "Draw a 2x2 grid quickly if anyone asks what MaxPool picks from [1, 3; 2, 9] -> 9.",
});

visual(
  "cnn-hierarchy",
  "CNN feature hierarchy: edges to objects",
  "Stacking convolutions lets deeper layers combine tiny edges into recognizable leaf patterns.",
  cnnHierarchySvg,
  "You rarely need to invent these low-level edge detectors from scratch.",
  "Bridge directly into transfer learning on the next slide.",
);

visual(
  "transfer-learning",
  "Transfer learning: reuse pretrained eyes",
  "Hiring an experienced photographer who already knows edges and shapes, and only teaching them 3 leaf labels.",
  transferSvg,
  "**#1 Beginner Vision Bug:** Always reuse `weights.transforms()` normalization, and keep flips/rotations **training-only**!",
  "Also note dataset licensing & privacy: Beans is CC BY 4.0 plant leaves only (zero human faces or PII).",
);

slides.push({
  id: "gpu-vram-privacy",
  part,
  layout: "compare",
  eyebrow: "Practical Vision Engineering",
  title: "GPU memory limits & dataset licensing/privacy",
  definition: "Two checks every AI engineer runs before training a vision model.",
  leftTitle: "GPU Memory & `batch_size`",
  left: [
    "Images multiply memory quickly: `[B, 3, 224, 224]`",
    "On `CUDA out of memory`: halve `batch_size` (`32 -> 16`)",
    "Always wrap validation/test in `torch.no_grad()`",
  ],
  rightTitle: "Licensing & Image Privacy",
  right: [
    "Check license (`CC BY 4.0` allows reuse with attribution)",
    "Never scrape faces, license plates, or medical records without consent",
    "Record source and limitations in `MODEL_CARD.md`",
  ],
  takeaway: "Start the 30-min Colab transfer-learning lab (`02_transfer_learning_colab.ipynb` or CPU fallback).",
  notes: "Give students 30 minutes (10:00 AM - 10:30 AM) before the morning break.",
});

// -------- CHAPTER 6: TRANSFORMERS --------
section(2, "Attention & Transformers", "Demystify `Q/K/V` self-attention, encoders vs decoders, and real model failures.", "Open playground/dl/#attention and #inference.");

slides.push({
  id: "tokens-positions",
  part,
  layout: "explain",
  eyebrow: "Text as Numbers",
  title: "Tokenization, sequence length & positional info",
  definition: "Transformers split text into subword **tokens**, look up **embeddings** (meaning vectors), and add **positions**.",
  points: [
    { label: "Token IDs & `max_length`", text: "Subwords map to integers; padding fills short texts (`attention_mask=0`), while truncation silently cuts long tails.", example: "`'packaging'` -> `['pack', 'aging']`" },
    { label: "Why position vectors matter", text: "`'Dog bites man'` and `'Man bites dog'` share the exact same tokens and average vector.", example: "Adding slot vectors `[0, 1, 2]` preserves word order." },
  ],
  takeaway: "Embeddings connect straight back to Week 2's Vector Playground.",
  notes: "Run demo_2_embeddings_and_positions() in 01_attention_by_hand.py.",
});

visual(
  "pronoun-heavy",
  "Self-attention puzzle: \"...because it was heavy\"",
  "In \"The rider dropped the box because **it** was heavy\", what does **it** point to?",
  attentionSvg("heavy"),
  "**Query (Q):** what `it` searches for. **Key (K):** label on each word. **Value (V):** meaning blended by Softmax %.",
  "Run 01_attention_by_hand.py demo_1 to compute Q·K/sqrt(d_k) -> Softmax -> weighted V.",
);

visual(
  "pronoun-tired",
  "Flip one word: \"...because it was tired\"",
  "Change only the final word and the Softmax spotlight swings completely to **rider**.",
  attentionSvg("tired"),
  "**Multi-head attention** runs several spotlights in parallel (pronouns, grammar, tone, distance).",
  "Toggle heavy vs tired live in playground/dl/#attention.",
);

slides.push({
  id: "encoder-decoder",
  part,
  layout: "compare",
  eyebrow: "Two Famous Transformer Families",
  title: "Encoder (read all) vs Decoder (predict next)",
  definition: "Both use self-attention; they differ in which tokens are allowed to look at each other.",
  leftTitle: "Encoder (DistilBERT, ViT)",
  left: [
    "Reads the **entire input both ways** at once",
    "Great for classification, tagging, and embeddings",
    "Class 4 lab: sentiment classification (`input_ids` -> 2 logits)",
  ],
  rightTitle: "Decoder (GPT-2, Modern LLMs)",
  right: [
    "Masked left-to-right: cannot peek at future tokens",
    "Trained to predict the **next token**",
    "Prompt engineering & RAG arrive in **Modules 5 & 6**",
  ],
  takeaway: "Keep Class 4 focused on **architecture & inference**, saving prompting/RAG for Modules 5 and 6.",
  notes: "This boundary keeps Module 4 clean and aligned with the Daily Plan.",
});

visual(
  "next-token-chart",
  "Bridge to LLMs: next-token prediction",
  "A decoder outputs a probability for every token in its vocabulary after reading the text so far.",
  nextTokenSvg,
  "Scaling this exact mechanism up to billions of parameters trained on trillions of tokens produces modern LLMs.",
  "Show the distilgpt2 cell in 02_pretrained_transformer_colab.ipynb.",
);

slides.push({
  id: "transformer-failures",
  part,
  layout: "table",
  eyebrow: "Honest Evaluation",
  title: "Three real pretrained Transformer failure cases",
  definition: "A high confidence score (e.g., 97%) never guarantees the prediction is right.",
  columns: ["Failure Type", "Example Input", "Why It Breaks"],
  rows: [
    ["**1. Sarcasm**", "\"Oh great, cold biryani after 90 min, best ever!\"", "Surface words like `great` and `best` trick sentiment heads"],
    ["**2. Roman Urdu**", "\"Khana bilkul acha nahi tha, bohot late aya.\"", "English-only tokenizer fragments unfamiliar words"],
    ["**3. Truncation**", "Long positive start + \"...food arrived spoiled.\"", "Text past `max_length` is silently cut off"],
  ],
  takeaway: "Run Lab 6 (`lab6_transformer_failures.md`) and try breaking DistilBERT with 3 custom inputs.",
  notes: "Give students 25 minutes before Class 4B.",
});

// -------- CHAPTER 7: SERVING --------
section(3, "FastAPI & Streamlit serving", "Move saved PyTorch weights into clean, validated user-facing endpoints.", "Connects back to Week 1 FastAPI & Streamlit.");

visual(
  "golden-serving",
  "The golden deep learning serving pipeline",
  "Never reload weights on every click, and never forget `eval()` or `torch.no_grad()`.",
  servingArchSvg,
  "Explore `01_fastapi_inference.py` (`GET /health`, `POST /predict`) and `02_streamlit_inference.py`.",
  "Remind students that Docker and Azure deployment come in Modules 9 and 10.",
);

// -------- CHAPTER 8: LEAFLENS SPRINT --------
section(4, "Class 5 TA sprint: LeafLens", "150 minutes to build, evaluate, document, and demo a reproducible crop-leaf classifier.", "Hand off to TA-led sprint with 4 clear verification gates.");

slides.push({
  id: "leaflens-sprint",
  part,
  layout: "table",
  eyebrow: "2:00 PM – 4:45 PM   •   150-Minute TA Sprint",
  title: "LeafLens checkpoints & grading rubric",
  definition: "Clean 4-file starter (`model.py`, `train.py`, `predict.py`, `app.py`) + Colab T4 GPU or `--quick-cpu`.",
  columns: ["Minutes", "Milestone & TA Gate", "Rubric Weight"],
  rows: [
    ["0 – 45", "Data/license check, baseline, `model.py` (frozen vs fine-tune)", "**Data, split & baseline: 20%**"],
    ["45 – 80", "`train.py` loop, val tracking, save `best_model.pt`", "**Model & training: 20%**"],
    ["80 – 105", "Log 1 change in `EXPERIMENTS.md`, test once, 2 mistakes", "**Eval & error analysis: 20%**"],
    ["105 – 130", "Local `predict.py`, Streamlit `app.py` + 1 pytest test", "**App usability: 15%**"],
    ["130 – 150", "`MODEL_CARD.md`, clean Git (no `.pt`), 2-min live demo", "**Docs 10% + Demo 15%**"],
  ],
  takeaway: "In **Module 5 · Generative AI & LLM Engineering**, you will guide a language model to produce structured answers.",
  notes: "End with 3 to 4 quick student LeafLens demos from 4:45 PM to 5:00 PM.",
});

slides.push(...bootcampOutlineSlides);

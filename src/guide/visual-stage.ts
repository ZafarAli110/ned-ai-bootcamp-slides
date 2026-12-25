// 60fps HiDPI Canvas + lightweight 3D projection stages synced to audio playback.
// Reads live CSS theme variables so every animation renders cleanly in light and dark mode.

export interface StageState {
  beatIndex: number; // 0..3
  beatProgress: number; // 0..1 within current beat
  time: number; // audio seconds
  playing: boolean;
}

interface Palette {
  paper: string;
  panel: string;
  ink: string;
  muted: string;
  cyan: string;
  cyan2: string;
  coral: string;
  warm: string;
  green: string;
  rule: string;
}

const LIGHT_PALETTE: Palette = {
  paper: "#FFFFFF",
  panel: "#EEF3F5",
  ink: "#0F172A",
  muted: "#475569",
  cyan: "#0B6E82",
  cyan2: "#0C5466",
  coral: "#B84414",
  warm: "#9A5A0A",
  green: "#157347",
  rule: "#94A3B8",
};

const DARK_PALETTE: Palette = {
  paper: "#161D1F",
  panel: "#1E2729",
  ink: "#E2E8F0",
  muted: "#A3B2B0",
  cyan: "#63C2CE",
  cyan2: "#9FDCE4",
  coral: "#DE8352",
  warm: "#E2B172",
  green: "#6FC392",
  rule: "#5E7276",
};

function readPalette(): Palette {
  const root = document.documentElement;
  const theme = root.dataset.theme;
  if (theme === "dark") return DARK_PALETTE;
  if (theme === "light") return LIGHT_PALETTE;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')?.content;
  if (meta === "dark") return DARK_PALETTE;
  if (meta === "light") return LIGHT_PALETTE;
  return matchMedia("(prefers-color-scheme: dark)").matches
    ? DARK_PALETTE
    : LIGHT_PALETTE;
}

const clamp = (x: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
const ease = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  size = 13,
  weight = 600,
  align: CanvasTextAlign = "center",
) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "IBM Plex Sans", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

function drawMono(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  size = 12,
  align: CanvasTextAlign = "center",
) {
  ctx.fillStyle = color;
  ctx.font = `600 ${size}px "IBM Plex Mono", ui-monospace, monospace`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

function drawBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  sub: string,
  stroke: string,
  fill: string,
  ink: string,
  muted: string,
  active = false,
) {
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = active ? 2.6 : 1.3;
  ctx.strokeStyle = stroke;
  ctx.stroke();
  if (sub) {
    drawLabel(ctx, label, x + w / 2, y + h / 2 - 8, ink, 13, 700);
    drawMono(ctx, sub, x + w / 2, y + h / 2 + 11, muted, 10.5);
  } else {
    drawLabel(ctx, label, x + w / 2, y + h / 2, ink, 13, 700);
  }
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 2,
) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  const hl = 7;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(
    x2 - hl * Math.cos(ang - 0.45),
    y2 - hl * Math.sin(ang - 0.45),
  );
  ctx.lineTo(
    x2 - hl * Math.cos(ang + 0.45),
    y2 - hl * Math.sin(ang + 0.45),
  );
  ctx.closePath();
  ctx.fill();
}

function drawPulse(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  t: number,
  color: string,
) {
  const p = ((t % 1) + 1) % 1;
  const x = x1 + (x2 - x1) * p;
  const y = y1 + (y2 - y1) * p;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fill();
}

function project3D(
  x: number,
  y: number,
  z: number,
  rotY: number,
  rotX: number,
  cx: number,
  cy: number,
  scale: number,
): [number, number, number] {
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const x1 = x * cosY - z * sinY;
  const z1 = x * sinY + z * cosY;
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const y2 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;
  const fov = 4.6 / (4.6 + z2);
  return [cx + x1 * scale * fov, cy - y2 * scale * fov, z2];
}

// ---------- Scene Renderers (virtual 640 × 360 coordinate space) ----------

function drawNeuralNetworks(
  ctx: CanvasRenderingContext2D,
  st: StageState,
  c: Palette,
) {
  const { beatIndex: b, beatProgress: p, time } = st;
  const anim = (time * 0.9) % 1;

  drawLabel(ctx, "QUICKBITE DELIVERY ESTIMATOR", 320, 26, c.muted, 11, 700);
  drawBox(
    ctx,
    34,
    92,
    118,
    56,
    "Distance",
    "4.0 km",
    b === 0 ? c.cyan : c.rule,
    c.panel,
    c.ink,
    c.cyan2,
    b === 0,
  );
  drawBox(
    ctx,
    34,
    208,
    118,
    56,
    "Prep time",
    "15 min",
    b === 0 ? c.cyan : c.rule,
    c.panel,
    c.ink,
    c.cyan2,
    b === 0,
  );

  // Weighted sum node
  drawArrow(ctx, 154, 120, 232, 168, b >= 1 ? c.cyan : c.rule, 2.2);
  drawArrow(ctx, 154, 236, 232, 188, b >= 1 ? c.coral : c.rule, 2.2);
  drawMono(ctx, "w₁ = 3.0", 184, 126, c.cyan2, 11);
  drawMono(ctx, "w₂ = 1.0", 184, 234, c.coral, 11);
  if (b >= 1) {
    drawPulse(ctx, 154, 120, 232, 168, anim, c.cyan);
    drawPulse(ctx, 154, 236, 232, 188, (anim + 0.5) % 1, c.coral);
  }

  ctx.beginPath();
  ctx.arc(268, 178, 36, 0, Math.PI * 2);
  ctx.fillStyle = c.panel;
  ctx.fill();
  ctx.lineWidth = b === 1 ? 3 : 1.6;
  ctx.strokeStyle = b === 1 ? c.cyan : c.rule;
  ctx.stroke();
  drawLabel(ctx, "Σ + b", 268, 178, c.ink, 15, 700);
  drawMono(ctx, "bias = 5", 268, 230, c.muted, 11);

  // ReLU box with live curve
  drawArrow(ctx, 306, 178, 354, 178, b >= 2 ? c.warm : c.rule, 2.2);
  if (b >= 2) drawPulse(ctx, 306, 178, 354, 178, anim, c.warm);

  roundRect(ctx, 358, 124, 108, 108, 10);
  ctx.fillStyle = c.panel;
  ctx.fill();
  ctx.lineWidth = b === 2 ? 3 : 1.5;
  ctx.strokeStyle = b >= 2 ? c.warm : c.rule;
  ctx.stroke();
  // Mini axes + ReLU kink
  ctx.strokeStyle = c.rule;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(372, 198);
  ctx.lineTo(452, 198);
  ctx.moveTo(412, 146);
  ctx.lineTo(412, 212);
  ctx.stroke();
  ctx.strokeStyle = b >= 2 ? c.warm : c.muted;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(372, 198);
  ctx.lineTo(412, 198);
  const k = b === 2 ? ease(p) : 1;
  ctx.lineTo(412 + 38 * k, 198 - 44 * k);
  ctx.stroke();
  drawLabel(ctx, "ReLU(x)", 412, 216, c.warm, 11.5, 700);

  // Output / stacked curve card
  drawArrow(ctx, 468, 178, 502, 178, b >= 3 ? c.green : c.rule, 2.2);
  roundRect(ctx, 506, 106, 104, 144, 10);
  ctx.fillStyle = c.panel;
  ctx.fill();
  ctx.lineWidth = b === 3 ? 2.8 : 1.4;
  ctx.strokeStyle = b === 3 ? c.green : c.rule;
  ctx.stroke();
  drawLabel(ctx, b === 3 ? "Stacked" : "Output", 558, 128, c.ink, 12, 700);

  // Draw straight line vs curved decision boundary
  ctx.strokeStyle = c.muted;
  ctx.setLineDash([4, 3]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(520, 215);
  ctx.lineTo(596, 152);
  ctx.stroke();
  ctx.setLineDash([]);

  if (b >= 3) {
    ctx.strokeStyle = c.green;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const x = 520 + u * 76;
      const y = 216 - Math.sin(u * Math.PI * 1.15) * 44 * ease(p + 0.15) - u * 22;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    drawMono(ctx, "curved fit", 558, 232, c.green, 10.5);
  } else {
    drawMono(ctx, "32 min", 558, 232, c.cyan2, 12);
  }
}

function drawGradientDescent(
  ctx: CanvasRenderingContext2D,
  st: StageState,
  c: Palette,
) {
  const { beatIndex: b, beatProgress: p, time } = st;
  const rotY = time * 0.35 + 0.55;
  const rotX = 0.58;
  const cx = 310;
  const cy = 200;
  const scale = 88;
  const surf = (x: number, z: number) => 0.35 * (x * x + z * z) - 0.85;

  drawLabel(ctx, "3D LOSS VALLEY · L(weight, bias)", 320, 24, c.muted, 11, 700);

  // Wireframe bowl
  const N = 10;
  ctx.lineWidth = 1;
  for (let i = -N / 2; i <= N / 2; i++) {
    const u = (i / (N / 2)) * 1.65;
    ctx.strokeStyle = c.rule;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    for (let j = -16; j <= 16; j++) {
      const v = (j / 16) * 1.65;
      const [sx, sy] = project3D(u, surf(u, v), v, rotY, rotX, cx, cy, scale);
      if (j === -16) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    ctx.beginPath();
    for (let j = -16; j <= 16; j++) {
      const v = (j / 16) * 1.65;
      const [sx, sy] = project3D(v, surf(v, u), u, rotY, rotX, cx, cy, scale);
      if (j === -16) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Minimum marker
  const [mx, my] = project3D(0, surf(0, 0), 0, rotY, rotX, cx, cy, scale);
  ctx.fillStyle = c.green;
  ctx.beginPath();
  ctx.arc(mx, my, 5, 0, Math.PI * 2);
  ctx.fill();
  drawMono(ctx, "min loss", mx + 34, my + 4, c.green, 10.5);

  // Stepping ball trajectory
  const stepRatio = b === 0 ? 0 : b === 1 ? 0.12 : b === 2 ? ease(p) * 0.7 + 0.15 : 1;
  const pts: Array<[number, number, number]> = [];
  for (let s = 0; s <= 12; s++) {
    const t = s / 12;
    const x = 1.45 * Math.pow(0.68, s) * (b === 3 && s % 2 === 1 ? -0.9 : 1);
    const z = 1.05 * Math.pow(0.7, s);
    if (t <= stepRatio + 0.02) pts.push([x, surf(x, z), z]);
  }
  ctx.strokeStyle = b === 3 ? c.coral : c.cyan;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  pts.forEach(([x, y, z], i) => {
    const [sx, sy] = project3D(x, y, z, rotY, rotX, cx, cy, scale);
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  });
  ctx.stroke();

  const last = pts[pts.length - 1] ?? [1.45, surf(1.45, 1.05), 1.05];
  const [bx, by] = project3D(last[0], last[1], last[2], rotY, rotX, cx, cy, scale);
  ctx.fillStyle = b === 3 ? c.coral : c.warm;
  ctx.beginPath();
  ctx.arc(bx, by, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = c.paper;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Gradient arrow on beat 1+
  if (b >= 1) {
    const [gx, gy] = project3D(
      last[0] * 0.65,
      surf(last[0] * 0.65, last[2] * 0.65),
      last[2] * 0.65,
      rotY,
      rotX,
      cx,
      cy,
      scale,
    );
    drawArrow(ctx, bx, by, gx, gy, c.green, 2.5);
  }

  // Formula / LR badge
  roundRect(ctx, 20, 300, 290, 40, 8);
  ctx.fillStyle = c.panel;
  ctx.fill();
  ctx.strokeStyle = c.rule;
  ctx.lineWidth = 1;
  ctx.stroke();
  drawMono(
    ctx,
    b === 3 ? "LR too big → bounces!" : "w_new = w_old - lr * gradient",
    165,
    320,
    b === 3 ? c.coral : c.cyan2,
    11.5,
  );
}

function drawBackprop(
  ctx: CanvasRenderingContext2D,
  st: StageState,
  c: Palette,
) {
  const { beatIndex: b, time } = st;
  const cols = [90, 225, 360, 495];
  const rows = [
    [130, 230],
    [95, 180, 265],
    [130, 230],
    [180],
  ];
  const anim = (time * 0.85) % 1;
  const forward = b === 0;
  const back = b >= 2;

  drawLabel(
    ctx,
    forward ? "FORWARD PASS →" : back ? "← BACKPROPAGATION (CHAIN RULE)" : "ERROR AT OUTPUT",
    320,
    26,
    back ? c.coral : c.cyan2,
    11.5,
    700,
  );

  // Edges
  for (let l = 0; l < cols.length - 1; l++) {
    for (const y1 of rows[l]!) {
      for (const y2 of rows[l + 1]!) {
        ctx.strokeStyle = back ? c.coral : forward ? c.cyan : c.rule;
        ctx.globalAlpha = back || forward ? 0.55 : 0.35;
        ctx.lineWidth = back ? 2.2 : 1.5;
        ctx.beginPath();
        ctx.moveTo(cols[l]!, y1);
        ctx.lineTo(cols[l + 1]!, y2);
        ctx.stroke();
        if (forward && (y1 + y2) % 2 === 0) {
          ctx.globalAlpha = 1;
          drawPulse(ctx, cols[l]!, y1, cols[l + 1]!, y2, anim, c.cyan);
        }
        if (back && (y1 + y2) % 2 === 0) {
          ctx.globalAlpha = 1;
          drawPulse(ctx, cols[l + 1]!, y2, cols[l]!, y1, anim, c.coral);
        }
      }
    }
  }
  ctx.globalAlpha = 1;

  // Nodes
  for (let l = 0; l < cols.length; l++) {
    for (const y of rows[l]!) {
      ctx.beginPath();
      ctx.arc(cols[l]!, y, 18, 0, Math.PI * 2);
      ctx.fillStyle = c.panel;
      ctx.fill();
      ctx.lineWidth = l === 3 && b >= 1 ? 3 : 1.8;
      ctx.strokeStyle = l === 3 && b >= 1 ? c.coral : back ? c.warm : c.cyan;
      ctx.stroke();
    }
  }

  // Labels
  drawMono(ctx, "ŷ = 40m", 566, 162, c.cyan2, 12);
  if (b >= 1) {
    drawMono(ctx, "y = 25m", 566, 184, c.green, 12);
    drawMono(ctx, "err = 15m", 566, 206, c.coral, 12);
  }
  drawLabel(ctx, "Input", 90, 310, c.muted, 11, 600);
  drawLabel(ctx, "Hidden 1", 225, 310, c.muted, 11, 600);
  drawLabel(ctx, "Hidden 2", 360, 310, c.muted, 11, 600);
  drawLabel(ctx, "Output", 495, 310, c.muted, 11, 600);

  if (b === 3) {
    roundRect(ctx, 130, 322, 380, 28, 7);
    ctx.fillStyle = c.panel;
    ctx.fill();
    drawMono(
      ctx,
      "zero_grad() → loss.backward() → step()",
      320,
      336,
      c.green,
      11.5,
    );
  }
}

function drawTokenizer(
  ctx: CanvasRenderingContext2D,
  st: StageState,
  c: Palette,
) {
  const { beatIndex: b, beatProgress: p } = st;
  const split = b >= 1 ? ease(b === 1 ? p * 1.4 : 1) : 0;

  drawLabel(ctx, "RAW TEXT → SUBWORD TOKENS → INTEGER IDS", 320, 28, c.muted, 11, 700);

  // Raw string box
  drawBox(
    ctx,
    185,
    56,
    270,
    46,
    '"unbelievable"',
    "1 raw string",
    b === 0 ? c.cyan : c.rule,
    c.panel,
    c.ink,
    c.muted,
    b === 0,
  );

  // Split tokens
  const pieces = [
    { txt: "un", id: "403", col: c.cyan, x: 112 },
    { txt: "believ", id: "1842", col: c.coral, x: 262 },
    { txt: "able", id: "489", col: c.warm, x: 430 },
  ];
  const spread = split;
  pieces.forEach((pc, idx) => {
    const cx = 320 + (pc.x + 54 - 320) * spread;
    const cy = 152;
    drawArrow(ctx, 320, 104, cx, cy - 26, b >= 1 ? pc.col : c.rule, 1.8);
    roundRect(ctx, cx - 54, cy - 24, 108, 48, 9);
    ctx.fillStyle = c.panel;
    ctx.fill();
    ctx.lineWidth = b === 1 ? 2.6 : 1.5;
    ctx.strokeStyle = b >= 1 ? pc.col : c.rule;
    ctx.stroke();
    drawMono(ctx, `"${pc.txt}"`, cx, cy, c.ink, 14);

    if (b >= 2) {
      drawArrow(ctx, cx, cy + 26, cx, 224, pc.col, 1.8);
      roundRect(ctx, cx - 44, 228, 88, 42, 8);
      ctx.fillStyle = c.panel;
      ctx.fill();
      ctx.lineWidth = b === 2 ? 2.6 : 1.4;
      ctx.strokeStyle = pc.col;
      ctx.stroke();
      drawMono(ctx, pc.id, cx, 249, pc.col, 15);
    }
    if (b === 3 && idx === 1) {
      drawMono(ctx, "context budget counts TOKENS, not words", 320, 304, c.green, 12);
    }
  });

  if (b === 3) {
    roundRect(ctx, 110, 318, 420, 16, 8);
    ctx.fillStyle = c.panel;
    ctx.fill();
    roundRect(ctx, 110, 318, 420 * (0.25 + 0.55 * ease(p)), 16, 8);
    ctx.fillStyle = c.cyan;
    ctx.fill();
  }
}

function drawEmbeddings(
  ctx: CanvasRenderingContext2D,
  st: StageState,
  c: Palette,
) {
  const { beatIndex: b, time } = st;
  const rotY = Math.sin(time * 0.45) * 0.28 + 0.25;
  const rotX = 0.24;
  const cx = 320;
  const cy = 205;
  const scale = 122;
  const [ox, oy] = project3D(0, 0, 0, rotY, rotX, cx, cy, scale);

  drawLabel(ctx, "3D EMBEDDING SPACE · COSINE SIMILARITY", 320, 26, c.muted, 12, 700);

  // Axes
  const axes: Array<[number, number, number, string]> = [
    [1.35, 0, 0, "x"],
    [0, 1.15, 0, "y"],
    [0, 0, 1.2, "z"],
  ];
  ctx.lineWidth = 1.2;
  for (const [ax, ay, az, lbl] of axes) {
    const [px, py] = project3D(ax, ay, az, rotY, rotX, cx, cy, scale);
    ctx.strokeStyle = c.rule;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(px, py);
    ctx.stroke();
    ctx.globalAlpha = 1;
    drawMono(ctx, lbl, px + 10, py, c.muted, 12);
  }

  const vecs = [
    { v: [-0.95, 0.72, 0.25], lbl: "Neural Net", dx: -16, dy: -16, col: c.cyan },
    { v: [-0.72, 0.92, -0.15], lbl: "Backprop", dx: 26, dy: -18, col: c.cyan2 },
    { v: [-1.05, 0.42, -0.2], lbl: "Gradient", dx: -38, dy: 12, col: c.green },
    { v: [1.1, -0.28, 0.15], lbl: "SQL Joins", dx: 0, dy: -18, col: c.coral },
  ];

  const tips = vecs.map((item) => {
    const [tx, ty] = project3D(item.v[0]!, item.v[1]!, item.v[2]!, rotY, rotX, cx, cy, scale);
    drawArrow(ctx, ox, oy, tx, ty, item.col, 3);
    drawLabel(ctx, item.lbl, tx + item.dx, ty + item.dy, item.col, 13, 700);
    return [tx, ty] as [number, number];
  });

  if (b >= 2) {
    ctx.strokeStyle = c.warm;
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tips[0]![0], tips[0]![1]);
    ctx.lineTo(tips[1]![0], tips[1]![1]);
    ctx.stroke();
    ctx.setLineDash([]);
    roundRect(ctx, 20, 298, 268, 42, 8);
    ctx.fillStyle = c.panel;
    ctx.fill();
    drawMono(ctx, "cos(Neural, Backprop) ≈ 0.96", 154, 319, c.green, 12.5);
    roundRect(ctx, 352, 298, 268, 42, 8);
    ctx.fillStyle = c.panel;
    ctx.fill();
    drawMono(ctx, "cos(Neural, SQL) ≈ 0.08", 486, 319, c.coral, 12.5);
  }
}

function drawAttention(
  ctx: CanvasRenderingContext2D,
  st: StageState,
  c: Palette,
) {
  const { beatIndex: b, beatProgress: p } = st;
  const keys = [
    { k: "rider_id", w: 0.06, v: "R-12" },
    { k: "prep_time", w: 0.58, v: "18 min" },
    { k: "distance", w: 0.31, v: "4.2 km" },
    { k: "tip_note", w: 0.05, v: "ring bell" },
  ];

  drawLabel(ctx, "ATTENTION: QUERY (Q) × KEYS (K) → WEIGHTED VALUES (V)", 320, 26, c.muted, 11, 700);
  drawBox(
    ctx,
    30,
    144,
    136,
    68,
    "Query (Q)",
    "delivery speed?",
    c.cyan,
    c.panel,
    c.ink,
    c.cyan2,
    b === 0,
  );

  keys.forEach((item, i) => {
    const y = 66 + i * 68;
    const activeW = b >= 2 ? item.w : 0.25;
    drawArrow(
      ctx,
      168,
      178,
      238,
      y + 24,
      item.w > 0.25 && b >= 2 ? c.warm : c.rule,
      1.2 + activeW * 5,
    );
    drawBox(
      ctx,
      242,
      y,
      138,
      48,
      item.k,
      b >= 1 ? `score: ${(item.w * 10).toFixed(1)}` : "Key (K)",
      item.w > 0.25 && b >= 1 ? c.warm : c.rule,
      c.panel,
      c.ink,
      c.muted,
      b === 1 && item.w > 0.5,
    );

    if (b >= 2) {
      const bw = 96 * item.w * (b === 2 ? ease(p * 1.3) : 1);
      roundRect(ctx, 396, y + 14, 96, 20, 5);
      ctx.fillStyle = c.panel;
      ctx.fill();
      roundRect(ctx, 396, y + 14, Math.max(6, bw), 20, 5);
      ctx.fillStyle = item.w > 0.25 ? c.warm : c.rule;
      ctx.fill();
      drawMono(ctx, `${Math.round(item.w * 100)}%`, 514, y + 24, c.ink, 11);
    }
  });

  if (b >= 3) {
    drawBox(
      ctx,
      534,
      136,
      86,
      84,
      "Output",
      "blended V",
      c.green,
      c.panel,
      c.ink,
      c.green,
      true,
    );
  }
}

function drawSelfAttention(
  ctx: CanvasRenderingContext2D,
  st: StageState,
  c: Palette,
) {
  const { beatIndex: b, beatProgress: p } = st;
  const tokens = ["The", "rider", "left", "the", "bag", "because", "it", "was", "heavy"];
  const weights = [0.02, 0.14, 0.04, 0.02, 0.62, 0.05, 0.0, 0.03, 0.08];
  const gap = 65;
  const startX = 60;
  const baseY = 236;
  const itX = startX + 6 * gap;

  drawLabel(ctx, "SELF-ATTENTION · TOKENS ATTENDING WITHIN ONE SENTENCE", 320, 26, c.muted, 11, 700);

  // Arcs from "it" (index 6) to every other word
  if (b >= 1) {
    const rev = b === 1 ? ease(p * 1.2) : 1;
    tokens.forEach((_, idx) => {
      if (idx === 6) return;
      const w = weights[idx]!;
      const tx = startX + idx * gap;
      const dist = Math.abs(itX - tx);
      const lift = 34 + dist * 0.34;
      ctx.strokeStyle =
        idx === 4 && b >= 2 ? c.coral : b >= 2 ? c.rule : c.cyan;
      ctx.globalAlpha = b >= 2 ? (idx === 4 ? 0.95 : 0.18 + w * 0.6) : 0.35 * rev;
      ctx.lineWidth = idx === 4 && b >= 2 ? 4.2 : 1 + w * 3;
      ctx.beginPath();
      ctx.moveTo(itX, baseY - 22);
      ctx.quadraticCurveTo((itX + tx) / 2, baseY - 22 - lift, tx, baseY - 22);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
  }

  // Token boxes
  tokens.forEach((tok, idx) => {
    const x = startX + idx * gap;
    const isIt = idx === 6;
    const isBag = idx === 4;
    const hl = isIt || (isBag && b >= 2);
    roundRect(ctx, x - 28, baseY - 20, 56, 40, 8);
    ctx.fillStyle = c.panel;
    ctx.fill();
    ctx.lineWidth = hl ? 2.8 : 1.3;
    ctx.strokeStyle = isIt ? c.cyan : isBag && b >= 2 ? c.coral : c.rule;
    ctx.stroke();
    drawLabel(ctx, tok, x, baseY, hl ? c.ink : c.muted, 11.5, hl ? 700 : 500);
    if (b >= 2 && (isBag || idx === 1 || idx === 8)) {
      drawMono(ctx, `${Math.round(weights[idx]! * 100)}%`, x, baseY + 34, isBag ? c.coral : c.muted, 10.5);
    }
  });

  if (b === 3) {
    const heads = ["Head 1: pronouns", "Head 2: verbs", "Head 3: location"];
    heads.forEach((h, i) => {
      roundRect(ctx, 76 + i * 168, 304, 152, 30, 6);
      ctx.fillStyle = c.panel;
      ctx.fill();
      ctx.strokeStyle = [c.cyan, c.coral, c.green][i]!;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      drawMono(ctx, h, 152 + i * 168, 319, c.ink, 10.5);
    });
  }
}

function drawTransformer(
  ctx: CanvasRenderingContext2D,
  st: StageState,
  c: Palette,
) {
  const { beatIndex: b, time } = st;
  const blocks = [
    { label: "Token IDs", sub: "input sequence", y: 294, col: c.muted, active: 0 },
    { label: "Embed + Position", sub: "meaning + order", y: 244, col: c.cyan, active: 0 },
    { label: "Multi-Head Self-Attention", sub: "context mixing", y: 190, col: c.coral, active: 1 },
    { label: "Add & Norm + Feed-Forward", sub: "residual + MLP", y: 136, col: c.warm, active: 2 },
    { label: "Stack × N Layers → Logits", sub: "next token scores", y: 74, col: c.green, active: 3 },
  ];

  drawLabel(ctx, "TRANSFORMER BLOCK ARCHITECTURE", 320, 26, c.muted, 11, 700);

  blocks.forEach((blk, idx) => {
    const isAct = b === blk.active;
    drawBox(
      ctx,
      150,
      blk.y,
      340,
      40,
      blk.label,
      blk.sub,
      isAct ? blk.col : c.rule,
      c.panel,
      c.ink,
      c.muted,
      isAct,
    );
    if (idx > 0) {
      drawArrow(ctx, 320, blocks[idx - 1]!.y, 320, blk.y + 40, blk.col, 2);
      if (isAct) {
        drawPulse(ctx, 320, blocks[idx - 1]!.y, 320, blk.y + 40, (time * 1.1) % 1, blk.col);
      }
    }
  });

  // Residual skip arc on beat 2+
  if (b >= 2) {
    ctx.strokeStyle = c.cyan2;
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(492, 210);
    ctx.bezierCurveTo(548, 210, 548, 156, 492, 156);
    ctx.stroke();
    ctx.setLineDash([]);
    drawMono(ctx, "+ residual", 566, 183, c.cyan2, 10.5);
  }
}

function drawNextWord(
  ctx: CanvasRenderingContext2D,
  st: StageState,
  c: Palette,
) {
  const { beatIndex: b, beatProgress: p, time } = st;
  const prompt = b === 3 ? '"Karachi traffic is heavy"' : '"Karachi traffic is ..."';
  drawLabel(ctx, "NEXT-TOKEN PREDICTION & TEMPERATURE", 320, 26, c.muted, 11, 700);
  drawBox(ctx, 130, 52, 380, 46, prompt, b === 3 ? "appended → repeat loop" : "context input", c.cyan, c.panel, c.ink, c.cyan2, b === 0 || b === 3);

  // Animate temperature sharpening/flattening on beat 2
  const tempMix = b === 2 ? Math.sin(time * 2.1) * 0.5 + 0.5 : 0;
  const candidates = [
    { w: "heavy", base: 0.62, flat: 0.34, col: c.cyan },
    { w: "slow", base: 0.24, flat: 0.28, col: c.coral },
    { w: "clear", base: 0.09, flat: 0.22, col: c.warm },
    { w: "calm", base: 0.05, flat: 0.16, col: c.muted },
  ];

  candidates.forEach((cand, i) => {
    const y = 128 + i * 48;
    const prob = cand.base + (cand.flat - cand.base) * tempMix;
    const show = b >= 1 ? ease(b === 1 ? p * 1.4 : 1) : 0.15;
    drawMono(ctx, cand.w, 128, y + 14, c.ink, 13, "right");
    roundRect(ctx, 144, y, 360, 28, 7);
    ctx.fillStyle = c.panel;
    ctx.fill();
    roundRect(ctx, 144, y, Math.max(8, 360 * prob * show), 28, 7);
    ctx.fillStyle = cand.col;
    ctx.fill();
    drawMono(ctx, `${Math.round(prob * 100)}%`, 520, y + 14, cand.col, 12, "left");
  });

  if (b === 2) {
    drawMono(
      ctx,
      tempMix > 0.5 ? "High temp → flatter / more creative" : "Low temp → sharper / more focused",
      320,
      334,
      c.warm,
      12,
    );
  } else if (b === 3) {
    drawMono(ctx, "Pick top token → append → predict next token", 320, 334, c.green, 12);
  }
}

function drawRag(ctx: CanvasRenderingContext2D, st: StageState, c: Palette) {
  const { beatIndex: b, time } = st;
  const anim = (time * 0.9) % 1;
  drawLabel(ctx, "HYBRID RAG PIPELINE (NED AI TUTOR)", 320, 26, c.muted, 11, 700);

  drawBox(ctx, 26, 148, 108, 62, "Question", "train_test_split", c.cyan, c.panel, c.ink, c.muted, b === 0);
  drawArrow(ctx, 136, 168, 186, 112, b >= 1 ? c.cyan : c.rule, 2);
  drawArrow(ctx, 136, 190, 186, 246, b >= 1 ? c.coral : c.rule, 2);
  if (b === 1) {
    drawPulse(ctx, 136, 168, 186, 112, anim, c.cyan);
    drawPulse(ctx, 136, 190, 186, 246, anim, c.coral);
  }

  drawBox(ctx, 190, 82, 136, 56, "Keyword", "exact terms", c.cyan, c.panel, c.ink, c.cyan2, b === 1);
  drawBox(ctx, 190, 220, 136, 56, "Vectorize", "384-dim cosine", c.coral, c.panel, c.ink, c.coral, b === 1);

  drawArrow(ctx, 328, 110, 376, 164, b >= 2 ? c.warm : c.rule, 2);
  drawArrow(ctx, 328, 248, 376, 194, b >= 2 ? c.warm : c.rule, 2);

  drawBox(ctx, 380, 142, 112, 74, "RRF +", "BGE Rerank", c.warm, c.panel, c.ink, c.warm, b === 2);
  drawArrow(ctx, 494, 178, 524, 178, b >= 3 ? c.green : c.rule, 2);
  drawBox(ctx, 528, 134, 92, 90, "Answer", "verified quote", c.green, c.panel, c.ink, c.green, b === 3);
}

function drawDataLeakage(
  ctx: CanvasRenderingContext2D,
  st: StageState,
  c: Palette,
) {
  const { beatIndex: b } = st;
  drawLabel(ctx, "CHECKOUT PREDICTION TIMELINE", 320, 26, c.muted, 11, 700);

  // Timeline bar
  ctx.strokeStyle = c.rule;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(46, 176);
  ctx.lineTo(594, 176);
  ctx.stroke();

  // Checkout wall
  ctx.strokeStyle = c.coral;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(310, 74);
  ctx.lineTo(310, 260);
  ctx.stroke();
  drawMono(ctx, "t = 0 · CHECKOUT", 310, 58, c.coral, 11.5);

  drawBox(ctx, 54, 102, 224, 52, "Allowed features", "distance, est_prep_time", c.green, c.panel, c.ink, c.green, b === 0);
  drawBox(ctx, 342, 102, 240, 52, "BLOCKED · Future", "actual_prep_time (+20m)", c.coral, c.panel, c.ink, c.coral, b === 1);

  if (b >= 2) {
    drawBox(ctx, 54, 212, 244, 54, "Step 1: Split first", "train / val / test", c.cyan, c.panel, c.ink, c.cyan2, b === 2);
  }
  if (b >= 3) {
    drawArrow(ctx, 300, 239, 340, 239, c.green, 2.2);
    drawBox(ctx, 344, 212, 238, 54, "Step 2: Pipeline.fit()", "fit on X_train ONLY", c.green, c.panel, c.ink, c.green, true);
  }
}

function drawPrecisionRecall(
  ctx: CanvasRenderingContext2D,
  st: StageState,
  c: Palette,
) {
  const { beatIndex: b, time } = st;
  drawLabel(ctx, "100 QUICKBITE ORDERS (95 ON-TIME · 5 LATE)", 320, 26, c.muted, 11, 700);

  // 20 × 5 dot grid
  const lateSet = new Set([18, 39, 58, 79, 98]);
  const wave = b === 3 ? Math.round((Math.sin(time * 1.4) * 0.5 + 0.5) * 6) : 0;
  for (let i = 0; i < 100; i++) {
    const col = i % 20;
    const row = Math.floor(i / 20);
    const x = 62 + col * 27;
    const y = 84 + row * 28;
    const isLate = lateSet.has(i);
    const flagged = b === 2 ? isLate && i !== 98 : b === 3 ? (isLate || (i >= 92 && i < 92 + wave)) : false;

    ctx.beginPath();
    ctx.arc(x, y, isLate ? 8 : 6, 0, Math.PI * 2);
    ctx.fillStyle = isLate ? c.coral : c.rule;
    ctx.globalAlpha = isLate ? 1 : 0.45;
    ctx.fill();
    ctx.globalAlpha = 1;
    if (flagged) {
      ctx.strokeStyle = isLate ? c.green : c.warm;
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
  }

  // Metric cards
  const acc = b === 1 ? "95%" : b === 2 ? "99%" : "—";
  const prec = b === 1 ? "0%" : b === 2 ? "100%" : `${Math.round((5 / (5 + wave)) * 100)}%`;
  const rec = b === 1 ? "0 / 5" : b === 2 ? "4 / 5" : "5 / 5";

  drawBox(ctx, 56, 250, 162, 66, "Accuracy", acc, b === 1 ? c.coral : c.rule, c.panel, c.ink, b === 1 ? c.coral : c.muted, b === 1);
  drawBox(ctx, 239, 250, 162, 66, "Precision", prec, b >= 2 ? c.cyan : c.rule, c.panel, c.ink, c.cyan2, b === 2);
  drawBox(ctx, 422, 250, 162, 66, "Recall", rec, b >= 2 ? c.green : c.rule, c.panel, c.ink, c.green, b >= 3);
}

const scenes: Record<
  string,
  (ctx: CanvasRenderingContext2D, st: StageState, c: Palette) => void
> = {
  "neural-networks": drawNeuralNetworks,
  "gradient-descent": drawGradientDescent,
  backpropagation: drawBackprop,
  tokenizer: drawTokenizer,
  embeddings: drawEmbeddings,
  attention: drawAttention,
  "self-attention": drawSelfAttention,
  "transformer-architecture": drawTransformer,
  "next-word-prediction": drawNextWord,
  rag: drawRag,
  "data-leakage": drawDataLeakage,
  "precision-recall": drawPrecisionRecall,
};

export function mountVisualStage(
  canvas: HTMLCanvasElement,
  topicId: string,
  getState: () => StageState,
): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const render = scenes[topicId] ?? drawNeuralNetworks;

  let raf = 0;
  let stopped = false;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, Math.round(rect.width * dpr));
    const h = Math.max(180, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const frame = () => {
    if (stopped) return;
    const palette = readPalette();
    const w = canvas.width;
    const h = canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = palette.paper;
    ctx.fillRect(0, 0, w, h);

    // Subtle grid texture
    ctx.strokeStyle = palette.rule;
    ctx.globalAlpha = 0.08;
    ctx.lineWidth = 1;
    const step = w / 20;
    for (let gx = step; gx < w; gx += step) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    ctx.scale(w / 640, h / 360);
    render(ctx, getState(), palette);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    ro.disconnect();
  };
}

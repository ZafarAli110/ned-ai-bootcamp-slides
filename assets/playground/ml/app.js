// All lesson outputs use local data. No fetch or server is required.
const $ = (id) => document.getElementById(id);
const D = examples;
const topics = [];
const folders = [
  "01_ml_foundations",
  "02_linear_regression",
  "03_logistic_regression",
  "04_trees_and_random_forest",
  "05_features_pipelines_and_tuning",
  "06_kmeans_clustering",
  "07_inference_and_responsible_ml",
  "08_deliveryiq_starter",
];
const titles = [
  "ML foundations",
  "Linear regression",
  "Classification",
  "Trees & forests",
  "Prepare & tune",
  "K-Means",
  "Inference & audit",
  "DeliveryIQ",
];
const day = (n) => (n < 5 ? 1 : 2);
function topic(chapter, slug, name, file) {
  topics.push({ chapter, slug, name, file, steps: [] });
}
function lesson(
  name,
  title,
  context,
  explain,
  task,
  label,
  controls,
  draw,
  source,
) {
  const group = topics.at(-1);
  group.steps.push({
    name,
    title,
    context,
    explain,
    task,
    label,
    controls,
    draw,
    source: source || group.file,
  });
}
const range = (name, min, max, value, step = 1) => ({
  name,
  min,
  max,
  value,
  step,
});
const pick = (name, items, value = 0) => ({ name, items, value });
const fmt = (n, d = 2) => Number(n.toFixed(d));
const pct = (n, d = 0) => (100 * n).toFixed(d) + "%";
const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;
const linear = (w, x) => x.reduce((v, k, i) => v + k * w[i], w.at(-1));
const sigmoid = (s) => 1 / (1 + Math.exp(-s));
const scale = (x, m, s) => x.map((n, i) => (n - m[i]) / s[i]);
const table = (heads, rows, selected = -1) =>
  "<table><thead><tr>" +
  heads
    .split("|")
    .map((h) => "<th>" + h + "</th>")
    .join("") +
  "</tr></thead><tbody>" +
  rows
    .map(
      (r, i) =>
        "<tr" +
        (selected === i ? ' class="highlight"' : "") +
        ">" +
        r.map((c) => "<td>" + c + "</td>").join("") +
        "</tr>",
    )
    .join("") +
  "</tbody></table>";
const stat = (value, label) =>
  '<div class="kpi">' + value + "<span>" + label + "</span></div>";
const bar = (name, x, label = pct(x)) =>
  '<div class="track"><span>' +
  name +
  '</span><div><i style="width:' +
  Math.max(0, Math.min(100, x * 100)) +
  '%"></i></div><b>' +
  label +
  "</b></div>";
const flow = (...steps) =>
  '<div class="flow">' +
  steps.map((x) => "<b>" + x + "</b>").join(" → ") +
  "</div>";
const legend = (text) => '<div class="legend">' + text + "</div>";
const output = (visual, answer, code) => ({ visual, answer, code });
function quiz(
  name,
  title,
  context,
  explain,
  task,
  label,
  body,
  options,
  answers,
  code,
  source,
) {
  lesson(
    name,
    title,
    context,
    explain,
    task,
    label,
    [pick("Choose an answer", options, -1)],
    ([i]) =>
      output(
        body,
        i < 0 ? "Choose an option to check your reasoning." : answers[i],
        code,
      ),
    source,
  );
}
function chart(xmax, ymax, xlabel, ylabel, marks, unit = 1, offset = 0) {
  const x = (v) => 49 + (385 * v) / xmax,
    y = (v) => 231 - (193 * v) / ymax;
  let grid = "";
  for (let i = 0; i <= 4; i++) {
    const xv = (xmax * i) / 4,
      yv = (ymax * i) / 4;
    grid +=
      '<path d="M' +
      x(xv) +
      " 38V231 M49 " +
      y(yv) +
      'H434" stroke="var(--edge)"/>' +
      '<text x="' +
      x(xv) +
      '" y="252" text-anchor="middle">' +
      fmt(xv / unit + offset) +
      '</text><text x="40" y="' +
      (y(yv) + 5) +
      '" text-anchor="end">' +
      fmt(yv) +
      "</text>";
  }
  return (
    '<svg viewBox="0 0 458 288" role="img" aria-label="' +
    ylabel +
    " by " +
    xlabel +
    '"><text x="48" y="20">' +
    ylabel +
    "</text>" +
    grid +
    '<text x="240" y="281" text-anchor="middle">' +
    xlabel +
    "</text>" +
    marks(x, y) +
    "</svg>"
  );
}
const dot = (x, y, r = 6, color = "--green") =>
  '<circle cx="' +
  x +
  '" cy="' +
  y +
  '" r="' +
  r +
  '" fill="var(' +
  color +
  ')" stroke="var(--paper)" stroke-width="1.5"/>';
const url = (t, i = 0) => "#" + t.slug + (i ? "-" + (i + 1) : "");
// Numbered links from the longer course still reach the related exercise.
const previousLinks = {
  "regression-7": "regression-6",
  "regression-8": "regression-3",
  "trees-6": "trees-3",
  "trees-7": "trees-2",
  "evaluation-6": "logistic-4",
  "evaluation-7": "forest-3",
  "forest-4": "forest-2",
  "forest-5": "forest-2",
  "features-6": "features-4",
  "features-7": "features-4",
  "features-8": "pipelines-3",
  "clustering-7": "clustering-5",
  "clustering-8": "clustering-5",
  "pipelines-4": "pipelines",
  "pipelines-5": "pipelines",
  "pipelines-6": "pipelines-2",
  "inspection-5": "inspection-4",
  "inspection-6": "inspection-4",
  "inspection-7": "deliveryiq-6",
  "inference-4": "inference-2",
  "inference-7": "inspection-3",
};
function render() {
  const route = location.hash.slice(1);
  const [, slug, index] =
    (previousLinks[route] || route).match(/^([a-z]+)(?:-(\d+))?$/) || [];
  const t = topics.find((o) => o.slug === slug) || topics[0],
    j = topics.indexOf(t),
    n = t.chapter;
  const i = Math.max(0, Math.min((Number(index) || 1) - 1, t.steps.length - 1));
  const s = t.steps[i],
    values = s.controls.map((c) => c.value);
  const root = "https://github.com/ZafarAli110/ned-ai-bootcamp/blob/main/week3/day" + day(n) + "/" + folders[n - 1] + "/";
  document.title = s.name + " · " + titles[n - 1] + " · ML Playground";
  document.querySelectorAll(".days a").forEach((a, k) => {
    a.classList.toggle("active", day(n) === k + 1);
    if (day(n) === k + 1) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  const link = (u, text, active) =>
    '<a href="' +
    u +
    '" ' +
    (active ? 'class="active" aria-current="page"' : "") +
    ">" +
    text +
    "</a>";
  document.querySelector("nav").innerHTML = titles
    .map((title, k) =>
      day(k + 1) === day(n)
        ? link(
            url(topics.find((o) => o.chapter === k + 1)),
            "0" + (k + 1) + " · " + title,
            k + 1 === n,
          )
        : "",
    )
    .join("");
  const siblings = topics.filter((o) => o.chapter === n);
  $("topics").innerHTML =
    siblings.length > 1
      ? siblings.map((o) => link(url(o), o.name, t === o)).join("")
      : "";
  $("steps").innerHTML = t.steps
    .map(
      (l, k) =>
        '<button aria-label="' +
        l.name +
        '" ' +
        (i === k ? 'aria-current="step" ' : "") +
        'class="' +
        (k <= i ? "done " : "") +
        (i === k ? "active" : "") +
        '">' +
        (k + 1) +
        "<span> · " +
        l.name +
        "</span></button>",
    )
    .join("");
  Array.from($("steps").children).forEach(
    (b, k) => (b.onclick = () => (location.hash = url(t, k))),
  );
  $("story").innerHTML =
    "<small>DAY " +
    day(n) +
    "　/　CHAPTER 0" +
    n +
    "　/　STEP " +
    (i + 1) +
    " OF " +
    t.steps.length +
    " · " +
    s.name +
    "</small><h1>" +
    s.title +
    "</h1><p>" +
    s.context +
    "</p><p>" +
    s.explain +
    '</p><div class="note">' +
    s.task +
    "</div><details><summary>Show code</summary><p>Run from the chapter folder with the Week 3 environment. Reference file <b>" +
    s.source +
    '</b></p><pre id="code"></pre></details><div class="linkrow"><a href="' +
    root +
    s.source +
    '" target="_blank" rel="noopener">Python example ↗</a><a href="' +
    root +
    'README.md" target="_blank" rel="noopener">Chapter guide ↗</a></div>';
  $("label").textContent = s.label;
  $("controls").innerHTML = s.controls
    .map((c, k) =>
      c.items
        ? "<fieldset><legend>" +
          c.name +
          '</legend><div class="row">' +
          c.items
            .map(
              (v, a) =>
                '<button data-control="' +
                k +
                '" data-choice="' +
                a +
                '">' +
                v +
                "</button>",
            )
            .join("") +
          "</div></fieldset>"
        : '<div><label for="v' +
          k +
          '">' +
          c.name +
          '<output id="o' +
          k +
          '"></output></label><input id="v' +
          k +
          '" type="range" min="' +
          c.min +
          '" max="' +
          c.max +
          '" step="' +
          c.step +
          '" value="' +
          c.value +
          '"></div>',
    )
    .join("");
  function draw() {
    s.controls.forEach((c, k) => {
      if (!c.items) $("o" + k).textContent = values[k];
    });
    $("controls")
      .querySelectorAll("button")
      .forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          values[b.dataset.control] === Number(b.dataset.choice),
        ),
      );
    const { visual, answer, code } = s.draw(values);
    $("visual").innerHTML = visual;
    $("out").innerHTML = answer;
    $("code").textContent = code;
  }
  $("controls").onclick = (e) => {
    const b = e.target.closest("button");
    if (b) {
      values[b.dataset.control] = Number(b.dataset.choice);
      draw();
    }
  };
  $("controls").oninput = (e) => {
    values[Number(e.target.id.slice(1))] = e.target.valueAsNumber;
    draw();
  };
  draw();
  $("back").disabled = !i && !j;
  $("back").onclick = () =>
    (location.hash = i
      ? url(t, i - 1)
      : url(topics[j - 1], topics[j - 1].steps.length - 1));
  const next = i + 1 < t.steps.length ? t : topics[j + 1];
  $("next").textContent = next
    ? "Next · " + (next === t ? t.steps[i + 1].name : next.name) + " →"
    : "Start again ↺";
  $("next").onclick = () =>
    (location.hash = next ? url(next, next === t ? i + 1 : 0) : "#foundations");
  $("reset").onclick = render;
}
function startPlayground() {
  function theme(dark) {
    document.documentElement.classList.toggle("dark", dark);
    $("theme").setAttribute("aria-pressed", dark);
  }
  try {
    theme(localStorage.getItem("ml-theme") === "dark");
  } catch {
    theme(false);
  }
  $("theme").onclick = () => {
    const dark = !document.documentElement.classList.contains("dark");
    theme(dark);
    try {
      localStorage.setItem("ml-theme", dark ? "dark" : "light");
    } catch {}
  };
  window.addEventListener("hashchange", () => {
    render();
    window.scrollTo(0, 0);
  });
  render();
}
// The code drawer can run the original file's functions from its own chapter folder.
function demo(file, body) {
  return (
    '# In this chapter folder, load the example without starting its menu.\nimport runpy\nlab = runpy.run_path("' +
    file +
    '")\n' +
    body
  );
}
function metrics(y, p) {
  let tn = 0,
    fp = 0,
    fn = 0,
    tp = 0;
  y.forEach((v, i) => (v ? (p[i] ? tp++ : fn++) : p[i] ? fp++ : tn++));
  return {
    tn,
    fp,
    fn,
    tp,
    accuracy: (tn + tp) / y.length,
    precision: tp / (tp + fp) || 0,
    recall: tp / (tp + fn) || 0,
    f1: (2 * tp) / (2 * tp + fp + fn) || 0,
  };
}
function matrix(m) {
  return table("Actual ↓|Predict no|Predict yes", [
    [
      "No",
      m.tn + " correct",
      m.fp + (m.fp === 1 ? " false alarm" : " false alarms"),
    ],
    ["Yes", m.fn + " missed", m.tp + " caught"],
  ]);
}
function scores(m) {
  return (
    bar("Accuracy", m.accuracy) +
    bar("Precision", m.precision) +
    bar("Recall", m.recall) +
    bar("F1", m.f1, m.f1.toFixed(2))
  );
}

const el = (id) => document.getElementById(id);
const projection = location.hash === "#project";
document.body.classList.toggle("project", projection);
function node(parent, tag, text) {
  const child = document.createElement(tag);
  child.textContent = text;
  parent.append(child);
  return child;
}
async function api(path, data) {
  const res = await fetch("/admin/" + path, {
    method: data ? "POST" : "GET",
    headers: { "Content-Type": "application/json" },
    body: data ? JSON.stringify(data) : undefined,
  });
  const reply = await res.json();
  if (!res.ok) throw Error(reply.detail || "Request failed.");
  return reply;
}
async function refresh() {
  el("notice").textContent = "Updated " + new Date().toLocaleTimeString();
  for (const key of ["cache", "summary", "feedback"]) {
    const box = el(key);
    box.replaceChildren();
    try {
      const data = await api("learning/" + key);
      if (key === "feedback") {
        if (!data.overall?.length) {
          node(box, "p", "Waiting for five learners to rate replies.");
          continue;
        }
        for (const [name, groups] of Object.entries({
          Overall: data.overall,
          Model: data.models,
          "Reply source": data.sources,
          "Question type": data.intents,
        })) {
          for (const g of groups) {
            const card = node(box, "article", "");
            node(card, "b", name + " · " + g.label);
            node(
              card,
              "p",
              Math.round((g.helpful * 100) / g.total) +
                "% helpful · " +
                g.total +
                " ratings",
            );
            node(
              card,
              "small",
              g.helpful +
                " helpful · " +
                g.partial +
                " partly helpful · " +
                g.unclear +
                " unclear · " +
                g.incorrect +
                " flagged inaccurate · " +
                g.irrelevant +
                " off topic",
            );
          }
        }
      } else if (key === "cache") {
        node(
          box,
          "strong",
          data.rate == null
            ? "No lookups yet"
            : (100 * data.rate).toFixed(1) + "% hit rate",
        );
        node(
          box,
          "p",
          data.hits +
            (data.hits === 1 ? " hit · " : " hits · ") +
            data.misses +
            (data.misses === 1 ? " miss · " : " misses · ") +
            data.total +
            " recorded lookups · " +
            data.dayUtc,
        );
        node(
          box,
          "small",
          "Hits ÷ (hits + misses). Includes retries and misses that did not receive an answer. Excludes private follow-ups, unavailable cache, guests and local practice.",
        );
      } else {
        node(
          box,
          "p",
          data.participants == null
            ? "Insufficient participation"
            : data.participants + " active learners",
        );
        for (const t of data.topics) {
          const card = node(box, "article", "");
          const link = node(card, "a", t.title);
          link.href = new URL(
            t.deck + "/#" + t.slide,
            document.body.dataset.root,
          );
          link.target = "_blank";
          link.rel = "noopener";
          node(
            card,
            "p",
            "Still confused " +
              (t.confused ?? "· hidden") +
              "    /    Saved " +
              (t.saved ?? "· hidden"),
          );
          node(
            card,
            "small",
            t.outcomes
              .map(
                (o) =>
                  o.item +
                  " " +
                  (o.correct == null
                    ? "hidden"
                    : o.correct + "/" + o.attempted + " correct"),
              )
              .join("   ·   "),
          );
        }
      }
    } catch (error) {
      box.textContent = error.message;
    }
  }
}
const templates = [
  [
    "Break",
    "Break now or finish this example first?",
    "Break now",
    "Finish the example",
    "Either works",
  ],
  ["Pace", "How is the pace?", "Slower", "About right", "Faster"],
  [
    "Understanding",
    "Ready to move on?",
    "Repeat",
    "Another example",
    "Move on",
  ],
  [
    "Predict",
    "Which value is available at checkout?",
    "Actual cooking time",
    "Estimated cooking time",
    "Final delivery time",
  ],
  ["Custom", "", "", ""],
];
templates.forEach(([name], i) => el("templates").add(new Option(name, i)));
el("templates").onchange = () => {
  const [, title, ...options] = templates[el("templates").selectedIndex];
  el("prompt").value = title;
  el("choices").value = options.join("\n");
};
el("templates").onchange();
let busy = false;
let watching = false;
const channel = new BroadcastChannel("ned-classroom");
channel.onmessage = () => {
  if (projection) void poll();
};
async function poll(path = "polls/current", data) {
  if (busy) return;
  busy = true;
  try {
    const { poll: p } = await api(path, data);
    watching = p?.state === "open";
    if (data) channel.postMessage("update");
    const screen = el("screen");
    screen.replaceChildren();
    el("controls").replaceChildren();
    if (!p || p.state === "cancelled" || (projection && p.state === "draft")) {
      screen.textContent = "Waiting for a poll";
      return;
    }
    node(screen, "h2", p.prompt);
    node(
      screen,
      "p",
      p.state === "open"
        ? Math.ceil((p.closesAt - p.now) / 1000) + " seconds left"
        : projection && p.state === "closed"
          ? "Waiting for reveal"
          : p.state,
    );
    node(
      screen,
      "strong",
      p.total ? p.total + " votes received" : "No votes received",
    );
    const reveal =
      p.state === "revealed" || (!projection && p.state === "closed");
    if (reveal && !p.totals)
      node(screen, "p", "Results hidden below five participants.");
    if (
      reveal &&
      p.totals &&
      p.totals.filter((n) => n === Math.max(...p.totals)).length > 1
    )
      node(screen, "p", "Tie");
    p.choices.forEach((c, i) => {
      const count = reveal ? p.totals?.[i] : null;
      node(
        screen,
        "div",
        count == null
          ? c
          : c +
              " · " +
              count +
              " (" +
              Math.round((100 * count) / p.total) +
              "%)",
      );
      if (count != null) {
        const bar = node(screen, "progress", "");
        bar.max = p.total;
        bar.value = count;
        bar.setAttribute("aria-label", c);
      }
    });
    if (!projection)
      for (const action of {
        draft: ["start", "cancel"],
        open: ["close", "cancel"],
        closed: ["reveal", "cancel"],
        revealed: [],
      }[p.state]) {
        node(el("controls"), "button", action).onclick = () =>
          poll("polls/" + p.id + "/action", { action, revision: p.revision });
      }
  } catch (error) {
    watching = false;
    el("screen").textContent = error.message;
  } finally {
    busy = false;
  }
}
el("prepare").onclick = () =>
  poll("polls", {
    prompt: el("prompt").value,
    choices: el("choices").value.split("\n"),
    seconds: Number(el("seconds").value),
  });
el("refresh").onclick = () => {
  void refresh();
  void poll();
};
el("project").onclick = () => window.open("/#project", "_blank", "noopener");
if (!projection) void refresh();
void poll();
setInterval(() => {
  if (watching && !document.hidden) void poll();
}, 2000);

const switcher = document.querySelector("#unit-switch");
function highlightChoice(button: HTMLButtonElement, selected: boolean) {
  button.setAttribute("aria-pressed", String(selected));
  button.style.background = selected ? "var(--ink)" : "var(--paper)";
  button.style.color = selected ? "var(--paper)" : "var(--ink)";
}
document.querySelectorAll<HTMLButtonElement>("[data-unit],[data-k]").forEach(button =>
  highlightChoice(button,button.getAttribute("aria-pressed") === "true"));
if (switcher) {
  const buttons = switcher.querySelectorAll<HTMLButtonElement>("[data-unit]");
  buttons.forEach(button => button.addEventListener("click", () => {
    const unit = Number(button.dataset.unit);
    const totals = [1 + 5000 / unit, 20 + 1000 / unit] as const;
    const cells = switcher.querySelectorAll("[data-gaps] td");
    const format = (n:number) => n.toLocaleString("en-US");
    cells[1]!.textContent = "1 + " + format(5000 / unit);
    cells[4]!.textContent = "20 + " + format(1000 / unit);
    cells[2]!.textContent = format(totals[0]);
    cells[5]!.textContent = format(totals[1]);
    switcher.querySelector("[data-nearest]")!.textContent =
      (totals[0] < totals[1] ? "Shopper B" : "Shopper C") + " is closer using " + button.textContent!.toLowerCase() + ".";
    buttons.forEach(b => highlightChoice(b, b === button));
  }));
}

const choices = document.querySelectorAll<HTMLButtonElement>("#kmeans-choose-k [data-k]");
choices.forEach(button => button.addEventListener("click", () => {
  choices.forEach(choice => highlightChoice(choice, choice === button));
  const k = Number(button.dataset.k);
  document.querySelectorAll<SVGGElement>("[data-groups]").forEach(group => {
    const show = Number(group.dataset.groups) === k;
    group.style.display = show ? "inline" : "none";
    if (show) {
      const dots = Array.from(group.querySelectorAll("circle"), dot => Number(dot.dataset.label));
      const sizes = Array.from({length:k}, (_, i) => dots.filter(d => d === i).length);
      document.querySelector("[data-group-key]")!.textContent = sizes.map((size,i) => `G${i} · ${size}`).join(" / ");
    }
  });
}));

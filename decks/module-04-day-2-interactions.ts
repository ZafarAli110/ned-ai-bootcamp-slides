// Offline ghost-text interaction for the Module 4 autocomplete slide.
const ghostCorpus = [
  "machine learning helps people solve problems",
  "i am interested in machine learning",
  "machine vision recognises objects in images",
  "students build useful software with python",
  "neural networks learn patterns from examples",
  "attention helps a model use earlier context",
  "autocomplete predicts what may come next",
];
for (const panel of document.querySelectorAll<HTMLElement>("[data-ghost-demo]")) {
  const input = panel.querySelector<HTMLInputElement>("[data-ghost-input]")!;
  const visible = panel.querySelector<HTMLElement>("[data-ghost-visible]")!;
  const suggestion = panel.querySelector<HTMLElement>("[data-ghost-suggestion]")!;
  const status = panel.querySelector<HTMLOutputElement>("[data-ghost-status]")!;
  const acceptButton = panel.querySelector<HTMLButtonElement>("[data-ghost-accept]")!;
  const dismissButton = panel.querySelector<HTMLButtonElement>("[data-ghost-dismiss]")!;
  let completion = "";
  let dismissed = false;

  function update() {
    const prefix = input.value;
    visible.textContent = prefix;
    completion = "";
    if (!dismissed && prefix.trim()) {
      const match = ghostCorpus.find((line) =>
        line.startsWith(prefix.toLowerCase()) && line.length > prefix.length
      );
      if (match) completion = match.slice(prefix.length);
    }
    suggestion.textContent = completion;
  }

  function accept() {
    if (!completion) return;
    input.value += completion;
    dismissed = false;
    update();
    status.textContent = "Suggestion accepted. The text is now part of the input.";
    input.focus();
  }

  function dismiss() {
    dismissed = true;
    completion = "";
    suggestion.textContent = "";
    status.textContent = "Suggestion dismissed. Keep typing to request another.";
  }

  input.addEventListener("input", () => {
    dismissed = false;
    status.textContent = "Grey text is a suggestion, not accepted input.";
    update();
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Tab" && completion) {
      event.preventDefault();
      accept();
    } else if (event.key === "Escape") {
      event.preventDefault();
      dismiss();
    }
  });
  acceptButton.addEventListener("click", accept);
  dismissButton.addEventListener("click", dismiss);
  update();
}

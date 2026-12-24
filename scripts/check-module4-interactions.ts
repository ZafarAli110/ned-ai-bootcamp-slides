// Browser-level checks for the two Module 4 teaching interactions.
import { chromium } from "playwright";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const browser = await chromium.launch();
try {
  const day1 = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  await day1.goto(pathToFileURL(resolve("dist/module-04-day-1/index.html")).href);
  const neuron = await day1.evaluate(() => {
    const panel = document.querySelector<HTMLElement>("[data-neuron-demo]");
    if (!panel) throw new Error("Neuron playground is missing.");
    const x1 = panel.querySelector<HTMLInputElement>("[data-x1]")!;
    const x2 = panel.querySelector<HTMLInputElement>("[data-x2]")!;
    const x3 = panel.querySelector<HTMLInputElement>("[data-x3]")!;
    const initial = {
      weighted: panel.querySelector("[data-weighted-sum]")?.textContent,
      biased: panel.querySelector("[data-pre-activation]")?.textContent,
      output: panel.querySelector("[data-neuron-output]")?.textContent,
    };

    // Set a valid input combination that makes the value before ReLU negative.
    x1.value = "0";
    x2.value = "4";
    x3.value = "0";
    x2.dispatchEvent(new Event("input", { bubbles: true }));
    return {
      initial,
      weighted: panel.querySelector("[data-weighted-sum]")?.textContent,
      biased: panel.querySelector("[data-pre-activation]")?.textContent,
      output: panel.querySelector("[data-neuron-output]")?.textContent,
    };
  });
  if (neuron.initial.weighted !== "Weighted sum = 0.75" ||
      neuron.initial.biased !== "After bias = 0.85" ||
      neuron.initial.output !== "ReLU output = 0.85" ||
      neuron.weighted !== "Weighted sum = -1.00" ||
      neuron.biased !== "After bias = -0.90" ||
      neuron.output !== "ReLU output = 0.00") {
    throw new Error("Neuron slider calculation did not update correctly: " + JSON.stringify(neuron));
  }

  const day2 = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  await day2.goto(pathToFileURL(resolve("dist/module-04-day-2/index.html")).href);
  const accepted = await day2.evaluate(() => {
    const panel = document.querySelector<HTMLElement>("[data-ghost-demo]");
    if (!panel) throw new Error("Ghost-text playground is missing.");
    const input = panel.querySelector<HTMLInputElement>("[data-ghost-input]")!;
    input.value = "I am interested in machine";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    const suggestion = panel.querySelector<HTMLElement>("[data-ghost-suggestion]")?.textContent;
    input.dispatchEvent(new KeyboardEvent("keydown", {
      key: "Tab", bubbles: true, cancelable: true,
    }));
    return {
      suggestion,
      valueAfterTab: input.value,
      status: panel.querySelector<HTMLOutputElement>("[data-ghost-status]")?.textContent,
    };
  });
  if (accepted.suggestion !== " learning" ||
      accepted.valueAfterTab !== "I am interested in machine learning" ||
      !accepted.status?.includes("accepted")) {
    throw new Error("Ghost-text Tab acceptance failed: " + JSON.stringify(accepted));
  }

  const dismissed = await day2.evaluate(() => {
    const panel = document.querySelector<HTMLElement>("[data-ghost-demo]")!;
    const input = panel.querySelector<HTMLInputElement>("[data-ghost-input]")!;
    input.value = "I am interested in machine";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new KeyboardEvent("keydown", {
      key: "Escape", bubbles: true, cancelable: true,
    }));
    return {
      suggestion: panel.querySelector<HTMLElement>("[data-ghost-suggestion]")?.textContent,
      status: panel.querySelector<HTMLOutputElement>("[data-ghost-status]")?.textContent,
    };
  });
  if (dismissed.suggestion !== "" || !dismissed.status?.includes("dismissed")) {
    throw new Error("Ghost-text Escape dismissal failed: " + JSON.stringify(dismissed));
  }

  console.log("✓ Neuron slider updates its weighted sum and ReLU output.");
  console.log("✓ Ghost-text Tab accepts the suggestion.");
  console.log("✓ Ghost-text Escape dismisses the suggestion.");
} finally {
  await browser.close();
}

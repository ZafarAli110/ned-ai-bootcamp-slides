// Small offline interaction for the Chapter 1 neuron calculation.
for (const panel of document.querySelectorAll<HTMLElement>("[data-neuron-demo]")) {
  const x1 = panel.querySelector<HTMLInputElement>("[data-x1]")!;
  const x2 = panel.querySelector<HTMLInputElement>("[data-x2]")!;
  const x3 = panel.querySelector<HTMLInputElement>("[data-x3]")!;
  const value1 = panel.querySelector<HTMLElement>("[data-x1-value]")!;
  const value2 = panel.querySelector<HTMLElement>("[data-x2-value]")!;
  const value3 = panel.querySelector<HTMLElement>("[data-x3-value]")!;
  const weighted = panel.querySelector<HTMLElement>("[data-weighted-sum]")!;
  const biased = panel.querySelector<HTMLElement>("[data-pre-activation]")!;
  const output = panel.querySelector<HTMLElement>("[data-neuron-output]")!;

  function update() {
    const first = Number(x1.value);
    const second = Number(x2.value);
    const third = Number(x3.value);
    const weightedSum = first * 0.5 + second * -0.25 + third * 1.0;
    const beforeActivation = weightedSum + 0.1;
    const afterRelu = Math.max(0, beforeActivation);

    value1.textContent = first.toFixed(1);
    value2.textContent = second.toFixed(1);
    value3.textContent = third.toFixed(1);
    weighted.textContent = "Weighted sum = " + weightedSum.toFixed(2);
    biased.textContent = "After bias = " + beforeActivation.toFixed(2);
    output.textContent = "ReLU output = " + afterRelu.toFixed(2);
  }

  panel.addEventListener("input", update);
  update();
}

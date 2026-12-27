// Browser-level checks for the Module 4 teaching interactions.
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
      neuron.weighted !== "Weighted sum = -0.75" ||
      neuron.biased !== "After bias = -0.65" ||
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

  const widget = (id:string) => day2.locator('[data-classroom="'+id+'"]');
  async function press(id:string,action:string){
    await widget(id).locator('[data-action="'+action+'"]').click();
  }
  async function check(id:string,expected:string){
    const result=await widget(id).innerText();
    if(!result.includes(expected))throw new Error(id+" expected "+expected+" but found "+result);
    const fits=await widget(id).evaluate(panel=>{
      const main=panel.closest("main")!;
      return main.scrollHeight<=main.clientHeight+2 && main.scrollWidth<=main.clientWidth+2;
    });
    if(!fits)throw new Error("Oversize interactive state in "+id);
  }
  const typed=day2.locator("[data-ghost-input]");
  await typed.fill("I love machine");
  if(await day2.locator("[data-ghost-suggestion]").innerText())throw new Error("Unexpected lookup hit");
  await typed.fill("I am repairing the machine");
  await typed.press("Tab");
  if(await typed.inputValue()!=="I am repairing the machine today")throw new Error("Incorrect repair completion");
  await press("counts","vote1");await check("counts","12 votes");
  for(let i=0;i<6;i++){
    await press("target","answer");
    if(i<5)await press("target","advance");
  }
  await check("target","<end>");
  await press("tokens","swap");await press("tokens","item2");await check("tokens","ID 45");
  await press("tokens","unit");await check("tokens","space");
  await check("savedWord","1.84, 1.60");await press("savedWord","swap");await check("savedWord","1.84, 1.60");
  await press("savedWord","unit");await check("savedWord","1.11, 0.09");
  await press("savedWord","swap");await check("savedWord","2.10, 0.83");
  await press("savedWord","reset");await check("savedWord","1.84, 1.60");
  await check("relabel","10 × 0 + 0 = 0");
  await press("relabel","swap");await check("relabel","10 × 7 + 0 = 70");
  await press("relabel","reset");await check("relabel","Original ID 0");
  await check("lookup","machine → ID 0 → [0.6, 0.2]");
  await press("lookup","item2");await check("lookup","ID 8");
  await press("rowhistory","firstRow");await check("rowhistory","[1.9167, 1.4971]");
  await press("rowhistory","lastRow");await check("rowhistory","[1.8415, 1.5991]");
  await press("rowhistory","startRow");await check("rowhistory","Before training");
  await press("rowhistory","lastRow");await press("rowhistory","reset");await check("rowhistory","Before training");
  await press("position","move");await check("position","[0.8, 0.3]");
  for(const phrase of ["interested in","repairing the"]){
    await check("beforeMix",phrase);await check("beforeMix","[0.7, 0.5]");
    await press("beforeMix","swap");
  }
  await check("makeQkv","machine · practice input [1, 0]");
  for(const [i,expected] of ["[1, 0]","[2, 2]","[1, 2]","[2, 0]","[1, 0]"].entries()){
    await press("makeQkv","row"+i);
    const query=await widget("makeQkv").locator("tr").nth(1).locator("td").last().innerText();
    if(query!==expected)throw new Error("Wrong query "+query);
  }
  await press("makeQkv","reset");await check("makeQkv","20 × 1 + 10 × 0");
  await check("afterMix","25.75");await press("afterMix","swap");
  await check("afterMix","18.45");await check("afterMix","Q at machine = [1, 2]");
  await press("afterMix","reset");await check("afterMix","25.75");
  await widget("share").locator("input").press("ArrowRight");await check("share","71.0%");
  await check("qkv","25.75");
  await widget("qkv").locator('[name="middle"]').fill("0");await check("qkv","66.5%");
  await press("qkv","reset");await widget("qkv").locator('[name="scale"]').check();await check("qkv","24.36");
  await widget("qkv").locator('[name="key"]').fill("0");await check("qkv","40.1%");
  await widget("qkv").locator('[name="first"]').fill("0");await widget("qkv").locator('[name="second"]').fill("0");await check("qkv","33.3%");
  await widget("mask").locator('[name="mask"]').uncheck();await check("mask","leak");
  await widget("mask").locator('[name="row"]').fill("4");await check("mask","machine predicts learning");
  await press("heads","head");await press("heads","swap");await check("heads","Head 2");
  for(let i=0;i<6;i++){await press("block","advance");await check("block","Stage "+(i+2))}
  await press("block","back");await check("block","Stage 6");
  await press("generate","answer");await check("generate","helps");await press("generate","advance");
  await press("generate","auto");
  await widget("generate").getByText("End marker selected.",{exact:false}).first().waitFor({timeout:12000});
  await check("generate","solve problems");
  await widget("sample").locator('[name="top"]').check();await press("sample","draw");await check("sample","0.0%");
  for(const name of ["counts","target","tokens","lookup","position","share","qkv","mask","heads","block","generate","sample"]){
    await press(name,"reset");
  }
  console.log("✓ Class 4 editor, attention arithmetic, mask, two heads and generation.");
  // Exercise the same student records as the Python project, including keyboard input.
  const marks = (name: string) => day2.locator('[data-marks="' + name + '"]');
  async function expectResult(name: string, expected: string) {
    const actual = await marks(name).innerText();
    if (!actual.includes(expected)) throw new Error(name + " expected " + expected + " in " + actual);
  }
  async function adjust(name: string, field: string, value: string) {
    await marks(name).locator('input[name="' + field + '"]').fill(value);
  }
  for (const name of ["line","slope","train","bend","network","sigmoid","activations","softmax"]) {
    if (await marks(name).count() !== 1) throw new Error("Missing graph " + name);
  }
  await expectResult("square","−16 ÷ 2 = −8");
  await adjust("square","gap","0.1");
  await expectResult("square","−1.6 ÷ 0.2 = −8");
  for (const error of [-5,-2,0,2,5]) {
    await adjust("square","error",String(error));
    await expectResult("square","÷ 0.2 = "+String(2*error).replace("-","−"));
  }
  for (const hours of [1,2,3]) {
    await adjust("hours","hours",String(hours));
    await expectResult("hours","0."+hours+" ÷ 0.1 = "+hours);
  }
  await expectResult("chain","59.29 − 64 = −4.71");
  await marks("chain").locator("input").press("Home");
  await expectResult("chain","0.01 × (−48) = −0.48");
  await expectResult("chain","63.5209 − 64 = −0.4791");
  await expectResult("chain","Gap = 0.0009");
  await marks("shift").locator("input").press("ArrowRight");
  await expectResult("shift","29, 37, 45");
  await expectResult("both","−21.3333");
  await expectResult("both","−9.3333");
  for(const [step,loss] of ["28.0000","3.8519","3.5632","3.5596","3.5593","3.5591","3.5590"].entries()){
    await adjust("both","updates",String(step));
    await expectResult("both","Current mean loss = "+loss);
  }
  await expectResult("both","9.9321");
  await expectResult("both","20.8210");
  await adjust("line","weight","10");
  await expectResult("line","60 marks");
  await marks("line").locator('[name="bias"]').press("ArrowRight");
  await expectResult("line","61 marks");
  const trials=day2.locator("[data-trials]");
  const trialOutput=trials.locator("output");
  if(await trials.locator("circle").count()!==1) throw new Error("Decimal slide revealed future guesses");
  for(const expected of ["3.7800","3.6533","3.6200","3.6800","3.8333","3.6250","3.6190"]){
    await trials.locator("[data-trial-next]").click();
    if(!(await trialOutput.innerText()).includes("· MSE "+expected)) throw new Error("Wrong decimal trial "+expected);
  }
  await trials.locator("input").fill("10.28");
  await trials.locator("[data-trial-try]").click();
  const last=await trialOutput.innerText();
  if(!last.includes("Trial 10.2800")||!last.includes("Best so far 10.2857")) throw new Error(last);
  await trials.locator("[data-trial-reset]").click();
  if(await trials.locator("circle").count()!==1 || !(await trialOutput.innerText()).includes("MSE 4.0000")) throw new Error("Reset failed");
  await adjust("slope","weight","10");
  await expectResult("slope","MSE 4.00");
  const trainer = marks("train");
  await trainer.locator("[data-step]").click();
  await expectResult("train","10.133 · MSE 3.73");
  await trainer.locator("[data-back]").click();
  await expectResult("train","8.000 · MSE 28.00");
  await adjust("train","rate","0.25");
  await trainer.locator("[data-step]").click();
  await expectResult("train","13.333");
  await trainer.locator("[data-reset]").click();
  await trainer.locator("[data-auto]").click();
  await trainer.locator("output").filter({hasText:"Step 1 "}).waitFor({timeout:4000});
  await trainer.locator("[data-auto]").click();
  await expectResult("train","Auto train");
  await adjust("bend","weight","-5");
  await adjust("bend","bias","100");
  await expectResult("bend","70 marks");
  for(const [hours,expected] of [20,30,40,50,60,70,80,70,60,50,40].entries()){
    for(const mode of ["stack","extra","trace"]) await adjust(mode,"hours",String(hours));
    await expectResult("stack","Both predict "+(10*hours+20)+" marks");
    await expectResult("extra","Extra hours = "+Math.max(0,hours-6));
    await expectResult("trace","= "+expected+" marks");
  }
  await marks("network").locator('[name="second"]').check();
  await expectResult("network","= 60 marks");
  await adjust("network","hours","7");
  await expectResult("network","= 70 marks");
  await adjust("sigmoid","hours","3.5");
  await expectResult("sigmoid","50.0%");
  await expectResult("activations","0.119");
  await adjust("activations","hours","6");
  await expectResult("activations","0.500");
  await adjust("activations","hours","8");
  await expectResult("activations","0.881");
  const patch=day2.locator("[data-cnn]");
  for(const [position,response] of [["Left",0],["Middle",2],["Right",0]] as const){
    await patch.getByRole("button",{name:position}).click();
    if(!(await patch.innerText()).includes("Response = "+response))throw new Error("CNN patch "+position);
  }
  await expectResult("softmax","64.4%");
  await adjust("softmax","B","3");
  await expectResult("softmax","45.8%");
  for (const name of ["line","slope","train","square","hours","chain","shift","both","bend","stack","extra","trace","network","sigmoid","activations","softmax"]) {
    await marks(name).locator("[data-reset]").click();
    const fits = await marks(name).evaluate(panel => {
      const main = panel.closest("main")!;
      return main.scrollHeight <= main.clientHeight + 2 && main.scrollWidth <= main.clientWidth + 2;
    });
    if (!fits) throw new Error(name + " exceeded the slide bounds");
  }
  await expectResult("square","−16 ÷ 2 = −8");
  await expectResult("hours","0.1 ÷ 0.1 = 1");
  await expectResult("chain","Gap = 0.09");
  await expectResult("shift","28, 36, 44");
  await expectResult("both","Current mean loss = 28.0000");
  await expectResult("trace","80 − 40 + 20 = 60 marks");
  await expectResult("extra","Extra hours = 0");
  await expectResult("stack","Both predict 100 marks");
  console.log("✓ All sixteen student marks activities, CNN patches and their reset controls.");
  console.log("✓ Neuron slider updates its weighted sum and ReLU output.");
  console.log("✓ Ghost-text Tab accepts the suggestion.");
  console.log("✓ Ghost-text Escape dismisses the suggestion.");
} finally {
  await browser.close();
}

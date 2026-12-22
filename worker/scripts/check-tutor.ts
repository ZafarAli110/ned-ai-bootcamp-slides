// Exercise the built chat and actual Worker in one process, offline.
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
import worker, { type Env } from "../src/index";
import { makeSqliteDoBinding } from "../src/test-setup/sqlite-durable-object";

await mkdir(".tmp", { recursive: true });
let exhausted = false;
const prompts: string[] = [];
const quote =
  "A neural network is a set of connected calculations that learns from examples.";
const env: Env = {
  TUTOR_GATE: makeSqliteDoBinding().binding,
  AI: {
    run: async (model, input) => {
      if (model.includes("reranker")) throw new Error("Reranker offline");
      if (model.includes("granite"))
        return { response: '{"tier":"easy","intent":"off_topic"}' };
      if (exhausted) throw new Error("429 rate limit");
      const prompt = JSON.stringify(input.messages);
      prompts.push(prompt);
      return {
        response:
          "A neural network learns from examples. Each neuron combines numbers and passes its result to the next layer.\n\n" +
          "```text\nDistance → neurons → minutes\n```\nSOURCE 1: " +
          quote,
      };
    },
  },
};
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    colorScheme: "dark",
  });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route(/^https?:/, async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.host !== "class.test") return route.abort();
    const cors = {
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "*",
      "content-type": "application/json",
    };
    if (req.method() === "OPTIONS")
      return route.fulfill({ status: 204, headers: cors });
    const response = await worker.fetch(
      new Request(req.url(), {
        method: req.method(),
        headers: {
          "Content-Type": "application/json",
          "X-Student-Id": req.headers()["x-student-id"] ?? "anon",
        },
        body: req.postData(),
      }),
      env,
      { waitUntil: () => {} },
    );
    await route.fulfill({
      status: response.status,
      headers: cors,
      body: await response.text(),
    });
  });
  await page.goto(
    pathToFileURL(resolve("dist/module-03-day-1/index.html")).href +
      "#checkout",
  );
  await page.evaluate(() => {
    localStorage.setItem("ned-slides-ai-url", "https://class.test");
    document
      .getElementById("checkout")!
      .scrollIntoView({ behavior: "instant" });
  });
  await page.click("#aiToggle");
  const ask = async (q: string) => {
    await page.fill("#aiInput", q);
    await page.click("#aiSendBtn");
  };
  const chat = page.locator("#aiMessages");
  await ask("explain neural networks");
  assert.match(await chat.innerText(), /Course guide/);
  assert.equal(prompts.length, 0);
  for (const [i, q] of [
    "can you explain it for complete beginner and with visuals?",
    "I asked regarding neural networks and not data leakage?",
  ].entries()) {
    await ask(q);
    try {
      await chat.locator(".ai-evidence").nth(i).waitFor({ timeout: 12000 });
    } catch (error) {
      console.log(await chat.innerText(), prompts);
      throw error;
    }
    assert.match(prompts[i]!, /neural network/i);
    assert.ok(prompts[i]!.includes(quote));
    assert.doesNotMatch(
      prompts[i]!,
      /actual_prep_mins|What is data leakage|#checkout/i,
    );
    assert.match(
      await chat.locator(".ai-evidence").nth(i).innerText(),
      /Course excerpt matched/,
    );
    assert.doesNotMatch(await chat.innerText(), /Practice this slide/);
  }
  assert.equal(prompts.length, 2);
  assert.equal(await chat.locator("pre").count(), 2);
  assert.deepEqual(errors, []);
  await page.locator("#aiPanel").screenshot({ path: ".tmp/tutor-chat.png" });
  exhausted = true;
  await ask("Can you explain it with another example?");
  await chat
    .getByText(/Course excerpt · no question charged/)
    .waitFor({ timeout: 15000 });
  assert.match(await page.locator("#aiQuotaBadge").innerText(), /198/);
  const source = chat.locator(".ai-guide-source").last();
  assert.match(await source.innerText(), /neural network/i);
  assert.match(await chat.locator("pre").last().innerText(), /25 min/);
  await source.click();
  await page
    .locator("#revisionDialog")
    .getByRole("heading", { name: /neural network/i })
    .first()
    .waitFor({ timeout: 4000 });
  assert.deepEqual(errors, []);
  const diagram = page.locator("#revisionDialog .guide-diagram");
  assert.match(await diagram.innerText(), /25 min/);
  assert.ok(
    await diagram.evaluate((node) => node.scrollWidth <= node.clientWidth),
  );
  assert.doesNotMatch(await page.locator("#revisionDialog").innerText(), /```/);
  await page.screenshot({ path: ".tmp/tutor-fallback.png" });
  console.log("Passed offline browser and Worker conversation");
} finally {
  await browser.close();
}

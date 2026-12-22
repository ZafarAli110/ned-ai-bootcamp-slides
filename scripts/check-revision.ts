import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import assert from "node:assert/strict";
await import("node:fs/promises").then(({ mkdir }) =>
  mkdir(".tmp", { recursive: true }),
);
import { findAnswer } from "../src/guide/knowledge";
import classes from "../src/guide/classes.json";
assert.equal(classes.length, 13);
assert.ok(classes.every((module) => module.length === 5));
for (const query of [
  "What is error?",
  "What is a loss function?",
  "diff between MAE and MSE and R2",
  "what is R²?",
  "What is a confusion matrix?",
]) {
  assert.ok(findAnswer(query)?.lab, query);
}
assert.equal(
  findAnswer("Why did MAE fall while MSE went up on my test data?"),
  undefined,
);
const browser = await chromium.launch();
try {
  for (const mobile of [false, true]) {
    const page = await browser.newPage({
      viewport: mobile
        ? { width: 375, height: 820 }
        : { width: 1360, height: 900 },
      colorScheme: mobile ? "dark" : "light",
    });
    page.setDefaultTimeout(4000);
    const errors: string[] = [];
    const calls: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route(/^https:/, async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname === "/slides")
        return route.fulfill({
          contentType: "text/html",
          body: await Bun.file("dist/module-03-day-1/index.html").text(),
        });
      if (url.host !== "class.test") return route.abort();
      const headers = {
        "access-control-allow-origin": "*",
        "access-control-allow-headers": "*",
      };
      if (route.request().method() === "OPTIONS")
        return route.fulfill({ status: 204, headers });
      calls.push(url.pathname);
      const quota = {
        outputLimit: 768,
        googleLimit: 768,
        used: 1,
        remaining: 199,
        limit: 200,
        measuredReplies: 1,
        outputTokens: 37,
      };
      const reply = {
        answer: "An explanation.",
        confidence: mobile ? "uncertain" : "excerpt",
        excerpts: mobile ? [] : [{path:"slides/module-04-day-1#neurons",quote:"A weighted sum <script> must stay text."}],
        receipt: "test-receipt",
        cached: mobile,
        cacheStatus: mobile ? "hit" : "miss",
        cacheAgeSeconds: 90,
        cacheTtlSeconds: 86400,
        outputTokens: 37,
        outputLimit: 768,
        quota,
      };
      const json =
        url.pathname === "/quota"
          ? quota
          : url.pathname === "/ask"
            ? reply
            : {
                poll: {
                  prompt: "Break?",
                  id: "one",
                  choices: ["Now", "Later"],
                  state: "open",
                  now: 0,
                  closesAt: 45000,
                  mine: url.pathname.endsWith("/vote")
                    ? { choice: 0, revision: 1 }
                    : undefined,
                },
              };
      await route.fulfill({ json, headers });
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
    const click = async (text: string) =>
      ((await dialog.isVisible()) ? dialog : page)
        .getByRole("button", { name: text, exact: true })
        .first()
        .click();
    const dialog = page.locator("#revisionDialog");
    const panel = page.locator("#aiPanel");
    // Ensure bottom HUD only exposes Ask AI (no separate Revision/Guide/Live buttons).
    const hudText = await page.locator(".hud").innerText();
    assert.doesNotMatch(hudText, /\b(Revision|Guide|Live)\b/);
    await page.locator("#aiToggle").click();
    await click("Guide");
    await dialog.getByLabel("Search course and playgrounds").fill("R²");
    await click("What is R²?");
    assert.match(await dialog.innerText(), /0.96/);
    assert.ok(await dialog.locator('a[href$="#regression-6"]').count());
    await page.locator("#aiExpand").click();
    assert.equal(
      (await panel.boundingBox())?.width,
      page.viewportSize()?.width,
    );
    await page.locator("#aiExpand").click();
    await page.locator("#tutorTabs").getByRole("button", { name: "Revision", exact: true }).click();
    await click("Still confused");
    assert.ok((await dialog.innerText()).includes("Review queue · 4 min"));
    await page.screenshot({ path: ".tmp/revision-" + mobile + ".png" });
    await click("Try it");
    await click("Reveal timeline");
    assert.ok((await dialog.innerText()).includes("leak the future"));
    await click("‹ My Revision");
    for (const key of ["split", "preprocessing"]) {
      await dialog.locator("select").selectOption("m03." + key);
      await click("Try it");
      await click("Reveal and explore");
      await dialog.getByRole("slider").press("ArrowRight");
      assert.ok(
        (await dialog.innerText()).includes(
          key === "split" ? "13 train" : "5 hours",
        ),
      );
      await click("‹ My Revision");
    }
    await click("Start diagnostic");
    for (const [i, option] of [1, 0, 1, 0, 1, 0].entries()) {
      await dialog.getByRole("radio").nth(option).check();
      await click("Check answer");
      await click(i === 5 ? "View results" : "Next question");
    }
    assert.ok((await dialog.innerText()).includes("6 correct"));
    await click("‹ My Revision");
    await click("Retest");
    await click("Skip");
    await page.locator("#aiClose").click();
    assert.deepEqual(
      calls.filter((p) => p !== "/quota"),
      [],
    );
    assert.ok(calls.filter((p) => p === "/quota").length <= 1);
    await page.addInitScript(() => {
      localStorage.setItem("ned-slides-student-token", "fake");
      localStorage.setItem("ned-slides-student-trn", "DEMO-13");
      localStorage.setItem("ned-slides-ai-url", "https://class.test");
    });
    await page.goto("https://class.test/slides");
    await page.evaluate(() =>
      document
        .getElementById("checkout")!
        .scrollIntoView({ behavior: "instant" }),
    );
    await page.locator("#aiToggle").click();
    await page.locator("#tutorTabs").getByRole("button", { name: "Live", exact: true }).click();
    await click("Now");
    await page.getByText(/Vote received/).waitFor();
    await page.locator("#tutorTabs").getByRole("button", { name: "Chat", exact: true }).click();
    assert.deepEqual(
      calls.filter((p) => p !== "/quota"),
      ["/polls/current", "/polls/one/vote"],
    );
    // Prompt copy should render preview + ChatGPT/Gemini links without counting as a round.
    await page.locator("#aiCopyBtn").click();
    await page.locator(".ai-prompt-preview").waitFor();
    assert.ok(await page.locator(".ai-prompt-link", { hasText: "ChatGPT" }).count());
    assert.ok(await page.locator(".ai-prompt-link", { hasText: "Gemini" }).count());
    assert.match(await page.locator("#contextSize").innerText(), /Fresh chat/);
    await page.locator("#aiInput").fill("What is R2?");
    await page.locator("#aiSendBtn").click();
    await page.getByText(/Course guide · 0 AI tokens/).waitFor();
    assert.equal(calls.includes("/ask"), false);
    assert.match(await page.locator("#contextSize").innerText(), /1 turn/);
    await page.waitForFunction(() =>
      Object.keys(localStorage).some(
        (k) => k.startsWith("ned-tutor-history-v1:") && !k.endsWith(":opt"),
      ),
    );
    const storedRaw = await page.evaluate(() => {
      const k = Object.keys(localStorage).find(
        (name) =>
          name.startsWith("ned-tutor-history-v1:") && !name.endsWith(":opt"),
      );
      return k ? (localStorage.getItem(k) ?? "") : "";
    });
    assert.ok(storedRaw.startsWith("enc-v1:"), "saved chat must be encrypted");
    assert.equal(storedRaw.includes("What is R2?"), false);
    await click("History");
    assert.equal(await page.isChecked("#saveChats"), true);
    await click("Chat");
    await click("Full screen");
    assert.equal(
      (await page.locator("#aiPanel").boundingBox())?.width,
      page.viewportSize()?.width,
    );
    const guideQueries = [
      "What is MAE?",
      "What is MSE?",
      "What is RMSE?",
      "What is a loss function?",
      "What is error?",
      "What is a confusion matrix?",
      "MAE vs MSE vs R²",
      "What is R2?",
    ];
    for (let i = 0; i < 32; i++) {
      if (!(await page.isVisible("#aiForm"))) break;
      await page.fill("#aiInput", guideQueries[i % guideQueries.length]!);
      await page.click("#aiSendBtn");
    }
    assert.equal(await page.isVisible("#aiForm"), true);
    await page.locator(".ai-compact-note").first().waitFor();
    assert.match(await page.innerText("#contextChars"), /4,000 tokens/);
    await page.screenshot({ path: ".tmp/limit-" + mobile + ".png" });
    await page.click("#clearChat");
    for (const q of [
      "MAE",
      "MSE",
      "RMSE",
      "What is a loss function?",
      "What is a confusion matrix?",
    ]) {
      await page.fill("#aiInput", q);
      await page.click("#aiSendBtn");
      await page.click("#clearChat");
    }
    await click("History");
    assert.equal(await page.locator("#chatList button").count(), 5);
    await page.screenshot({ path: ".tmp/chats-" + mobile + ".png" });
    await page.click("#olderNext");
    assert.equal(await page.locator("#chatList button").count(), 1);
    await page.click("#olderBack");
    await page.click("#olderNext");
    assert.equal(await page.innerText("#chatList strong"), "R²");
    await page.click("#chatList button");
    assert.ok((await page.locator("#savedMessages .ai-bot").count()) >= 3);
    page.once("dialog", (d) => d.accept());
    await click("Delete chat");
    assert.equal(await page.locator("#chatList button").count(), 5);
    assert.equal(await page.isVisible("#historyTools"), false);
    page.once("dialog", (d) => d.accept());
    await click("Delete all");
    await page.locator("#historyEmpty").waitFor();
    await page.uncheck("#saveChats");
    await click("Chat");
    await click("Exit full screen");
    await page.locator("#clearChat").click();
    assert.match(
      await page.locator("#contextSize").innerText(),
      /Fresh chat/,
    );
    await page.fill("#aiInput", "What is MAE?");
    await page.click("#aiSendBtn");
    await page.getByText(/Course guide · 0 AI tokens/).waitFor();
    assert.equal(
      await page.evaluate(() =>
        Object.keys(localStorage).some(
          (k) => k.startsWith("ned-tutor-history-v1:") && !k.endsWith(":opt"),
        ),
      ),
      false,
    );
    await page.locator("#clearChat").click();
    await click("Explain simply");
    await page.locator(".revisionLinks").waitFor();
    assert.match(
      await page.locator("#aiMessages").innerText(),
      mobile ? /Cache hit/ : /37 \/ 768/,
    );
    const evidence = page.locator(".ai-evidence").first();
    await evidence.locator("summary").focus();
    await page.keyboard.press("Enter");
    assert.match(await evidence.innerText(),mobile ? /Low confidence/ : /Course excerpt matched/);
    assert.equal(await evidence.locator("script").count(),0);
    await page.locator("#aiPanel").screenshot({path:".tmp/evidence-"+mobile+".png"});
    const rating = page.getByRole("group", { name: "Rate this tutor reply" });
    for (const [name, pressed] of [
      ["Helpful", true],
      ["Unclear", true],
      ["Unclear", false],
    ] as const) {
      const choice = rating.getByRole("button", { name, exact: true });
      await choice.click();
      await rating
        .getByText(pressed ? /Rating saved/ : /Rating removed/)
        .waitFor();
      await rating
        .locator("button:disabled")
        .first()
        .waitFor({ state: "hidden" });
      assert.equal(await choice.getAttribute("aria-pressed"), String(pressed));
    }
    assert.equal(
      calls.filter((path) => path === "/learning/feedback").length,
      3,
    );
    await page.screenshot({ path: ".tmp/tutor-" + mobile + ".png" });
    await page.locator(".revisionLinks").getByText("Try it").click();
    await page.locator("#tutorTabs").getByRole("button", { name: "Chat", exact: true }).click();
    assert.equal(calls.filter((path) => path === "/ask").length, 1);
    assert.match(
      await page.locator("#aiReplyCap").innerText(),
      /768 tokens/,
    );
    await page.locator("#aiSettingsBtn").click();
    await page.locator("#aiSignOutBtn").click();
    assert.equal(await page.locator(".revisionLinks").count(), 0);
    assert.doesNotMatch(
      await page.locator("#aiMessages").innerText(),
      /An explanation/,
    );
    assert.deepEqual(errors, []);
    console.log("Revision passed", mobile ? "mobile" : "desktop", calls);
    await page.close();
  }
} finally {
  await browser.close();
}

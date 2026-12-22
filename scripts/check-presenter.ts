import { chromium } from "playwright";
import assert from "node:assert/strict";
import { resolve } from "node:path";

// Run against a loopback fixture. No deployed service or provider is involved.
await import("node:fs/promises").then(({ mkdir }) =>
  mkdir(".tmp", { recursive: true }),
);
const secret = crypto.randomUUID();
const fixture = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(req) {
    assert.equal(req.headers.get("X-Admin-Token"), secret);
    const path = new URL(req.url).pathname;
    if (path.endsWith("/cache"))
      return Response.json({
        hits: 6,
        misses: 2,
        total: 8,
        rate: 0.75,
        dayUtc: "Sample data",
      });
    if (path.endsWith("/summary"))
      return Response.json({
        participants: 25,
        topics: [
          {
            title: "Choosing a model",
            deck: "module-03-day-1",
            slide: "split-rules",
            confused: 8,
            saved: 7,
            outcomes: [{ item: "Q2", correct: 12, attempted: 18 }],
          },
        ],
      });
    return Response.json({
      poll: {
        id: crypto.randomUUID(),
        state: "revealed",
        prompt: "Break now?",
        total: 50,
        choices: ["Break now", "Finish this example", "Either works"],
        totals: [31, 14, 5],
      },
    });
  },
});
const proc = Bun.spawn(["bun", "server.ts"], {
  cwd: resolve("instructor"),
  stdout: "pipe",
  env: {
    ...process.env,
    CLASS_WORKER: fixture.url.href,
    CLASS_SLIDES: "https://example.org/slides/",
    PRESENTER_TOKEN: secret,
  },
});
const browser = await chromium.launch();
try {
  const output = new TextDecoder()
    .decode((await proc.stdout.getReader().read()).value)
    .trim();
  const page = await browser.newPage({
    viewport: { width: 1200, height: 960 },
  });
  page.setDefaultTimeout(4000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://127.0.0.1:4317/");
  await page.locator("input[name=pass]").fill(output.split(" ").at(-1)!);
  await page.getByText("Open dashboard").click();

  await page.getByText("75.0% hit rate").waitFor();
  await page.getByText("Choosing a model").waitFor();
  await page.getByText(/31 \(62%\)/).waitFor();
  assert.ok(!(await page.content()).includes(secret));
  assert.ok(
    await page
      .locator("img")
      .evaluate((i) => (i as HTMLImageElement).naturalWidth > 0),
  );
  await page.screenshot({ path: ".tmp/presenter.png", fullPage: true });
  const [projection] = await Promise.all([
    page.waitForEvent("popup"),
    page.getByText("Open projector").click(),
  ]);
  await projection.getByText(/31 \(62%\)/).waitFor({ timeout: 4000 });
  assert.equal(await projection.locator("#cache").isVisible(), false);
  assert.equal(await projection.locator("#create").isVisible(), false);
  assert.deepEqual(errors, []);
  console.log("Dashboard, local proxy, QR image and projector passed.");
} finally {
  proc.kill();
  fixture.stop(true);
  await browser.close();
}

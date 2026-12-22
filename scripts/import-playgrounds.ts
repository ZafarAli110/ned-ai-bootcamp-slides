// Snapshot only the course's static labs. Build and browsing need no sibling checkout.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
const base = resolve(process.argv[2] ?? "../ned-ai-bootcamp", "playground");
for (const kind of ["ml", "dl"]) {
  const target = resolve("assets/playground", kind);
  mkdirSync(target, { recursive: true });
  for (const file of [
    "app.js",
    "index.html",
    "style.css",
    "examples.js",
    ...(kind === "ml" ? ["day1.js", "day2.js", "delivery.html"] : []),
  ]) {
    const source = resolve(base, kind, file);
    const dest = resolve(target, file);
    if (file === "app.js")
      writeFileSync(
        dest,
        readFileSync(source, "utf8").replaceAll(
          "../../week",
          "https://github.com/ZafarAli110/ned-ai-bootcamp/blob/main/week",
        ),
      );
    else copyFileSync(source, dest);
  }
}
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(
    pathToFileURL(resolve("assets/playground/ml/index.html")).href,
  );
  const records = await page.evaluate(
    `topics.flatMap(t=>t.steps.map((s,i)=>({route:url(t,i),name:s.name,title:s.title,context:s.context,explain:s.explain,task:s.task})))`,
  );
  const clean = await page.evaluate(
    (items: Record<string, string>[]) =>
      items.map((item) => {
        const doc = new DOMParser();
        return Object.fromEntries(
          Object.entries(item).map(([k, v]) => [
            k,
            doc.parseFromString(v, "text/html").body.textContent?.trim(),
          ]),
        );
      }),
    records as Record<string, string>[],
  );
  writeFileSync("src/guide/labs.json", JSON.stringify(clean, null, 2) + "\n");
  console.log(clean.map((c) => c.route + " " + c.name).join(", "));
} finally {
  await browser.close();
}

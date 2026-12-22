// Build only from reviewed, published course material. No student queries.
import {
  courseEntries as allEntries,
  embeddingModel,
  passageId,
  passageText,
  validVector,
} from "../src/rest-clients/retrieval/course-corpus";
import { mkdirSync } from "node:fs";
const account = process.env.CLOUDFLARE_ACCOUNT_ID;
const token = process.env.CLOUDFLARE_API_TOKEN;
if (!token || !account) throw new Error("Missing Cloudflare credentials");
const courseEntries = process.argv.includes("--projects")
  ? allEntries.filter((entry) => entry.path.includes("#L"))
  : allEntries;
const ids = new Set(courseEntries.map(passageId));
if (ids.size !== courseEntries.length || ids.size > 1000)
  throw new Error("Duplicate passages or indexing budget exceeded");
mkdirSync(".wrangler", { recursive: true });
const file = Bun.file(".wrangler/course.ndjson");
const rows: string[] = [];
const batch = 24;
for (let i = 0; i < courseEntries.length; i += batch) {
  const entries = courseEntries.slice(i, i + batch);
  const res = await fetch(
    "https://api.cloudflare.com/client/v4/accounts/" +
      account +
      "/ai/run/" +
      embeddingModel,
    {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text: entries.map(passageText) }),
      signal: AbortSignal.timeout(45000),
    },
  );
  if (!res.ok) throw new Error("Embedding batch failed: " + res.status);
  const { result } = (await res.json()) as { result: { data: unknown[] } };
  if (result.data.length !== entries.length)
    throw new Error("Incomplete embedding batch");
  entries.forEach((entry, j) => {
    const values = result.data[j];
    if (!validVector(values)) throw new Error("Invalid embedding");
    rows.push(JSON.stringify({ id: passageId(entry), values }));
  });
  console.log(rows.length, "of", ids.size);
}
await Bun.write(file, rows.join("\n") + "\n");

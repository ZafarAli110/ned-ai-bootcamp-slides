// Run against the free account with synthetic classroom questions only.
import { BgeRepoRetrieverClient } from "../src/rest-clients/retrieval/bge-repo-retriever.client";
import {
  semanticMatches,
  type CourseVectors,
} from "../src/rest-clients/retrieval/vector-search";
import type { WorkersAiBindingLike } from "../src/settings/tutor.settings";
const token = process.env.CLOUDFLARE_API_TOKEN;
const account = process.env.CLOUDFLARE_ACCOUNT_ID;
if (!token || !account) throw new Error("Missing Cloudflare credentials");
async function post(path: string, input: unknown) {
  const res = await fetch(
    "https://api.cloudflare.com/client/v4/accounts/" + account + path,
    {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(30000),
    },
  );
  if (!res.ok) throw new Error(path + " HTTP " + res.status);
  const body = (await res.json()) as { result: unknown };
  return body.result;
}
const questions: [string, RegExp][] = [
  ["Explain neural networks", /guide\/What is a neural network/i],
  [
    "Why does my model memorise training examples but perform poorly on new data?",
    /overfit|generaliz/i,
  ],
  [
    "How can I fill blank cells with typical values in pandas?",
    /missing|fillna|imput/i,
  ],
  [
    "Why must I exclude the actual delivery duration at checkout?",
    /leakage|which delivery estimate|actual prep time/i,
  ],
  [
    "How do I compare two arrows by direction instead of length?",
    /cosine|vector-math-basics/i,
  ],
  ["What does train_test_split do?", /split|train_test_split/i],
];
let hits = 0;
for (const [query, pattern] of questions) {
  // REST from a laptop can exceed Worker binding deadlines. Reuse the same
  // live embedding and nearest neighbors for the report and fusion step.
  const memo = new Map<string, Promise<unknown>>();
  const once = (path: string, input: unknown) => {
    const key = path + JSON.stringify(input);
    if (!memo.has(key)) memo.set(key, post(path, input));
    return memo.get(key)!;
  };
  const ai: WorkersAiBindingLike = {
    run: (name, input) => once("/ai/run/" + name, input),
  };
  const index: CourseVectors = {
    query: async (vector, opts) =>
      (await once("/vectorize/v2/indexes/ned-slides-course-v1/query", {
        vector,
        ...opts,
      })) as Awaited<ReturnType<CourseVectors["query"]>>,
  };
  const dense = await semanticMatches(ai, index, query);
  const results = await new BgeRepoRetrieverClient(
    ai,
    null,
    13,
    index,
  ).retrieveAsync(query);
  const hit = results.some((m) =>
    pattern.test(m.path + " " + m.title + " " + m.snippet),
  );
  if (hit) hits++;
  console.log(query, {
    hit,
    semantic: dense.slice(0, 2).map((m) => [m.path, m.score]),
    hybrid: results.map((m) => m.path),
  });
  if (!dense.length) throw new Error("No semantic results");
}
console.log("Relevant passage in top four:", hits, "of", questions.length);
if (hits !== questions.length) process.exitCode = 1;

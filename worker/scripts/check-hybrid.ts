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
const questions: { query: string; pattern: RegExp; deepDive?: boolean }[] = [
  {
    query: "Explain neural networks",
    pattern: /guide\/What is a neural network/i,
  },
  {
    query:
      "Why does my model memorise training examples but perform poorly on new data?",
    pattern: /overfit|generaliz/i,
  },
  {
    query: "How can I fill blank cells with typical values in pandas?",
    pattern: /missing|fillna|imput/i,
  },
  {
    query: "Why must I exclude the actual delivery duration at checkout?",
    pattern: /leakage|which delivery estimate|actual prep time/i,
  },
  {
    query: "How do I compare two arrows by direction instead of length?",
    pattern: /cosine|vector-math-basics/i,
  },
  {
    query: "What does train_test_split do?",
    pattern: /split|train_test_split/i,
  },
  {
    query: "What is the difference between INNER JOIN and LEFT JOIN?",
    pattern: /join|sql/i,
  },
  {
    query: "When should I use WHERE vs HAVING in SQL?",
    pattern: /having|where/i,
  },
  {
    query: "How does a confusion matrix measure precision and recall?",
    pattern: /precision|recall|confusion/i,
  },
  {
    query:
      "What is the difference between linear regression and logistic regression?",
    pattern: /logistic|linear|regression/i,
  },
  {
    query: "How do decision trees avoid overfitting in a random forest?",
    pattern: /tree|forest/i,
  },
  {
    query: "Why must we scale features before K-Means clustering?",
    pattern: /kmeans|k-means|cluster|scale/i,
  },
  {
    query: "What does a ReLU activation function do?",
    pattern: /relu|activation/i,
  },
  {
    query: "How does backpropagation compute gradients?",
    pattern: /backprop|gradient/i,
  },
  {
    query: "What is attention in a Transformer?",
    pattern: /attention|transformer/i,
  },
  { query: "How does tokenization split text for an LLM?", pattern: /token/i },
  { query: "What is a CNN convolution filter?", pattern: /cnn|convol/i },
  {
    query: "Deep dive: backpropagation intuition and 3Blue1Brown video",
    pattern: /^deep-dive\/backpropagation/i,
    deepDive: true,
  },
  {
    query: "Go deeper on attention in transformers with curated resources",
    pattern: /^deep-dive\/attention-transformers/i,
    deepDive: true,
  },
  {
    query: "Deep dive into data leakage and scikit-learn pitfalls",
    pattern: /^deep-dive\/data-leakage/i,
    deepDive: true,
  },
  {
    query: "How does Pydantic validate structured JSON outputs from an LLM?",
    pattern: /pydantic|structured|ticket|json|schema/i,
  },
  {
    query: "Which files do I edit in the SupportIQ starter project?",
    pattern: /supportiq|schemas\.py|llm_service/i,
  },
];
let hits = 0;
for (const { query, pattern, deepDive } of questions) {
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
  ).retrieveAsync(query, 4, { includeDeepDive: deepDive });
  const hit = results.some((m) =>
    pattern.test(m.path + " " + m.title + " " + m.snippet),
  );
  if (hit) hits++;
  console.log(query, {
    hit,
    deepDive: Boolean(deepDive),
    semantic: dense.slice(0, 2).map((m) => [m.path, m.score]),
    hybrid: results.map((m) => m.path),
  });
  if (!dense.length) throw new Error("No semantic results");
}
const recall = ((hits / questions.length) * 100).toFixed(1);
console.log(`Recall@4: ${hits}/${questions.length} (${recall}%)`);
if (hits !== questions.length) process.exitCode = 1;

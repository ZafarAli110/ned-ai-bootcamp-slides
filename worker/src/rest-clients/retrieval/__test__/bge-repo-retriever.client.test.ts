import { describe, expect, test } from "bun:test";
import { BgeRepoRetrieverClient } from "#rest-clients/retrieval/bge-repo-retriever.client";

describe("BgeRepoRetrieverClient", () => {
  test("reranks lexical candidates using BGE { id, score } and filters < 0.15 noise", async () => {
    const retriever = new BgeRepoRetrieverClient(
      {
        run: async () => ({
          response: [
            { id: 0, score: 0.05 },
            { id: 1, score: 0.88 },
          ],
        }),
      },
      "gw",
    );
    const results = await retriever.retrieveAsync(
      "PyTorch backprop zero_grad",
      2,
    );
    expect(results).toHaveLength(1);
    expect(results[0]?.score).toBe(0.88);
  });

  test("falls back gracefully to lexical top-2 when BGE throws", async () => {
    const retriever = new BgeRepoRetrieverClient(
      {
        run: async () => {
          throw new Error("reranker down");
        },
      },
      "gw",
    );
    const results = await retriever.retrieveAsync(
      "PyTorch backprop zero_grad",
      2,
    );
    expect(results.length).toBeGreaterThan(0);
    expect(results.length).toBeLessThanOrEqual(2);
  });

  test("retrieves cross-module slides and curriculum entries", async () => {
    const retriever = new BgeRepoRetrieverClient(null, null);
    const cosine = await retriever.retrieveAsync("cosine similarity", 4);
    expect(
      cosine.some(
        (m) =>
          m.path.startsWith("slides/module-02-") ||
          m.path.startsWith("slides/module-05-"),
      ),
    ).toBe(true);
    const rag = await retriever.retrieveAsync("Module 6 RAG retrieval", 4);
    expect(rag.some((m) => m.path === "curriculum/module-06")).toBe(true);
  });

  test("filters weak week1 boilerplate matches on data leakage follow-ups", async () => {
    const retriever = new BgeRepoRetrieverClient(null, null);
    const results = await retriever.retrieveAsync(
      "What is data leakage? explain more please",
      4,
    );
    expect(
      results.some((m) => m.path.includes("01_variables_and_types.py")),
    ).toBe(false);
    expect(
      results.some((m) => m.path.includes("13_oop_and_persistence.py")),
    ).toBe(false);
  });

  test("excludes deep-dive passages by default and keeps course first when enabled", async () => {
    const retriever = new BgeRepoRetrieverClient(null, null);
    const defaultResults = await retriever.retrieveAsync(
      "backpropagation gradient descent",
      4,
    );
    expect(defaultResults.some((m) => m.path.startsWith("deep-dive/"))).toBe(
      false,
    );
    const deepResults = await retriever.retrieveAsync(
      "deep dive backpropagation gradient descent",
      4,
      { includeDeepDive: true },
    );
    expect(deepResults.some((m) => m.path.startsWith("deep-dive/"))).toBe(true);
    expect(deepResults[0]?.collection).not.toBe("deep_dive");
  });

  test("falls back to strong semantic matches when reranker filters everything out", async () => {
    const { courseEntries, dimensions, embeddingModel, passageId } =
      await import("#rest-clients/retrieval/course-corpus");
    const tokenSlide = courseEntries.find(
      (e) => e.path === "slides/module-04-day-2#tokens",
    )!;
    const retriever = new BgeRepoRetrieverClient(
      {
        run: async (model) =>
          model === embeddingModel
            ? { data: [Array(dimensions).fill(0.01)] }
            : { response: [{ id: 0, score: 0.05 }] },
      },
      null,
      13,
      {
        query: async () => ({
          matches: [{ id: passageId(tokenSlide), score: 0.72 }],
        }),
      },
    );
    const results = await retriever.retrieveAsync("zzzz unmatched phrasing", 4);
    expect(
      results.some((m) => m.path === "slides/module-04-day-2#tokens"),
    ).toBe(true);
  });
});

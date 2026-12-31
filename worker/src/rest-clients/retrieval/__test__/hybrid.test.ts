import { expect, test } from "bun:test";
import { BgeRepoRetrieverClient } from "../bge-repo-retriever.client";
import {
  courseEntries,
  passageId,
  dimensions,
  embeddingModel,
} from "../course-corpus";
import { fuse, semanticMatches } from "../vector-search";

const entry = courseEntries.find(
  (e) => e.path === "guide/What is overfitting?",
)!;
const id = passageId(entry);
const vector = Array(dimensions).fill(0.01);
const index = {
  query: async () => ({
    matches: [
      { id: "stale", score: 1 },
      { id, score: 0.91 },
    ],
  }),
};

test("semantic-only evidence is retrieved from a known course ID and reranked", async () => {
  const models: string[] = [];
  const search = new BgeRepoRetrieverClient(
    {
      run: async (model) => {
        models.push(model);
        return model === embeddingModel
          ? { data: [vector] }
          : { response: [{ id: 0, score: 0.92 }] };
      },
    },
    null,
    3,
    index,
  );
  const found = await search.retrieveAsync("zzzz");
  expect(models).toEqual([embeddingModel, "@cf/baai/bge-reranker-base"]);
  expect(found.map((x) => x.path)).toEqual([entry.path]);
  expect(found[0]?.snippet).toBe(entry.snippet);
});
test("malformed embeddings, stale identifiers and weak neighbors do not become evidence", async () => {
  const weak = {
    query: async () => ({
      matches: [
        { id: "unknown", score: 1 },
        { id, score: 0.2 },
      ],
    }),
  };
  for (const values of [vector, [1], Array(dimensions).fill(NaN)]) {
    expect(
      await semanticMatches(
        { run: async () => ({ data: [values] }) },
        weak,
        "quiz",
      ),
    ).toEqual([]);
  }
  expect(new Set(courseEntries.map(passageId)).size).toBe(courseEntries.length);
  expect(
    courseEntries.some((x) => /instructor-solutions|roster/.test(x.path)),
  ).toBe(false);
  expect(
    courseEntries.some((x) => x.path.startsWith("slides/module-04-day-2#")),
  ).toBe(true);
  expect(courseEntries.some((x) => x.path.startsWith("week4/"))).toBe(true);
  expect(
    courseEntries.some((x) => x.path.startsWith("slides/module-05-day-1#")),
  ).toBe(true);
  expect(
    courseEntries.some((x) => x.path.startsWith("slides/module-05-day-2#")),
  ).toBe(true);
  expect(courseEntries.some((x) => x.path.startsWith("week5/"))).toBe(true);
});
test("a vector outage and unavailable reranker preserve exact keyword retrieval", async () => {
  const down = {
    query: async () => {
      throw new Error("unavailable");
    },
  };
  const search = new BgeRepoRetrieverClient(
    {
      run: async (name) => {
        if (name !== embeddingModel) throw new Error("offline");
        return { data: [vector] };
      },
    },
    null,
    3,
    down,
  );
  expect((await search.retrieveAsync("neural networks"))[0]?.path).toBe(
    "guide/What is a neural network?",
  );
});
const match = (path: string) => ({ ...entry, path, score: 1 });
test("reciprocal ranks reward agreement without double counting", () => {
  expect(
    fuse(
      [match("first"), match("both")],
      [match("second"), match("both"), match("second")],
    ).map((x) => x.path),
  ).toEqual(["both", "first", "second"]);
});

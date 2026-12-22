import type { WorkersAiBindingLike } from "#settings/tutor.settings";
import type { RepoMatch } from "#business-logic-abstractions/rest-clients/repo-retriever.interface";
import {
  courseEntries,
  embeddingModel,
  passageId,
  validVector,
} from "./course-corpus";

export interface CourseVectors {
  query(
    vector: number[],
    options: { topK: number },
  ): Promise<{ matches: { id: string; score: number }[] }>;
}

const byId = new Map(courseEntries.map((e) => [passageId(e), e]));

export async function semanticMatches(
  ai: WorkersAiBindingLike,
  index: CourseVectors,
  query: string,
): Promise<RepoMatch[]> {
  const result = (await ai.run(embeddingModel, {
    text: [query.trim().slice(0, 1000)],
  })) as { data?: unknown[] };
  const vector = result?.data?.[0];
  if (!validVector(vector)) return [];
  const response = await index.query(vector, { topK: 10 });
  return response.matches.flatMap(({ id, score }) => {
    const entry = byId.get(id);
    return entry && Number.isFinite(score) && score >= 0.65
      ? [{ ...entry, score }]
      : [];
  });
}

// Reciprocal rank fusion avoids comparing keyword scores to cosine similarity.
// A passage returned by both methods receives two votes.
export function fuse(lexical: RepoMatch[], semantic: RepoMatch[]): RepoMatch[] {
  const votes = new Map<string, { match: RepoMatch; rank: number }>();
  for (const list of [lexical, semantic]) {
    const seen = new Set<string>();
    list.forEach((match, i) => {
      if (seen.has(match.path)) return;
      seen.add(match.path);
      const vote = votes.get(match.path) ?? { match, rank: 0 };
      vote.rank += 1 / (10 + i);
      votes.set(match.path, vote);
    });
  }
  return [...votes.values()]
    .toSorted((a, b) => b.rank - a.rank)
    .map((v) => v.match);
}

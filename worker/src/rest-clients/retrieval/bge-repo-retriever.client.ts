import type {
  CorpusCollection,
  IRepoRetriever,
  RepoMatch,
  RetrieveOptions,
} from "#business-logic-abstractions/rest-clients/repo-retriever.interface";
import type { WorkersAiBindingLike } from "#settings/tutor.settings";
import { courseEntries } from "./course-corpus";
import { fuse, semanticMatches, type CourseVectors } from "./vector-search";
import { REPO_INDEX } from "../../repo-index";
import { SLIDES_INDEX } from "../../slides-index";

export const REPO_RERANKER_MODEL = "@cf/baai/bge-reranker-base";
const RERANK_TIMEOUT_MS = 3000;
const MIN_RERANK_SCORE = 0.15;
const MIN_LEXICAL_SCORE = 3;

const STOPWORDS = new Set([
  "the",
  "and",
  "for",
  "that",
  "this",
  "with",
  "from",
  "what",
  "how",
  "why",
  "when",
  "where",
  "can",
  "does",
  "are",
  "you",
  "your",
  "about",
  "into",
  "just",
  "more",
  "like",
  "give",
  "show",
  "explain",
  "slide",
  "here",
  "one",
  "two",
  "use",
  "using",
  "used",
  "walk",
  "through",
  "simple",
  "simply",
  "common",
  "mistake",
  "beginner",
  "step",
  "code",
  "please",
  "data",
  "time",
  "computer",
  "learn",
  "learns",
  "from",
  "its",
  "mistakes",
  "complete",
  "visuals",
  "diagram",
  "regarding",
  "asked",
  "again",
  "example",
  "explanation",
  "model",
  "models",
  "type",
  "types",
  "value",
  "values",
  "tell",
  "need",
  "want",
  "good",
  "best",
  "work",
  "real",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9_]+/)
    .filter((tok) => tok.length >= 2 && !STOPWORDS.has(tok));
}

// Sparse document vectors stay in the Worker. Expand common beginner phrases
// before ranking, then let BGE score meaning across both kinds of material.
const aliases: [RegExp, string][] = [
  [
    /\b(neural networks?|deep learning|neurons?|ann|mlp)\b/i,
    "neural network neuron deep learning relu",
  ],
  [
    /\b(learn\w* from (?:its |their )?(?:mistakes|errors)|backprop\w*|adjust\w* (?:the )?weights)\b/i,
    "backpropagation gradient descent loss weights",
  ],
  [
    /\b(peek\w* (?:at |into )?(?:the )?future|answer key|leakage|actual .{1,50}at checkout)\b/i,
    "leakage checkout prediction",
  ],
  [
    /\b(missing (?:values|rows|data)|fill blanks|imputation)\b/i,
    "imputer missing fillna",
  ],
  [/\b(rag|retrieval augmented generation)\b/i, "rag retrieval embedding"],
  [
    /\b(too well on training|memori[sz]\w*|overfit\w*)\b/i,
    "overfitting validation training",
  ],
];
function terms(text: string) {
  return new Set(
    tokenize(text).map((t) =>
      t.replace(
        /^(neuron|network|weight|embedding|tensor|vector|feature|token)s$/,
        "$1",
      ),
    ),
  );
}

function makeSearch(
  entries: readonly (Pick<
    (typeof REPO_INDEX)[number],
    "path" | "title" | "snippet"
  > & { collection?: CorpusCollection })[],
) {
  const frequencies = new Map<string, number>();
  const documents = entries
    .filter((e) => !e.path.includes("instructor-solutions"))
    .map((entry) => {
      const title = terms(entry.title + " " + entry.path.replaceAll("_", " "));
      const words = terms(
        entry.snippet +
          " " +
          entry.title +
          " " +
          entry.path.replaceAll("_", " "),
      );
      for (const word of words)
        frequencies.set(word, (frequencies.get(word) ?? 0) + 1);
      return { entry, title, words, passage: terms(entry.snippet) };
    });
  return (query: string, limit = 8): RepoMatch[] => {
    const module = query
      .match(/\b(?:module|mod|week|m)\s*0?([1-9]|1[0-3])\b/i)?.[1]
      ?.padStart(2, "0");
    const original = terms(query);
    const expansion = terms(
      aliases
        .filter(([re]) => re.test(query))
        .map(([, s]) => s)
        .join(" "),
    );
    const weighted = [...new Set([...original, ...expansion])]
      .filter((word) => frequencies.has(word))
      .map((word) => ({
        word,
        weight:
          Math.log(1 + documents.length / (frequencies.get(word) ?? 1)) *
          (original.has(word) ? 1 : 0.55),
      }));
    const results: RepoMatch[] = [];
    for (const { entry, title, words, passage } of documents) {
      const targeted =
        module &&
        (entry.path.includes("module-" + module) ||
          entry.path.startsWith("week" + Number(module) + "/"));
      let score = 0;
      let hits = 0;
      for (const { word, weight } of weighted) {
        if (words.has(word)) {
          hits++;
          score += weight * (title.has(word) ? 2 : 1);
          if (passage.has(word) && original.has(word)) score += weight * 1.5;
        }
      }
      if (targeted) score += entry.path.startsWith("curriculum/") ? 12 : 4;
      if (
        !targeted &&
        (score < MIN_LEXICAL_SCORE || (weighted.length >= 3 && hits < 2))
      )
        continue;
      if (
        entry.path.startsWith("guide/") &&
        original.size > 0 &&
        [...original].every((word) => title.has(word))
      )
        score *= 1.4;
      // Prefer concept slides over incidental terms in a code excerpt.
      if (
        entry.path.includes("#L") &&
        !/project|lab|assignment|\.py|\w+_\w+|starter/i.test(query)
      )
        score *= 0.55;
      if (entry.path.endsWith("#cover") && !targeted) score *= 0.65;
      if (/next weekend|next week we/i.test(entry.snippet)) score *= 0.2;
      results.push({ ...entry, score });
    }
    results.sort((a, b) => Number(b.score) - Number(a.score));
    const cutoff = (results[0]?.score ?? 0) * 0.38;
    return results.filter((m) => Number(m.score) >= cutoff).slice(0, limit);
  };
}
export const findLexicalSlideMatches = makeSearch(SLIDES_INDEX);
export const findLexicalRepoFiles = makeSearch(REPO_INDEX);
const searchCourse = makeSearch(courseEntries);

interface RerankItem {
  id?: number;
  index?: number;
  score?: number;
}

export class BgeRepoRetrieverClient implements IRepoRetriever {
  private readonly _ai: WorkersAiBindingLike | null;
  private readonly _gatewayId: string | null;

  private readonly publishedModules: number;
  public constructor(
    ai: WorkersAiBindingLike | null,
    gatewayId: string | null,
    publishedModules = 13,
    private readonly vectors: CourseVectors | null = null,
  ) {
    this.publishedModules = publishedModules;
    this._ai = ai;
    this._gatewayId = gatewayId;
  }

  public async retrieveAsync(
    query: string,
    limit = 4,
    options?: RetrieveOptions,
  ): Promise<RepoMatch[]> {
    const includeDeepDive = options?.includeDeepDive === true;
    const allowed = (entry: RepoMatch) => {
      if (!includeDeepDive && entry.collection === "deep_dive") return false;
      const slide = entry.path.match(/^slides\/module-(\d+)/);
      return !slide || Number(slide[1]) <= this.publishedModules;
    };
    const prioritize = (
      items: RepoMatch[],
      pool: RepoMatch[] = [],
    ): RepoMatch[] => {
      if (!includeDeepDive) return items.slice(0, limit);
      const courseAndPractical = items.filter(
        (m) => m.collection !== "deep_dive",
      );
      const deep = items.filter((m) => m.collection === "deep_dive");
      const anchor =
        courseAndPractical[0] ?? pool.find((m) => m.collection !== "deep_dive");
      if (!anchor || !deep.length) {
        return items.slice(0, limit);
      }
      // Keep authoritative course material first, then enrich with up to 2 deep-dive entries.
      const deepSlots = Math.min(2, deep.length, Math.max(1, limit - 1));
      const chosenDeep = deep.slice(0, deepSlots);
      const restSource = courseAndPractical.length
        ? courseAndPractical.slice(1)
        : [];
      const rest = restSource.slice(
        0,
        Math.max(0, limit - 1 - chosenDeep.length),
      );
      return [anchor, ...chosenDeep, ...rest].slice(0, limit);
    };
    const lexical = searchCourse(query, 24).filter(allowed);
    // Preserve the original wording for embeddings. Give the cross-encoder
    // course terminology too when a beginner describes a concept indirectly.
    const hints = aliases
      .filter(
        ([re, words]) =>
          re.test(query) &&
          ["overfitting", "leakage", "imputer"].includes(words.split(" ")[0]!),
      )
      .map(([, words]) => words);
    const rerankQuery = [query, ...hints].join(" ");
    let semantic: RepoMatch[] = [];
    if (this.vectors && this._ai && query.trim()) {
      try {
        semantic = (
          await Promise.race([
            semanticMatches(this._ai, this.vectors, query),
            new Promise<RepoMatch[]>((resolve) =>
              setTimeout(() => resolve([]), 3000),
            ),
          ])
        ).filter(allowed);
      } catch {
        /* The bundled search still works during a provider outage. */
      }
    }
    const candidates = fuse(lexical, semantic).slice(0, 10);
    // Never treat a weak semantic neighbor alone as evidence during outages.
    const fallback = prioritize(lexical);
    if (
      !candidates.length ||
      (candidates.length === 1 && lexical.length) ||
      !this._ai
    ) {
      return fallback;
    }

    try {
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(
          () => reject(new Error("rerank_timeout")),
          RERANK_TIMEOUT_MS,
        );
      });
      const aiOptions =
        this._gatewayId !== null
          ? { gateway: { id: this._gatewayId } }
          : undefined;
      const aiPromise = this._ai.run(
        REPO_RERANKER_MODEL,
        {
          query: rerankQuery,
          contexts: candidates.map((candidate) => ({
            text: `${candidate.path} - ${candidate.title}: ${candidate.snippet}`,
          })),
          top_k: Math.min(4, candidates.length),
        },
        aiOptions,
      );
      const raw = (await Promise.race([aiPromise, timeoutPromise])) as {
        response?: RerankItem[];
      };
      const items = Array.isArray(raw?.response) ? raw.response : null;
      if (!items) {
        return fallback;
      }

      const reranked = items
        .map((item) => {
          const idx = typeof item.id === "number" ? item.id : item.index;
          const score = typeof item.score === "number" ? item.score : 0;
          if (idx === undefined || idx < 0 || idx >= candidates.length) {
            return null;
          }
          const candidate = candidates[idx];
          if (!candidate) {
            return null;
          }
          return { match: { ...candidate, score }, score };
        })
        .filter(
          (
            entry,
          ): entry is { match: RepoMatch & { score: number }; score: number } =>
            entry !== null && entry.score >= MIN_RERANK_SCORE,
        )
        .toSorted((a, b) => b.score - a.score)
        .map((entry) => entry.match);

      if (!reranked.length) {
        const strongSemantic = semantic.filter((m) => (m.score ?? 0) >= 0.7);
        const recovered = fuse(lexical, strongSemantic);
        return prioritize(recovered, candidates);
      }

      return prioritize(reranked, candidates);
    } catch {
      return fallback;
    }
  }
}

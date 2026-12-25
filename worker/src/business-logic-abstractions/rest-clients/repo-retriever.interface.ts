export type CorpusCollection = "course" | "deep_dive" | "practical";

export interface RepoMatch {
  path: string;
  title: string;
  snippet: string;
  score: number | null;
  collection?: CorpusCollection;
}

export interface RetrieveOptions {
  includeDeepDive?: boolean;
}

export interface IRepoRetriever {
  retrieveAsync(
    query: string,
    limit?: number,
    options?: RetrieveOptions,
  ): Promise<RepoMatch[]>;
}

export const REPO_RETRIEVER = Symbol("IRepoRetriever");

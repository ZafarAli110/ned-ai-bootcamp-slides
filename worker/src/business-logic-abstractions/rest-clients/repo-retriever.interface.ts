export interface RepoMatch {
  path: string;
  title: string;
  snippet: string;
  score: number | null;
}

export interface IRepoRetriever {
  retrieveAsync(query: string, limit?: number): Promise<RepoMatch[]>;
}

export const REPO_RETRIEVER = Symbol("IRepoRetriever");

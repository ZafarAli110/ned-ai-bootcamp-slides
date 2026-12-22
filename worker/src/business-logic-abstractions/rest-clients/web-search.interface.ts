export interface IWebSearchClient {
  searchAsync(query: string): Promise<string>;
}

export const WEB_SEARCH_CLIENT = Symbol("IWebSearchClient");

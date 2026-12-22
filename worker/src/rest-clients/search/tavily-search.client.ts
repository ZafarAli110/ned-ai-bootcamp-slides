import type { IWebSearchClient } from "#business-logic-abstractions/rest-clients/web-search.interface";

export class TavilySearchClient implements IWebSearchClient {
  private readonly _apiKey: string | null;

  public constructor(apiKey: string | null) {
    this._apiKey = apiKey;
  }

  public async searchAsync(query: string): Promise<string> {
    if (this._apiKey === null) {
      return "";
    }
    try {
      const res = await fetch("https://api.tavily.com/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_key: this._apiKey,
          query,
          max_results: 3,
          search_depth: "basic",
        }),
      });
      if (!res.ok) {
        return "";
      }
      const data = (await res.json()) as {
        results?: Array<{ title?: string; content?: string; url?: string }>;
      };
      return (data.results ?? [])
        .slice(0, 3)
        .map(
          (item) =>
            `- ${item.title ?? "Result"}: ${(item.content ?? "").slice(0, 220)} (${item.url ?? ""})`,
        )
        .join("\n");
    } catch {
      return "";
    }
  }
}

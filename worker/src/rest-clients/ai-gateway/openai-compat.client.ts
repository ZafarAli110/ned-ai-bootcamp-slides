import { outputCount } from "./output-count";
import type {
  ChatMessage,
  IAiProviderSlot,
  ProviderResult,
} from "#business-logic-abstractions/rest-clients/ai-provider.interface";
import type { ProviderName } from "#dto/tutor/tutor-ask-response.dto";
import {
  buildProviderEndpoint,
  gatewayHeaders,
  type GatewayConfig,
} from "./gateway-urls";
import { extractText } from "./response-text";

// Servers can return seconds or an HTTP date. The class ledger applies
// a one-minute minimum and skips this provider until the deadline.
function retrySeconds(headers: Headers): number {
  const value = headers.get("retry-after")?.trim();
  if (!value) return 0;
  if (/^\d+$/.test(value)) return Number(value);
  const deadline = Date.parse(value);
  return Number.isFinite(deadline)
    ? Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
    : 0;
}

export interface OpenAiCompatClientConfig {
  readonly provider: ProviderName;
  readonly gatewaySlug: "groq" | "openrouter" | "nvidia" | "mistral" | "github";
  readonly directEndpoint: string;
  readonly gatewayPath: string | null;
  readonly apiKey: string;
  readonly model: string;
  readonly gateway: GatewayConfig;
  readonly extraHeaders?: Record<string, string>;
  readonly extraBody?: Record<string, unknown>;
}

export class OpenAiCompatClient implements IAiProviderSlot {
  public readonly provider: ProviderName;
  public readonly model: string;
  private readonly _cfg: OpenAiCompatClientConfig;

  public constructor(cfg: OpenAiCompatClientConfig) {
    this.provider = cfg.provider;
    this.model = cfg.model;
    this._cfg = cfg;
  }

  public async runAsync(
    messages: ChatMessage[],
    maxTokens: number,
    timeoutMs?: number,
  ): Promise<ProviderResult> {
    const url = buildProviderEndpoint(
      this._cfg.gatewaySlug,
      this._cfg.directEndpoint,
      this._cfg.gatewayPath,
      this._cfg.gateway,
    );
    const baseTimeout = this.provider === "openrouter" ? 25000 : 10000;
    const effectiveTimeout = Math.max(
      1000,
      Math.min(baseTimeout, timeoutMs ?? baseTimeout),
    );
    const res = await fetch(url, {
      method: "POST",
      signal: AbortSignal.timeout(effectiveTimeout),
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this._cfg.apiKey}`,
        ...this._cfg.extraHeaders,
        ...gatewayHeaders(this._cfg.gateway),
      },
      body: JSON.stringify({
        model: this._cfg.model,
        messages,
        max_tokens: maxTokens,
        ...this._cfg.extraBody,
      }),
    });
    if (!res.ok) {
      const bodyText = await res.text().catch(() => "");
      const statusLabel =
        res.status === 429 ? "429 rate limit" : `HTTP ${res.status}`;
      throw Object.assign(
        new Error(`${statusLabel}: ${bodyText.slice(0, 180)}`),
        { retrySeconds: retrySeconds(res.headers) },
      );
    }
    const data = (await res.json()) as { model?: string };
    return {
      outputTokens: outputCount(data),
      outputLimit: maxTokens,
      answer: extractText(data),
      model:
        typeof data.model === "string" && data.model.trim().length > 0
          ? data.model.trim()
          : this._cfg.model,
    };
  }
}

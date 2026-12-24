import { outputCount } from "./output-count";
import type {
  ChatMessage,
  IAiProviderSlot,
  ProviderResult,
} from "#business-logic-abstractions/rest-clients/ai-provider.interface";
import {
  buildProviderEndpoint,
  gatewayHeaders,
  type GatewayConfig,
} from "./gateway-urls";
import { cleanModelAnswer } from "./response-text";

const GOOGLE_DIRECT_BASE =
  "https://generativelanguage.googleapis.com/v1beta/models";

export class GoogleGemmaClient implements IAiProviderSlot {
  public readonly provider = "google" as const;
  public readonly model: string;
  private readonly _apiKey: string;
  private readonly _gateway: GatewayConfig;

  public constructor(apiKey: string, model: string, gateway: GatewayConfig) {
    this._apiKey = apiKey;
    this.model = model;
    this._gateway = gateway;
  }

  public async runAsync(
    messages: ChatMessage[],
    maxTokens: number,
    timeoutMs?: number,
  ): Promise<ProviderResult> {
    const systemPrompt =
      messages.find((m) => m.role === "system")?.content ?? "";
    const userPrompt = messages.find((m) => m.role === "user")?.content ?? "";
    const url = buildProviderEndpoint(
      "google-ai-studio",
      `${GOOGLE_DIRECT_BASE}/${this.model}:generateContent`,
      `/v1beta/models/${this.model}:generateContent`,
      this._gateway,
    );
    const effectiveTimeout = Math.max(
      1000,
      Math.min(10000, timeoutMs ?? 10000),
    );
    const res = await fetch(url, {
      method: "POST",
      signal: AbortSignal.timeout(effectiveTimeout),
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": this._apiKey,
        ...gatewayHeaders(this._gateway),
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          maxOutputTokens: Math.max(maxTokens, 512),
          ...(this.model.startsWith("gemini-")
            ? { thinkingConfig: { thinkingLevel: "MINIMAL" } }
            : {}),
        },
      }),
    });
    if (!res.ok) {
      const bodyText = await res.text().catch(() => "");
      const statusLabel =
        res.status === 429 ? "429 rate limit" : `HTTP ${res.status}`;
      throw Object.assign(
        new Error(`${statusLabel}: ${bodyText.slice(0, 180)}`),
        { retrySeconds: Number(res.headers.get("retry-after")) },
      );
    }
    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string; thought?: boolean }> };
      }>;
    };
    const parts = data.candidates?.[0]?.content?.parts ?? [];
    const text = parts
      .filter((part) => part.thought !== true && typeof part.text === "string")
      .map((part) => part.text ?? "")
      .join("");
    return {
      outputTokens: outputCount(data),
      outputLimit: Math.max(maxTokens, 512),
      answer: cleanModelAnswer(text),
      model: this.model,
    };
  }
}

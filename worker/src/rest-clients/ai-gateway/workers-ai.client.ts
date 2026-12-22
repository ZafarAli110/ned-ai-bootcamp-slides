import { outputCount } from "./output-count";
import type {
  ChatMessage,
  IAiProviderSlot,
  ProviderResult,
} from "#business-logic-abstractions/rest-clients/ai-provider.interface";
import type { WorkersAiBindingLike } from "#settings/tutor.settings";
import { extractText } from "./response-text";

export class WorkersAiClient implements IAiProviderSlot {
  public readonly provider: "cloudflare" | "local";
  public readonly model: string;
  private readonly _ai: WorkersAiBindingLike;
  private readonly _gatewayId: string | null;

  public constructor(
    ai: WorkersAiBindingLike,
    model: string,
    gatewayId: string | null,
  ) {
    this._ai = ai;
    this.provider = ai.localModel ? "local" : "cloudflare";
    this.model = ai.localModel ?? model;
    this._gatewayId = gatewayId;
  }

  public async runAsync(
    messages: ChatMessage[],
    maxTokens: number,
  ): Promise<ProviderResult> {
    const options =
      this._gatewayId !== null
        ? { gateway: { id: this._gatewayId } }
        : undefined;
    const raw = await this._ai.run(
      this.model,
      {
        messages,
        max_tokens: maxTokens,
        chat_template_kwargs: { enable_thinking: false },
      },
      options,
    );
    return {
      outputTokens: outputCount(raw),
      outputLimit: maxTokens,
      answer: extractText(raw),
      model: this.model,
    };
  }
}

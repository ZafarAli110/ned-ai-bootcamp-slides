import type { ProviderName } from "#dto/tutor/tutor-ask-response.dto";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ProviderResult {
  outputTokens?: number;
  outputLimit?: number;
  answer: string;
  model: string;
}

export interface IAiProviderSlot {
  readonly provider: ProviderName;
  readonly model: string;
  runAsync(
    messages: ChatMessage[],
    maxTokens: number,
    timeoutMs?: number,
  ): Promise<ProviderResult>;
}

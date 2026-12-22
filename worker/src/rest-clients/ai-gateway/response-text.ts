/** Strip Qwen/reasoning `<think>...</think>` blocks so students only see the final answer. */
export function cleanModelAnswer(raw: string): string {
  return raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
}

export function extractText(result: unknown): string {
  if (typeof result === "string") {
    return cleanModelAnswer(result);
  }
  if (result && typeof result === "object") {
    const record = result as Record<string, unknown>;
    if (typeof record.response === "string") {
      return cleanModelAnswer(record.response);
    }
    const choices = record.choices;
    if (Array.isArray(choices) && choices.length > 0) {
      const first = choices[0] as Record<string, unknown>;
      const message = first.message as Record<string, unknown> | undefined;
      if (message && typeof message.content === "string") {
        return cleanModelAnswer(message.content);
      }
    }
  }
  return "";
}

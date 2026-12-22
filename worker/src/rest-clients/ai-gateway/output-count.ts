// Only the selected provider can measure its output. Missing is different from zero.
export function outputCount(value: unknown): number | undefined {
  const data = value as {
    usageMetadata?: { candidatesTokenCount?: number };
    usage?: { completion_tokens?: number; output_tokens?: number };
  };
  const count =
    data?.usageMetadata?.candidatesTokenCount ??
    data?.usage?.completion_tokens ??
    data?.usage?.output_tokens;
  return typeof count === "number" && Number.isSafeInteger(count) && count >= 0
    ? count
    : undefined;
}

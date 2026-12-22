export interface GatewayConfig {
  readonly accountId: string | null;
  readonly gatewayId: string | null;
  readonly aigToken: string | null;
}

export function isExternalGatewayActive(cfg: GatewayConfig): boolean {
  return (
    cfg.accountId !== null && cfg.gatewayId !== null && cfg.aigToken !== null
  );
}

export function gatewayHeaders(cfg: GatewayConfig): Record<string, string> {
  if (!isExternalGatewayActive(cfg) || cfg.aigToken === null) {
    return {};
  }
  return { "cf-aig-authorization": `Bearer ${cfg.aigToken}` };
}

export function buildProviderEndpoint(
  provider:
    | "google-ai-studio"
    | "groq"
    | "openrouter"
    | "nvidia"
    | "mistral"
    | "github",
  directUrl: string,
  gatewayPath: string | null,
  cfg: GatewayConfig,
): string {
  if (gatewayPath !== null && isExternalGatewayActive(cfg)) {
    return `https://gateway.ai.cloudflare.com/v1/${cfg.accountId}/${cfg.gatewayId}/${provider}${gatewayPath}`;
  }
  return directUrl;
}

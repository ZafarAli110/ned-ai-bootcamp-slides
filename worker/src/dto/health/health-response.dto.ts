export interface HealthResponseDto {
  ok: true;
  model: string;
  architecture: "acme-clean-bun-worker";
  aiGateway: {
    enabled: boolean;
    id: string | null;
    externalRoutingEnabled: boolean;
  };
  semanticRouter: string;
  repoReranker: string;
  retrieval: string;
  authRequired: boolean;
  rosterRequired: boolean;
  rosterActiveCount: number;
  pinRequired: boolean;
  adminEnabled: boolean;
  repoFilesIndexed: number;
  webSearchEnabled: boolean;
  dailyStudentLimit: number;
  durableObjectEnabled: boolean;
  fallbackProviders: {
    googleGemma: boolean;
    googleFlashLite: boolean;
    groq: boolean;
    nvidia: boolean;
    openrouter: boolean;
    mistral: boolean;
    githubModels: boolean;
  };
}

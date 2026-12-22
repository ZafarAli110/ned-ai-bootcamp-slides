export interface WorkersAiBindingLike {
  readonly localModel?: string;
  run: (
    model: string,
    input: Record<string, unknown>,
    options?: { gateway?: { id: string } },
  ) => Promise<unknown>;
}

export interface DurableObjectStubLike {
  fetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
}

export interface DurableObjectNamespaceLike {
  idFromName: (name: string) => unknown;
  get: (id: unknown) => DurableObjectStubLike;
}

export interface Env {
  COURSE_VECTORS?: import("../rest-clients/retrieval/vector-search").CourseVectors;
  AI: WorkersAiBindingLike;
  LEARNING_ROOM?: DurableObjectNamespaceLike;
  POLL_ROOM?: DurableObjectNamespaceLike;
  TUTOR_FEEDBACK?: string;
  CACHE_METRICS?: string;
  LEARNING_SYNC?: string;
  LEARNING_ANALYTICS?: string;
  LIVE_POLLS?: string;
  PRESENTER_TOKEN?: string;
  PRESENTER_COHORT?: string;
  TUTOR_GATE?: DurableObjectNamespaceLike;
  MODEL?: string;
  ALLOWED_ORIGINS?: string;
  MAX_TOKENS?: string;
  DAILY_STUDENT_LIMIT?: string;
  GLOBAL_DAILY_LIMIT?: string;
  AI_GATEWAY_ID?: string;
  CF_ACCOUNT_ID?: string;
  CF_AIG_TOKEN?: string;
  CLASS_PIN?: string;
  ADMIN_TOKEN?: string;
  PIN_ADMIN_TOKEN?: string;
  ROSTER_SECRET?: string;
  TAVILY_API_KEY?: string;
  GOOGLE_FREE_PROJECT_CONFIRMED?: string;
  // Private Worker secret. Only include verified adult training opt-ins.
  GOOGLE_TRAINING_STUDENT_KEYS?: string;
  GOOGLE_GEMMA_ENABLED?: string;
  OPENROUTER_FREE_ENABLED?: string;
  GOOGLE_VERIFIED_SUFFIXES?: string;
  GROQ_VERIFIED_SUFFIX?: string;
  PUBLISHED_MODULES?: string;
  GEMINI_API_KEY?: string;
  GROQ_API_KEY?: string;
  NVIDIA_API_KEY?: string;
  NVIDIA_MODEL?: string;
  OPENROUTER_API_KEY?: string;
  MISTRAL_API_KEY?: string;
  GITHUB_MODELS_TOKEN?: string;
}

export interface TutorSettings {
  readonly primaryModel: string;
  readonly allowedOrigins: Set<string>;
  readonly maxTokens: number;
  readonly dailyStudentLimit: number;
  readonly globalDailyLimit: number;
  readonly cacheTtlSeconds: number;
  readonly aiGatewayId: string | null;
  readonly cfAccountId: string | null;
  readonly cfAigToken: string | null;
  readonly staticClassPin: string | null;
  readonly adminToken: string | null;
  readonly rosterSigningSecret: string | null;
  readonly tavilyApiKey: string | null;
  readonly geminiApiKey: string | null;
  readonly groqApiKey: string | null;
  readonly nvidiaApiKey: string | null;
  readonly nvidiaModel: string;
  readonly openrouterApiKey: string | null;
  readonly mistralApiKey: string | null;
  readonly githubModelsToken: string | null;
  readonly durableObjectBound: boolean;
}

const DEFAULT_PRIMARY_MODEL = "@cf/google/gemma-4-26b-a4b-it";
const DEFAULT_NVIDIA_MODEL = "qwen/qwen4-35b-a3b";
const DEFAULT_MAX_TOKENS = 1024;
const DEFAULT_DAILY_STUDENT_LIMIT = 200;
const DEFAULT_GLOBAL_DAILY_LIMIT = 15000;
const CACHE_TTL_SECONDS = 86_400;

function parseClampedInt(
  raw: string | undefined,
  fallback: number,
  min: number,
  max: number,
): number {
  const parsed = Number(raw ?? fallback);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }
  return Math.max(min, Math.min(max, Math.floor(parsed)));
}

function normalizeOptionalSecret(raw: string | undefined): string | null {
  const trimmed = (raw ?? "").trim();
  return trimmed.length > 0 ? trimmed : null;
}

function parseAllowedOrigins(raw: string | undefined): Set<string> {
  return new Set(
    (raw ?? "")
      .split(",")
      .map((entry) => entry.trim())
      .filter((entry) => entry.length > 0),
  );
}

export function parseTutorSettings(env: Env): TutorSettings {
  const adminToken = normalizeOptionalSecret(env.ADMIN_TOKEN);
  const rosterSecret = normalizeOptionalSecret(env.ROSTER_SECRET);
  return {
    primaryModel: env.AI.localModel ?? DEFAULT_PRIMARY_MODEL,
    allowedOrigins: parseAllowedOrigins(env.ALLOWED_ORIGINS),
    maxTokens: parseClampedInt(env.MAX_TOKENS, DEFAULT_MAX_TOKENS, 64, 1536),
    dailyStudentLimit: parseClampedInt(
      env.DAILY_STUDENT_LIMIT,
      DEFAULT_DAILY_STUDENT_LIMIT,
      1,
      500,
    ),
    globalDailyLimit: parseClampedInt(
      env.GLOBAL_DAILY_LIMIT,
      DEFAULT_GLOBAL_DAILY_LIMIT,
      100,
      20_000,
    ),
    cacheTtlSeconds: CACHE_TTL_SECONDS,
    aiGatewayId: normalizeOptionalSecret(env.AI_GATEWAY_ID),
    cfAccountId: normalizeOptionalSecret(env.CF_ACCOUNT_ID),
    cfAigToken: normalizeOptionalSecret(env.CF_AIG_TOKEN),
    staticClassPin: normalizeOptionalSecret(env.CLASS_PIN),
    adminToken,
    rosterSigningSecret: rosterSecret ?? adminToken,
    tavilyApiKey: normalizeOptionalSecret(env.TAVILY_API_KEY),
    geminiApiKey:
      env.GOOGLE_FREE_PROJECT_CONFIRMED === "1" &&
      (!env.GOOGLE_VERIFIED_SUFFIXES ||
        env.GOOGLE_VERIFIED_SUFFIXES.split(",").some(
          (s) => s.length >= 4 && env.GEMINI_API_KEY?.endsWith(s),
        ))
        ? normalizeOptionalSecret(env.GEMINI_API_KEY)
        : null,
    groqApiKey:
      !env.GROQ_VERIFIED_SUFFIX ||
      env.GROQ_API_KEY?.endsWith(env.GROQ_VERIFIED_SUFFIX)
        ? normalizeOptionalSecret(env.GROQ_API_KEY)
        : null,
    nvidiaApiKey: normalizeOptionalSecret(env.NVIDIA_API_KEY),
    nvidiaModel:
      normalizeOptionalSecret(env.NVIDIA_MODEL) ?? DEFAULT_NVIDIA_MODEL,
    openrouterApiKey:
      env.OPENROUTER_FREE_ENABLED === "1"
        ? normalizeOptionalSecret(env.OPENROUTER_API_KEY)
        : null,
    mistralApiKey: normalizeOptionalSecret(env.MISTRAL_API_KEY),
    githubModelsToken: normalizeOptionalSecret(env.GITHUB_MODELS_TOKEN),
    durableObjectBound: env.TUTOR_GATE !== undefined,
  };
}

export type ProviderName =
  | "course"
  | "local"
  | "cloudflare"
  | "google"
  | "groq"
  | "nvidia"
  | "openrouter"
  | "mistral"
  | "github";

export type RouteTier = "easy" | "medium" | "complex";

export type QuestionIntent =
  | "concept"
  | "concept_deep_dive"
  | "code_debug"
  | "math"
  | "homework_fishing"
  | "off_topic";

export type RouterSource =
  "local" | "fast_path" | "granite_micro" | "rule_fallback";

export interface QuotaSnapshotDto {
  outputTokens?: number;
  measuredReplies?: number;
  used: number;
  limit: number;
  remaining: number;
  activeSlots: number | null;
  queued: number | null;
}

export interface TutorAskResponseDto {
  answer: string;
  model: string;
  provider: ProviderName | "router";
  routeTier: RouteTier;
  intent: QuestionIntent;
  routerSource: RouterSource;
  topic?: string;
  slideRelevant?: boolean;
  confidence?: "general" | "excerpt" | "uncertain";
  excerpts?: { path: string; quote: string }[];
  historyChars?: number;
  projectFiles?: string[];
  studyDays?: number[];
  sources: string[];
  usedWebSearch: boolean;
  outputTokens?: number;
  outputLimit?: number;
  cacheStatus?: "hit" | "miss" | "unavailable" | "private";
  cacheAgeSeconds?: number;
  cacheTtlSeconds?: number;
  cached: boolean;
  queuedMs: number;
  quota: QuotaSnapshotDto | null;
}

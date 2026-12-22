import type {
  ProviderName,
  QuestionIntent,
  RouteTier,
  RouterSource,
} from "#dto/tutor/tutor-ask-response.dto";

export interface CachedTutorReply {
  cachedAt?: number;
  ttlSeconds?: number;
  answer: string;
  model: string;
  provider: ProviderName;
  routeTier: RouteTier;
  intent: QuestionIntent;
  routerSource: RouterSource;
  topic?: string;
  slideRelevant?: boolean;
  confidence?: "general" | "excerpt" | "uncertain";
  excerpts?: { path: string; quote: string }[];
  historyChars?: number;
  sources: string[];
  usedWebSearch: boolean;
}

export interface IResponseCache {
  readonly available?: boolean;
  getAsync(keyHash: string): Promise<CachedTutorReply | null>;
  put(keyHash: string, value: CachedTutorReply, ttlSeconds: number): void;
}

export const RESPONSE_CACHE = Symbol("IResponseCache");

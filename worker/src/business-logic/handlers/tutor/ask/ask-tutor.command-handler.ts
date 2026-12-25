import { edaGuide } from "#business-logic/policies/eda.policy";
import { catchUp } from "#business-logic/policies/catch-up.policy";
import {
  miniCoach,
  largeImplementation,
} from "#business-logic/policies/mini-coach.policy";
import {
  resolveConversation,
  packPrompt,
  assessAnswer,
} from "#business-logic/policies/conversation.policy";
import { presetDecision } from "#business-logic-abstractions/rest-clients/preset";
import type {
  CachedTutorReply,
  IResponseCache,
} from "#business-logic-abstractions/cache/response-cache.interface";
import {
  TooManyRequestsException,
  UnauthorizedException,
  UpstreamEmptyException,
  UpstreamUnavailableException,
} from "#business-logic-abstractions/errors/application.exception";
import type {
  AskTutorCallerContext,
  IAskTutorCommandHandler,
} from "#business-logic-abstractions/handlers/tutor/ask/ask-tutor.command-handler.interface";
import type { ILogger } from "#business-logic-abstractions/observability/logger.interface";
import type { IQuotaGate } from "#business-logic-abstractions/persistence/quota-gate.interface";
import type { IAiProviderSlot } from "#business-logic-abstractions/rest-clients/ai-provider.interface";
import type { IDecisionRouter } from "#business-logic-abstractions/rest-clients/decision-router.interface";
import type { IRepoRetriever } from "#business-logic-abstractions/rest-clients/repo-retriever.interface";
import type { IWebSearchClient } from "#business-logic-abstractions/rest-clients/web-search.interface";
import type { IAccessControlService } from "#business-logic-abstractions/security/access-control.interface";
import type { ICryptoService } from "#business-logic-abstractions/security/crypto-service.interface";
import type { TutorAskRequestDto } from "#dto/tutor/tutor-ask-request.dto";
import type {
  ProviderName,
  QuotaSnapshotDto,
  TutorAskResponseDto,
} from "#dto/tutor/tutor-ask-response.dto";
import {
  buildOffTopicReply,
  isQuotaError,
} from "#business-logic/policies/prompt.policy";
import { projectPassages } from "#business-logic/policies/project.policy";
import { selectProviderOrder } from "#business-logic/policies/provider-cascade.policy";

export interface AskTutorConfig {
  readonly presets?: {
    join(
      key: string,
    ): Promise<{ id: string } | { reply: CachedTutorReply | null }>;
    finish(key: string, id: string, reply?: CachedTutorReply): Promise<void>;
  };
  readonly primaryModel: string;
  readonly routerModel: string;
  readonly maxTokens: number;
  readonly studentLimit: number;
  readonly globalLimit: number;
  readonly cacheTtlSeconds: number;
  recordLookup?: (cohort: string, hit: boolean) => void;
  readonly webSearchEnabled: boolean;
  readonly googleTrainingKeys?: ReadonlySet<string>;
}

export class AskTutorCommandHandler implements IAskTutorCommandHandler {
  private readonly _accessControl: IAccessControlService;
  private readonly _quotaGate: IQuotaGate;
  private readonly _cache: IResponseCache;
  private readonly _router: IDecisionRouter;
  private readonly _retriever: IRepoRetriever;
  private readonly _webSearch: IWebSearchClient;
  private readonly _providers: IAiProviderSlot[];
  private readonly _crypto: ICryptoService;
  private readonly _logger: ILogger;
  private readonly _config: AskTutorConfig;

  public constructor(
    accessControl: IAccessControlService,
    quotaGate: IQuotaGate,
    cache: IResponseCache,
    router: IDecisionRouter,
    retriever: IRepoRetriever,
    webSearch: IWebSearchClient,
    providers: IAiProviderSlot[],
    crypto: ICryptoService,
    logger: ILogger,
    config: AskTutorConfig,
  ) {
    this._accessControl = accessControl;
    this._quotaGate = quotaGate;
    this._cache = cache;
    this._router = router;
    this._retriever = retriever;
    this._webSearch = webSearch;
    this._providers = providers;
    this._crypto = crypto;
    this._logger = logger;
    this._config = config;
  }

  public async executeAsync(
    caller: AskTutorCallerContext,
    request: TutorAskRequestDto,
  ): Promise<TutorAskResponseDto> {
    const startedAt = Date.now();
    const access = await this._accessControl.authorizeAsync({
      studentToken: caller.studentToken,
      providedPin: caller.providedPin,
      fallbackStudentKey: caller.studentKey,
    });
    if (!access.ok) {
      throw new UnauthorizedException(
        access.error ?? "Authentication required.",
        {
          authRequired: access.authRequired,
          rosterRequired: access.rosterRequired,
          pinRequired: access.pinRequired,
          reason: access.reason ?? undefined,
        },
      );
    }

    const plan = catchUp(request.question, request.context);
    if (plan) return plan;
    const resolved = resolveConversation(request);
    const guidance =
      edaGuide(request.question, resolved.topic) ??
      miniCoach(resolved.project, request.question);
    if (guidance) return guidance;
    const effectiveStudentKey = access.effectiveStudentKey;
    // Google free tier is gated by PK geo-location and PII/secret checks in TutorCommandController.
    // If GOOGLE_TRAINING_STUDENT_KEYS is explicitly configured, restrict to that allowlist.
    const allowGoogle =
      caller.googleRequestEligible === true &&
      (!this._config.googleTrainingKeys ||
        this._config.googleTrainingKeys.size === 0 ||
        this._config.googleTrainingKeys.has(effectiveStudentKey));
    const wantsWeb = request.webSearch && this._config.webSearchEnabled;
    const studentIdLog = effectiveStudentKey.slice(0, 12);
    const cacheKey = await this._crypto.sha256HexAsync(
      JSON.stringify([
        "course-projects-v3",
        allowGoogle,
        this._config.primaryModel,
        request.deckTitle,
        request.slideId,
        request.slideTitle,
        request.slideText,
        wantsWeb,
        request.question.toLowerCase(),
      ]),
    );

    // Only fixed, context-free course prompts can share an answer.
    const personal = !!request.context || !presetDecision(request.question);
    let cached = personal ? null : await this._cache.getAsync(cacheKey);
    const coordinator = this._config.presets;
    let ticket: string | undefined;
    let completed: CachedTutorReply | undefined;
    if (!personal && !cached && coordinator) {
      const flight = await coordinator.join(cacheKey);
      if ("reply" in flight) {
        if (!flight.reply) throw new UpstreamUnavailableException();
        cached = flight.reply;
      } else ticket = flight.id;
    }
    try {
      const cacheStatus = personal
        ? "private"
        : this._cache.available === false
          ? "unavailable"
          : cached
            ? "hit"
            : "miss";
      if ((cacheStatus === "hit" || cacheStatus === "miss") && access.cohort)
        this._config.recordLookup?.(access.cohort, !!cached);
      if (cached) {
        this._logger.info("ask_cache_hit", {
          slideId: request.slideId,
          model: cached.model,
          provider: cached.provider,
          studentId: studentIdLog,
          authMethod: access.authMethod,
        });
        return {
          ...cached,
          cacheStatus,
          cacheTtlSeconds: cached.ttlSeconds,
          cacheAgeSeconds: cached.cachedAt
            ? Math.max(0, Math.floor((Date.now() - cached.cachedAt) / 1000))
            : undefined,
          cached: true,
          queuedMs: 0,
          quota: null,
        };
      }

      const acq = await this._quotaGate.acquireAsync(
        effectiveStudentKey,
        this._config.studentLimit,
        this._config.globalLimit,
      );
      if (!acq.allowed) {
        if (acq.reason === "student_limit") {
          throw new TooManyRequestsException(
            `You reached today's limit of ${this._config.studentLimit} fresh AI questions. Cached preset clicks still work, or use Copy slide prompt.`,
            { quota: acq.quota ?? undefined },
          );
        }
        if (acq.reason === "class_limit") {
          throw new TooManyRequestsException(
            "Today's shared class AI pool is full. Try again after 00:00 UTC or use Copy slide prompt.",
            { quota: acq.quota ?? undefined },
          );
        }
        throw new TooManyRequestsException(
          "Many classmates are asking at once. Please retry in a few seconds.",
          { retryable: true, retryAfterSec: acq.retryAfterSec ?? 4 },
        );
      }

      let slotToken = acq.slotToken ?? "";
      const queuedMs = acq.queuedMs;
      const acquiredUsed = acq.quota?.used ?? 0;
      let latestQuota: QuotaSnapshotDto | null = acq.quota;
      let outputTokens: number | undefined;
      let charged = false;

      const releaseOnceAsync = async (): Promise<void> => {
        if (slotToken.length === 0) {
          return;
        }
        const token = slotToken;
        slotToken = "";
        const updated = await this._quotaGate.releaseAsync(
          token,
          effectiveStudentKey,
          this._config.studentLimit,
          charged,
          outputTokens,
        );
        if (updated) {
          latestQuota = updated;
        }
      };

      let sawQuotaError = false;
      let sawEmptyAnswer = false;

      try {
        const route = await this._router.classifyAsync(
          request.question,
          resolved.topic ?? resolved.request.slideTitle,
        );
        const decision =
          route.intent === "off_topic" &&
          (resolved.followup || resolved.correction || resolved.project) &&
          resolved.topic
            ? {
                tier: "medium" as const,
                intent: "concept" as const,
                source: "rule_fallback" as const,
              }
            : route;
        if (decision.intent === "off_topic") {
          await releaseOnceAsync();
          this._logger.info("ask_off_topic_redirect", {
            slideId: request.slideId,
            routerSource: decision.source,
            studentId: studentIdLog,
          });
          return {
            answer: buildOffTopicReply(request.slideTitle),
            model: this._config.routerModel,
            provider: "router",
            cacheStatus,
            routeTier: decision.tier,
            intent: decision.intent,
            routerSource: decision.source,
            sources: [],
            usedWebSearch: false,
            cached: false,
            queuedMs,
            quota: latestQuota,
          };
        }

        const lookup = resolved.lookup;
        const [retrieved, webNotes] = await Promise.all([
          this._retriever.retrieveAsync(lookup, 4, {
            includeDeepDive: decision.intent === "concept_deep_dive",
          }),
          wantsWeb
            ? this._webSearch.searchAsync(request.question)
            : Promise.resolve(""),
        ]);

        const specs = resolved.project
          ? projectPassages(resolved.project, request.question, retrieved)
          : [];
        const repoMatches = specs.length
          ? [
              ...specs,
              ...retrieved.filter(
                (m) =>
                  !specs.some((s) => s.path === m.path) &&
                  m.path.startsWith(
                    specs[0]!.path.split("/").slice(0, -1).join("/") + "/",
                  ),
              ),
            ]
          : retrieved;
        const softOverflow =
          request.softOverflow ||
          acquiredUsed >= Math.floor(this._config.studentLimit * 0.8);
        const orderedProviders = selectProviderOrder(
          decision,
          softOverflow,
          this._providers.filter(
            (slot) => slot.provider !== "google" || allowGoogle,
          ),
          (resolved.request.context?.length ?? 0) > 5600,
        );

        const replyMaxTokens =
          decision.tier === "complex" ||
          decision.intent === "code_debug" ||
          decision.intent === "math" ||
          decision.intent === "concept_deep_dive"
            ? Math.max(this._config.maxTokens, 1536)
            : this._config.maxTokens;

        const runWaveAsync = async (
          slots: IAiProviderSlot[],
        ): Promise<{
          outputTokens?: number;
          outputLimit?: number;
          evidence: ReturnType<typeof assessAnswer>;
          historyChars: number;
          provider: ProviderName;
          model: string;
          providerMs: number;
        } | null> => {
          const requestDeadline = Date.now() + 30_000;
          for (const slot of slots) {
            const remainingMs = requestDeadline - Date.now();
            if (remainingMs < 1500) {
              this._logger.warn("ask_deadline_exceeded", {
                slideId: request.slideId,
                remainingMs,
                studentId: studentIdLog,
              });
              break;
            }
            const providerStart = Date.now();
            try {
              const { messages, selected, historyChars } = packPrompt(
                resolved,
                decision,
                slot,
                repoMatches,
                webNotes,
              );
              // Groq checks the requested output against its per-minute limit
              // even when the final answer would be much shorter.
              const cap =
                slot.provider === "groq"
                  ? 1024
                  : slot.provider === "local"
                    ? 768
                    : replyMaxTokens;
              const out = await slot.runAsync(
                messages,
                Math.min(replyMaxTokens, cap),
                remainingMs,
              );
              const providerMs = Date.now() - providerStart;
              const evidence = assessAnswer(out.answer, selected);
              if (!evidence.answer) {
                sawEmptyAnswer = true;
                this._logger.warn("ask_provider_fallback", {
                  slideId: request.slideId,
                  provider: slot.provider,
                  model: slot.model,
                  routeTier: decision.tier,
                  intent: decision.intent,
                  reason: "empty_response",
                  errorType: "empty",
                  providerMs,
                  studentId: studentIdLog,
                });
                continue;
              }
              return {
                outputTokens: out.outputTokens,
                outputLimit: out.outputLimit,
                evidence,
                historyChars,
                provider: slot.provider,
                model: out.model.length > 0 ? out.model : slot.model,
                providerMs,
              };
            } catch (err) {
              const providerMs = Date.now() - providerStart;
              const errMsg = String(err);
              const quotaHit = isQuotaError(err);
              const errorType = quotaHit
                ? "quota_429"
                : /timeout|aborted/i.test(errMsg)
                  ? "timeout"
                  : /HTTP 50[0-9]/i.test(errMsg)
                    ? "upstream_5xx"
                    : "error";
              if (quotaHit) {
                sawQuotaError = true;
              }
              this._logger.warn("ask_provider_fallback", {
                slideId: request.slideId,
                provider: slot.provider,
                model: slot.model,
                routeTier: decision.tier,
                intent: decision.intent,
                quotaHit,
                errorType,
                providerMs,
                studentId: studentIdLog,
                reason: quotaHit ? "provider_quota" : "provider_error",
              });
            }
          }
          return null;
        };

        const result = await runWaveAsync(orderedProviders);
        if (result) {
          if (largeImplementation(result.evidence.answer)) {
            const hint = miniCoach(
              resolved.project,
              request.question,
              "oversized",
            );
            if (hint) return hint;
          }
          outputTokens = result.outputTokens;
          charged = true;
          await releaseOnceAsync();
          const shared = {
            ...result.evidence,
            projectFiles: specs.length
              ? specs.slice(0, 2).map((m) => m.path)
              : undefined,
            historyChars: result.historyChars,
            slideRelevant: resolved.related,
            topic: (resolved.project || resolved.lookup).slice(0, 200),
            model: result.model,
            provider: result.provider,
            routeTier: decision.tier,
            intent: decision.intent,
            routerSource: decision.source,

            usedWebSearch: webNotes.length > 0,
          };
          completed = shared;
          if (!personal)
            this._cache.put(cacheKey, shared, this._config.cacheTtlSeconds);

          this._logger.info("ask_ok", {
            slideId: request.slideId,
            provider: result.provider,
            model: result.model,
            routeTier: decision.tier,
            intent: decision.intent,
            routerSource: decision.source,
            softOverflow,
            queuedMs,
            providerMs: result.providerMs,
            durationMs: Date.now() - startedAt,
            outputTokens: outputTokens ?? 0,
            cacheStatus,
            studentId: studentIdLog,
            authMethod: access.authMethod,
            qLen: request.question.length,
            sources: shared.sources.length,
          });

          return {
            ...shared,
            cacheStatus,
            cacheTtlSeconds: personal
              ? undefined
              : this._config.cacheTtlSeconds,
            outputTokens,
            outputLimit: result.outputLimit,
            cached: false,
            queuedMs,
            quota: latestQuota,
          };
        }
        const hint = miniCoach(resolved.project, request.question, "offline");
        if (hint) return hint;
        // Recovery is an extract, never a generated solution or a cached failure.
        // Prefer a complete worked example only if its relevance is close
        // to the highest-ranked passage. Do not repeat the same guide page.
        const best = repoMatches[0];
        const source =
          repoMatches.find(
            (item) =>
              item.path.startsWith("guide/") &&
              (item.score ?? 0) >= (best?.score ?? 0) * 0.75 &&
              !request.context?.includes(item.snippet),
          ) ?? best;
        if (
          source &&
          source.snippet.trim() &&
          decision.intent !== "homework_fishing"
        ) {
          await releaseOnceAsync();
          completed = {
            provider: "course",
            model: "Course index",
            confidence: "uncertain",
            answer:
              "Live AI is unavailable. Here is related course material.\n\n**" +
              source.title +
              "**\n\n" +
              source.snippet,
            sources: [source.path],
            slideRelevant: resolved.related,
            topic: (resolved.project || resolved.lookup).slice(0, 200),
            routeTier: decision.tier,
            intent: decision.intent,
            routerSource: decision.source,
            usedWebSearch: false,
          };
          return {
            ...completed,
            cached: false,
            cacheStatus,
            queuedMs,
            quota: latestQuota,
          };
        }
        this._logger.error("ask_all_providers_failed", {
          slideId: request.slideId,
          routeTier: decision.tier,
          intent: decision.intent,
          sawQuotaError,
          sawEmptyAnswer,
          durationMs: Date.now() - startedAt,
          studentId: studentIdLog,
        });
      } finally {
        await releaseOnceAsync();
      }

      if (sawQuotaError) {
        throw new TooManyRequestsException(
          "Free AI capacity is busy or exhausted. Try again later or use the course guide.",
        );
      }
      if (sawEmptyAnswer) {
        throw new UpstreamEmptyException();
      }
      throw new UpstreamUnavailableException();
    } finally {
      if (ticket)
        await coordinator
          ?.finish(cacheKey, ticket, completed)
          .catch(() => undefined);
    }
  }
}

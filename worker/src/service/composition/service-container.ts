import { PresetCoordinator } from "#persistence/durable-objects/preset-flights";
import {
  meteredAsync,
  estimateTokens,
} from "#persistence/durable-objects/provider-budget";
import type { IAiProviderSlot } from "#business-logic-abstractions/rest-clients/ai-provider.interface";
import type { IClock } from "#business-logic-abstractions/time/clock.interface";
import { GetHealthQueryHandler } from "#business-logic/handlers/health/get/get-health.query-handler";
import { ListPinsQueryHandler } from "#business-logic/handlers/pins/list/list-pins.query-handler";
import { MintPinsCommandHandler } from "#business-logic/handlers/pins/mint/mint-pins.command-handler";
import { RevokePinsCommandHandler } from "#business-logic/handlers/pins/revoke/revoke-pins.command-handler";
import { GetQuotaQueryHandler } from "#business-logic/handlers/quota/get/get-quota.query-handler";
import { GetRosterStatusQueryHandler } from "#business-logic/handlers/roster/get-status/get-roster-status.query-handler";
import { RevokeRosterCommandHandler } from "#business-logic/handlers/roster/revoke/revoke-roster.command-handler";
import { SyncRosterCommandHandler } from "#business-logic/handlers/roster/sync/sync-roster.command-handler";
import { AuthenticateStudentCommandHandler } from "#business-logic/handlers/student-auth/authenticate/authenticate-student.command-handler";
import { AskTutorCommandHandler } from "#business-logic/handlers/tutor/ask/ask-tutor.command-handler";
import { AccessControlService } from "#business-logic/security/access-control.service";
import { SystemClock } from "#business-logic/time/system-clock";
import {
  CloudflareEdgeCacheAdapter,
  type ExecutionContextLike,
} from "#persistence/cache/cloudflare-edge-cache.adapter";
import { DoPinStoreAdapter } from "#persistence/durable-objects/do-pin-store.adapter";
import { DoQuotaGateAdapter } from "#persistence/durable-objects/do-quota-gate.adapter";
import { DoRosterStoreAdapter } from "#persistence/durable-objects/do-roster-store.adapter";
import {
  isExternalGatewayActive,
  type GatewayConfig,
} from "#rest-clients/ai-gateway/gateway-urls";
import { GoogleGemmaClient } from "#rest-clients/ai-gateway/google-gemma.client";
import { OpenAiCompatClient } from "#rest-clients/ai-gateway/openai-compat.client";
import { WorkersAiClient } from "#rest-clients/ai-gateway/workers-ai.client";
import {
  BgeRepoRetrieverClient,
  REPO_RERANKER_MODEL,
} from "#rest-clients/retrieval/bge-repo-retriever.client";
import {
  HybridDecisionRouterClient,
  SEMANTIC_ROUTER_MODEL,
} from "#rest-clients/routing/hybrid-decision-router.client";
import { TavilySearchClient } from "#rest-clients/search/tavily-search.client";
import { HealthController } from "#service/controllers/health/health.controller";
import { PinCommandController } from "#service/controllers/pins/pin-command.controller";
import { PinController } from "#service/controllers/pins/pin.controller";
import { QuotaController } from "#service/controllers/quota/quota.controller";
import { RosterCommandController } from "#service/controllers/roster/roster-command.controller";
import { RosterController } from "#service/controllers/roster/roster.controller";
import { StudentAuthCommandController } from "#service/controllers/student-auth/student-auth-command.controller";
import { TutorCommandController } from "#service/controllers/tutor/tutor-command.controller";
import { StructuredJsonLogger } from "#service/observability/json-logger";
import { WebCryptoService } from "#service/security/web-crypto.service";
import {
  parseTutorSettings,
  type Env,
  type TutorSettings,
} from "#settings/tutor.settings";
import { REPO_INDEX } from "../../repo-index";

import { ClassroomController } from "#service/controllers/classroom";
export interface ServiceContainer {
  readonly classroom: ClassroomController;
  readonly settings: TutorSettings;
  readonly clock: IClock;
  readonly crypto: WebCryptoService;
  readonly logger: StructuredJsonLogger;
  readonly healthController: HealthController;
  readonly quotaController: QuotaController;
  readonly tutorCommandController: TutorCommandController;
  readonly studentAuthCommandController: StudentAuthCommandController;
  readonly pinController: PinController;
  readonly pinCommandController: PinCommandController;
  readonly rosterController: RosterController;
  readonly rosterCommandController: RosterCommandController;
}

export function createServiceContainer(
  env: Env,
  ctx: ExecutionContextLike,
): ServiceContainer {
  const settings = parseTutorSettings(env);
  const clock = new SystemClock();
  const crypto = new WebCryptoService();
  const logger = new StructuredJsonLogger();
  const cache = new CloudflareEdgeCacheAdapter(ctx);

  const gateway: GatewayConfig = {
    accountId: settings.cfAccountId,
    gatewayId: settings.aiGatewayId,
    aigToken: settings.cfAigToken,
  };

  const gateStub = env.TUTOR_GATE
    ? env.TUTOR_GATE.get(env.TUTOR_GATE.idFromName(`class-${clock.utcDay()}`))
    : null;
  const authStub = env.TUTOR_GATE
    ? env.TUTOR_GATE.get(env.TUTOR_GATE.idFromName("auth-pins"))
    : null;

  const quotaGate = new DoQuotaGateAdapter(gateStub);
  const pinStore = new DoPinStoreAdapter(
    authStub,
    crypto,
    settings.staticClassPin,
  );
  const rosterStore = new DoRosterStoreAdapter(authStub);
  const accessControl = new AccessControlService(
    rosterStore,
    pinStore,
    crypto,
    settings.rosterSigningSecret,
  );

  const ai: Env["AI"] = env.AI.localModel
    ? env.AI
    : {
        run: (model, input, options) =>
          meteredAsync(
            gateStub,
            {
              key: "cloudflare:" + model,
              tokens: estimateTokens(JSON.stringify(input)),
              output: Number(input.max_tokens ?? 0),
            },
            () => env.AI.run(model, input, options),
          ),
      };
  const router = new HybridDecisionRouterClient(ai, settings.aiGatewayId);
  const retriever = new BgeRepoRetrieverClient(
    env.AI.localModel ? null : ai,
    settings.aiGatewayId,
    Number(env.PUBLISHED_MODULES ?? 13),
    env.COURSE_VECTORS,
  );
  const webSearch = new TavilySearchClient(settings.tavilyApiKey);

  const providers: IAiProviderSlot[] = [
    new WorkersAiClient(ai, settings.primaryModel, settings.aiGatewayId),
  ];

  if (settings.geminiApiKey !== null) {
    providers.push(
      new GoogleGemmaClient(
        settings.geminiApiKey,
        "gemini-3.5-flash-lite",
        gateway,
      ),
      new GoogleGemmaClient(
        settings.geminiApiKey,
        "gemini-3.1-flash-lite",
        gateway,
      ),
    );
    if (env.GOOGLE_GEMMA_ENABLED === "1")
      providers.push(
        new GoogleGemmaClient(settings.geminiApiKey, "gemma-4-31b-it", gateway),
        new GoogleGemmaClient(
          settings.geminiApiKey,
          "gemma-4-26b-a4b-it",
          gateway,
        ),
      );
  }
  if (settings.groqApiKey !== null) {
    providers.push(
      new OpenAiCompatClient({
        provider: "groq",
        gatewaySlug: "groq",
        directEndpoint: "https://api.groq.com/openai/v1/chat/completions",
        gatewayPath: "/chat/completions",
        apiKey: settings.groqApiKey,
        model: "qwen/qwen3.8-27b",
        extraBody: { reasoning_effort: "none" },
        gateway,
      }),
    );
    providers.push(
      new OpenAiCompatClient({
        provider: "groq",
        gatewaySlug: "groq",
        directEndpoint: "https://api.groq.com/openai/v1/chat/completions",
        gatewayPath: "/chat/completions",
        apiKey: settings.groqApiKey,
        model: "openai/gpt-oss-120b",
        extraBody: { reasoning_effort: "low" },
        gateway,
      }),
    );
    providers.push(
      new OpenAiCompatClient({
        provider: "groq",
        gatewaySlug: "groq",
        directEndpoint: "https://api.groq.com/openai/v1/chat/completions",
        gatewayPath: "/chat/completions",
        apiKey: settings.groqApiKey,
        model: "openai/gpt-oss-20b",
        extraBody: { reasoning_effort: "low" },
        gateway,
      }),
    );
  }
  if (settings.openrouterApiKey !== null) {
    providers.push(
      new OpenAiCompatClient({
        provider: "openrouter",
        gatewaySlug: "openrouter",
        directEndpoint: "https://openrouter.ai/api/v1/chat/completions",
        gatewayPath: "/v1/chat/completions",
        apiKey: settings.openrouterApiKey,
        model: "openrouter/free",
        extraBody: {
          reasoning: { enabled: false },
          provider: { max_price: { prompt: 0, completion: 0, request: 0 } },
        },
        gateway,
        extraHeaders: {
          "X-Title": "NED AI Bootcamp Slides",
          "HTTP-Referer": "https://zafarali110.github.io",
        },
      }),
    );
  }
  const guarded = providers.map((slot): IAiProviderSlot => {
    if (slot.provider === "cloudflare" || slot.provider === "local")
      return slot;
    return {
      provider: slot.provider,
      model: slot.model,
      runAsync: (messages, output, timeoutMs) =>
        meteredAsync(
          gateStub,
          {
            key: slot.provider + ":" + slot.model,
            tokens: estimateTokens(JSON.stringify(messages)),
            output,
          },
          () => slot.runAsync(messages, output, timeoutMs),
        ),
    };
  });
  const primaryModel = env.AI.localModel
    ? settings.primaryModel
    : settings.geminiApiKey
      ? "gemini-3.1-flash-lite"
      : settings.groqApiKey
        ? "qwen/qwen3.8-27b"
        : settings.primaryModel;
  const askTutorHandler = new AskTutorCommandHandler(
    accessControl,
    quotaGate,
    cache,
    router,
    retriever,
    webSearch,
    guarded,
    crypto,
    logger,
    {
      googleTrainingKeys: new Set(
        (env.GOOGLE_TRAINING_STUDENT_KEYS ?? "")
          .split(",")
          .map((key) => key.trim())
          .filter((key) => /^trn_[a-f0-9]{24}$/.test(key)),
      ),
      presets: gateStub ? new PresetCoordinator(gateStub) : undefined,
      recordLookup: (cohort, hit) => {
        const rooms = env.LEARNING_ROOM;
        if (!rooms || env.CACHE_METRICS !== "1") return;
        // Never hold a student's reply for analytics. Only aggregate lookup outcomes leave this handler.
        ctx.waitUntil(
          Promise.resolve()
            .then(() =>
              rooms
                .get(rooms.idFromName(cohort))
                .fetch("https://room.internal/", {
                  method: "POST",
                  body: JSON.stringify({ route: "metric", body: { hit } }),
                }),
            )
            .catch(() => undefined),
        );
      },
      primaryModel,
      routerModel: env.AI.localModel ?? SEMANTIC_ROUTER_MODEL,
      maxTokens: settings.maxTokens,
      studentLimit: settings.dailyStudentLimit,
      globalLimit: settings.globalDailyLimit,
      cacheTtlSeconds: settings.cacheTtlSeconds,
      webSearchEnabled: false,
    },
  );
  const getQuotaHandler = new GetQuotaQueryHandler(
    accessControl,
    quotaGate,
    settings.dailyStudentLimit,
  );
  const authStudentHandler = new AuthenticateStudentCommandHandler(
    rosterStore,
    crypto,
    clock,
    settings.rosterSigningSecret,
    settings.durableObjectBound,
  );
  // A PIN issuer can mint and inspect PINs. Roster operations, changes
  // to access policy and signing student sessions use separate credentials.
  const issuer = env.PIN_ADMIN_TOKEN?.trim() || settings.adminToken;
  const mintPinsHandler = new MintPinsCommandHandler(
    pinStore,
    crypto,
    clock,
    issuer,
    settings.durableObjectBound,
  );
  const listPinsHandler = new ListPinsQueryHandler(
    pinStore,
    crypto,
    issuer,
    settings.durableObjectBound,
  );
  const revokePinsHandler = new RevokePinsCommandHandler(
    pinStore,
    crypto,
    settings.adminToken,
    settings.durableObjectBound,
  );
  const syncRosterHandler = new SyncRosterCommandHandler(
    rosterStore,
    crypto,
    settings.adminToken,
    settings.rosterSigningSecret,
    settings.durableObjectBound,
  );
  const getRosterStatusHandler = new GetRosterStatusQueryHandler(
    rosterStore,
    crypto,
    settings.adminToken,
    settings.durableObjectBound,
  );
  const revokeRosterHandler = new RevokeRosterCommandHandler(
    rosterStore,
    crypto,
    settings.adminToken,
    settings.rosterSigningSecret,
    settings.durableObjectBound,
  );
  const getHealthHandler = new GetHealthQueryHandler(pinStore, rosterStore, {
    primaryModel,
    semanticRouter: SEMANTIC_ROUTER_MODEL,
    repoReranker: REPO_RERANKER_MODEL,
    retrieval: env.COURSE_VECTORS ? "hybrid-vectorize" : "lexical",
    aiGatewayId: settings.aiGatewayId,
    externalGatewayEnabled: isExternalGatewayActive(gateway),
    adminEnabled: settings.adminToken !== null,
    repoFilesIndexed: REPO_INDEX.length,
    webSearchEnabled: false,
    dailyStudentLimit: settings.dailyStudentLimit,
    durableObjectEnabled: settings.durableObjectBound,
    fallbackProviders: {
      googleGemma:
        settings.geminiApiKey !== null && env.GOOGLE_GEMMA_ENABLED === "1",
      googleFlashLite: settings.geminiApiKey !== null,
      groq: settings.groqApiKey !== null,
      nvidia: false,
      openrouter: settings.openrouterApiKey !== null,
      mistral: false,
      githubModels: false,
    },
  });

  return {
    classroom: new ClassroomController(env, accessControl, crypto),
    settings,
    clock,
    crypto,
    logger,
    healthController: new HealthController(getHealthHandler),
    quotaController: new QuotaController(getQuotaHandler),
    tutorCommandController: new TutorCommandController(askTutorHandler),
    studentAuthCommandController: new StudentAuthCommandController(
      authStudentHandler,
    ),
    pinController: new PinController(listPinsHandler),
    pinCommandController: new PinCommandController(
      mintPinsHandler,
      revokePinsHandler,
    ),
    rosterController: new RosterController(getRosterStatusHandler),
    rosterCommandController: new RosterCommandController(
      syncRosterHandler,
      revokeRosterHandler,
    ),
  };
}

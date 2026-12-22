import type { IGetHealthQueryHandler } from "#business-logic-abstractions/handlers/health/get/get-health.query-handler.interface";
import type { IPinStore } from "#business-logic-abstractions/persistence/pin-store.interface";
import type { IRosterStore } from "#business-logic-abstractions/persistence/roster-store.interface";
import type { HealthResponseDto } from "#dto/health/health-response.dto";

export interface HealthQueryConfig {
  readonly primaryModel: string;
  readonly semanticRouter: string;
  readonly repoReranker: string;
  readonly retrieval: string;
  readonly aiGatewayId: string | null;
  readonly externalGatewayEnabled: boolean;
  readonly adminEnabled: boolean;
  readonly repoFilesIndexed: number;
  readonly webSearchEnabled: boolean;
  readonly dailyStudentLimit: number;
  readonly durableObjectEnabled: boolean;
  readonly fallbackProviders: {
    readonly googleGemma: boolean;
    googleFlashLite: boolean;
    readonly groq: boolean;
    readonly nvidia: boolean;
    readonly openrouter: boolean;
    readonly mistral: boolean;
    readonly githubModels: boolean;
  };
}

export class GetHealthQueryHandler implements IGetHealthQueryHandler {
  private readonly _pinStore: IPinStore;
  private readonly _rosterStore: IRosterStore;
  private readonly _config: HealthQueryConfig;

  public constructor(
    pinStore: IPinStore,
    rosterStore: IRosterStore,
    config: HealthQueryConfig,
  ) {
    this._pinStore = pinStore;
    this._rosterStore = rosterStore;
    this._config = config;
  }

  public async executeAsync(): Promise<HealthResponseDto> {
    const [pinRequired, rosterStatus] = await Promise.all([
      this._pinStore.isEnforcedAsync(),
      this._rosterStore.getStatusAsync(),
    ]);
    return {
      ok: true,
      model: this._config.primaryModel,
      architecture: "acme-clean-bun-worker",
      aiGateway: {
        enabled: this._config.aiGatewayId !== null,
        id: this._config.aiGatewayId,
        externalRoutingEnabled: this._config.externalGatewayEnabled,
      },
      semanticRouter: this._config.semanticRouter,
      repoReranker: this._config.repoReranker,
      retrieval: this._config.retrieval,
      authRequired: rosterStatus.enforced || pinRequired,
      rosterRequired: rosterStatus.enforced,
      rosterActiveCount: rosterStatus.activeCount,
      pinRequired,
      adminEnabled: this._config.adminEnabled,
      repoFilesIndexed: this._config.repoFilesIndexed,
      webSearchEnabled: this._config.webSearchEnabled,
      dailyStudentLimit: this._config.dailyStudentLimit,
      durableObjectEnabled: this._config.durableObjectEnabled,
      fallbackProviders: { ...this._config.fallbackProviders },
    };
  }
}

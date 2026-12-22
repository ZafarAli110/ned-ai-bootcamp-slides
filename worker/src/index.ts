import type { ExecutionContextLike } from "#persistence/cache/cloudflare-edge-cache.adapter";
import { TutorGate } from "#persistence/durable-objects/tutor-gate.durable-object";
import { createServiceContainer } from "#service/composition/service-container";
import { handleHttpRequestAsync } from "#service/http/http-router";
import type { Env } from "#settings/tutor.settings";

export { TutorGate };
export {
  LearningRoom,
  PollRoom,
} from "#persistence/durable-objects/classrooms";
export type { Env, ExecutionContextLike };
export { cleanModelAnswer } from "#rest-clients/ai-gateway/response-text";
export { classifyByRules } from "#rest-clients/routing/hybrid-decision-router.client";
export { findLexicalRepoFiles } from "#rest-clients/retrieval/bge-repo-retriever.client";

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContextLike,
  ): Promise<Response> {
    const container = createServiceContainer(env, ctx);
    return handleHttpRequestAsync(request, container);
  },
};

import type {
  QuestionIntent,
  RouteTier,
  RouterSource,
} from "#dto/tutor/tutor-ask-response.dto";

export interface RoutingDecision {
  tier: RouteTier;
  intent: QuestionIntent;
  source: RouterSource;
}

export interface IDecisionRouter {
  classifyAsync(question: string, slideTitle: string): Promise<RoutingDecision>;
}

export const DECISION_ROUTER = Symbol("IDecisionRouter");

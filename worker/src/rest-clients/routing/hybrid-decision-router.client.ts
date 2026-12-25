import { presetDecision } from "#business-logic-abstractions/rest-clients/preset";
import type {
  IDecisionRouter,
  RoutingDecision,
} from "#business-logic-abstractions/rest-clients/decision-router.interface";
import type {
  QuestionIntent,
  RouteTier,
} from "#dto/tutor/tutor-ask-response.dto";
import type { WorkersAiBindingLike } from "#settings/tutor.settings";
import { extractText } from "../ai-gateway/response-text";

export const SEMANTIC_ROUTER_MODEL = "@cf/ibm-granite/granite-4.0-h-micro";
const ROUTER_TIMEOUT_MS = 4500;

const VALID_TIERS = new Set<RouteTier>(["easy", "medium", "complex"]);
const VALID_INTENTS = new Set<QuestionIntent>([
  "concept",
  "concept_deep_dive",
  "code_debug",
  "math",
  "homework_fishing",
  "off_topic",
]);

const DEEP_DIVE_RE =
  /\b(deep\s*dive|go deeper|deeper intuition|3blue1brown|karpathy|recommended (?:video|reading|resource)s?|visual intuition|curated resources?)\b/i;

const COMPLEX_KEYWORD_RE =
  /\b(why|step[- ]by[- ]step|walk\s*through|compare|difference|debug|error|traceback|exception|bug|fix|derive|proof|gradient|backprop|matrix|dimension|implement|write)\b/i;

const ON_TOPIC_GUARD_RE =
  /\b(slide|slides|deck|module|bootcamp|chapter|lesson|syllabus|quiz|revision|playground|azure|ai-103|python|pandas|numpy|sql|git|github|commit|branch|merge|rebase|clone|pull|push|stash|bash|zsh|shell|terminal|cli|powershell|pip|uv|bun|npm|node|venv|virtualenv|conda|vscode|jupyter|colab|notebook|json|csv|yaml|http|rest|cors|port|localhost|env|dotenv|regex|linux|macos|windows|install|package|dependency|fastapi|streamlit|docker|ml|ai|llm|rag|agent|agents|neural|network|networks|tensor|tensors|pytorch|torch|sklearn|scikit|regression|classification|clustering|kmeans|tree|forest|gradient|backprop|backpropagation|loss|error|mae|mse|rmse|r2|r²|leakage|overfitting|underfitting|split|validation|precision|recall|f1|confusion|matrix|threshold|attention|transformer|embedding|embeddings|vector|cosine|token|tokens|prompt|weights|bias|activation|relu|sigmoid|softmax|cnn|convolution|dropout|batchnorm|epoch|optimizer|adam|sgd|checkpoint|pipeline|scaler|imputer|encoder|baseline|dummy|drift|fairness|dataset|feature|features|target|predict|prediction|training|traceback|syntaxerror|typeerror|valueerror|importerror|modulenotfounderror|keyerror|indexerror|attributeerror|debug|exception|crash|failed|command|i asked|you answered|not what i|wrong topic|i meant|previous answer)\b/i;

const ERROR_TRACE_RE =
  /Traceback \(most recent call last\)|\b(?:SyntaxError|TypeError|ValueError|KeyError|IndexError|AttributeError|ModuleNotFoundError|ImportError|NameError|FileNotFoundError|PermissionError|ZeroDivisionError):|\bcommand not found\b|\bfatal:|\bERR!|\bnpm ERR/i;

export function classifyByRules(question: string): RoutingDecision {
  const q = question.trim();
  const isDebug =
    /\b(debug|error|traceback|exception|bug|fix|flat|zero grad|crash)\b/i.test(
      q,
    ) ||
    q.includes("torch.") ||
    q.includes("def ") ||
    q.includes("import ");
  const isMath =
    /\b(gradient|backprop|matrix|dimension|derive|proof|formula|equation)\b/i.test(
      q,
    );
  const isHomework =
    /\b(solve (my|this)|full solution|give me the (complete )?answer|do my homework|todo)\b/i.test(
      q,
    );

  if (isHomework) {
    return {
      tier: "medium",
      intent: "homework_fishing",
      source: "rule_fallback",
    };
  }
  if (DEEP_DIVE_RE.test(q)) {
    return {
      tier: "complex",
      intent: "concept_deep_dive",
      source: "rule_fallback",
    };
  }
  if (isDebug) {
    return { tier: "complex", intent: "code_debug", source: "rule_fallback" };
  }
  if (isMath) {
    return { tier: "complex", intent: "math", source: "rule_fallback" };
  }
  if (
    q.length >= 130 ||
    COMPLEX_KEYWORD_RE.test(q) ||
    q.includes("()") ||
    q.includes("=>") ||
    q.includes("==") ||
    q.includes("!=") ||
    q.includes("[") ||
    q.includes("{")
  ) {
    return { tier: "complex", intent: "concept", source: "rule_fallback" };
  }
  return { tier: "easy", intent: "concept", source: "rule_fallback" };
}

function matchFastPath(question: string): RoutingDecision | null {
  const preset = presetDecision(question);
  if (preset) return preset;
  const q = question.trim();
  if (ERROR_TRACE_RE.test(q)) {
    return { tier: "complex", intent: "code_debug", source: "fast_path" };
  }
  if (DEEP_DIVE_RE.test(q)) {
    return {
      tier: "complex",
      intent: "concept_deep_dive",
      source: "fast_path",
    };
  }
  return null;
}

export function parseRouterJson(raw: string): RoutingDecision | null {
  const match = raw.match(/\{[\s\S]*?\}/);
  if (!match) {
    return null;
  }
  try {
    const parsed = JSON.parse(match[0]) as { tier?: string; intent?: string };
    if (
      typeof parsed.intent !== "string" ||
      !VALID_INTENTS.has(parsed.intent as QuestionIntent)
    ) {
      return null;
    }
    const intent = parsed.intent as QuestionIntent;
    if (intent === "off_topic") {
      return { tier: "easy", intent: "off_topic", source: "granite_micro" };
    }
    if (
      typeof parsed.tier !== "string" ||
      !VALID_TIERS.has(parsed.tier as RouteTier)
    ) {
      return null;
    }
    let tier = parsed.tier as RouteTier;
    if (
      (intent === "code_debug" ||
        intent === "math" ||
        intent === "concept_deep_dive") &&
      tier === "easy"
    ) {
      tier = "complex";
    }
    return { tier, intent, source: "granite_micro" };
  } catch {
    return null;
  }
}

export class HybridDecisionRouterClient implements IDecisionRouter {
  private readonly _ai: WorkersAiBindingLike | null;
  private readonly _gatewayId: string | null;

  public constructor(
    ai: WorkersAiBindingLike | null,
    gatewayId: string | null,
  ) {
    this._ai = ai;
    this._gatewayId = gatewayId;
  }

  public async classifyAsync(
    question: string,
    slideTitle: string,
  ): Promise<RoutingDecision> {
    const fast = matchFastPath(question);
    if (fast) {
      return fast;
    }

    if (!this._ai || ON_TOPIC_GUARD_RE.test(question)) {
      return classifyByRules(question);
    }

    try {
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(
          () => reject(new Error("router_timeout")),
          ROUTER_TIMEOUT_MS,
        );
      });
      const options =
        this._gatewayId !== null
          ? { gateway: { id: this._gatewayId } }
          : undefined;
      const aiPromise = this._ai.run(
        SEMANTIC_ROUTER_MODEL,
        {
          messages: [
            {
              role: "system",
              content:
                'Classify the student question for an AI/Python/ML/DL bootcamp slide tutor. Reply with ONLY valid JSON: {"tier":"easy"|"medium"|"complex","intent":"concept"|"code_debug"|"math"|"homework_fishing"|"off_topic"}. Any software engineering, programming, git, terminal, debugging, math, data, AI, ML, DL, or cloud question is ON TOPIC. Clarifications or corrections about your previous answer and requests for analogies including sports examples are always on topic. Only use "off_topic" for clearly non-technical personal or lifestyle questions (such as weather, recipes, sports scores, or entertainment). Use "homework_fishing" only when asking for complete lab/homework TODO answers.',
            },
            {
              role: "user",
              content: `Slide: ${slideTitle}\nQuestion: ${question}`,
            },
          ],
          max_tokens: 40,
        },
        options,
      );
      const raw = await Promise.race([aiPromise, timeoutPromise]);
      const parsed = parseRouterJson(extractText(raw));
      if (parsed) {
        if (parsed.intent === "off_topic" && ON_TOPIC_GUARD_RE.test(question)) {
          return classifyByRules(question);
        }
        return this._ai.localModel ? { ...parsed, source: "local" } : parsed;
      }
    } catch {
      // Fall through cleanly to deterministic rule fallback.
    }

    return classifyByRules(question);
  }
}

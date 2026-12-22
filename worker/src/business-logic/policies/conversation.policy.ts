import { tutorAction } from "../../../../src/tutor-actions";
import { projectContext, projectName } from "./project.policy";
import type { TutorAskRequestDto } from "#dto/tutor/tutor-ask-request.dto";
import type { RepoMatch } from "#business-logic-abstractions/rest-clients/repo-retriever.interface";
import type { IAiProviderSlot } from "#business-logic-abstractions/rest-clients/ai-provider.interface";
import type { RoutingDecision } from "#business-logic-abstractions/rest-clients/decision-router.interface";
import { presetDecision } from "#business-logic-abstractions/rest-clients/preset";
import {
  buildTutorMessages,
  isQuestionRelatedToCurrentSlide,
} from "./prompt.policy";

const bytes = (s: string) => new TextEncoder().encode(s).length;
const follow =
  /\b(it|that|them|those|more|again|simpler|simplify|elaborate|confused|visuals?|diagram|deeper|example|previous|why is this|explain this)\b|^(why|how|continue|what next)\W*$/i;
const named =
  /\b(neural networks?|deep learning|data leakage|gradient descent|backprop\w*|overfitting|regression|classification|RAG|ReLU|embeddings?|MAE|MSE|RMSE|precision|recall|python|pandas|numpy|tensors?|k-means|module \d+)\b/i;
// A request for an example can introduce a brand new subject.
function isFollowup(q: string) {
  if (!follow.test(q) || named.test(q)) return false;
  const subject = q.match(
    /\b(?:explain|describe|teach me|show me|what is|what are|example of)\s+(.+?)(?:\s+(?:with|using|for)\b|[?!]|$)/i,
  )?.[1];
  return (
    !subject ||
    /^(?:it|this|that|them|those|again|more|why|how|in|the same|your|(?:an? |another |one |some )?(?:different |simple |simpler |new |more )?(?:examples?|visuals?|diagram|way))\b/i.test(
      subject,
    )
  );
}
const slideRef = /\b(this slide|current slide|this page)\b/i;
function corrected(question: string) {
  return question
    .match(
      /\b(?:i (?:asked|meant|said)|my question was)\s+(?:(?:about|regarding|for)\s+)?(.+?)(?=\s*(?:,?\s*(?:and |but )?not\b|[?!]|$))/i,
    )?.[1]
    ?.trim();
}
export function resolveConversation(input: TutorAskRequestDto) {
  const q = input.question;
  const correction = corrected(q);
  const slide = !!presetDecision(q) || slideRef.test(q);
  const history = [
    ...(input.context ?? "").matchAll(/(?:^|\n)Question:\s*([^\n]+)/g),
  ]
    .map((m) => m[1]!.trim())
    .toReversed();
  const last = history.find((line) => !isFollowup(line)) ?? history[0];
  const action = tutorAction(q);
  const followup =
    !!last && !slide && !correction && (!!action || isFollowup(q));
  const latestPair = input.context?.split(/\n(?=Topic:|Question:)/).slice(-2);
  const previousTopic = latestPair
    ?.find((line) => line.startsWith("Topic: "))
    ?.slice(7)
    .split("\n")[0];
  const anchor = previousTopic || (last && (corrected(last) ?? last));
  const project = slide
    ? undefined
    : action && anchor
      ? projectName(anchor)
      : projectContext(correction || q, anchor ?? "", input.deckTitle);
  const topic = project || correction || (followup ? anchor : undefined);
  const related =
    slide ||
    (!topic &&
      isQuestionRelatedToCurrentSlide({
        ...input,
        context: named.test(q) ? undefined : input.context,
      }));
  const request = {
    ...input,
    question: correction
      ? "Please correct the previous explanation and explain " + correction
      : q,
    slideText: related ? input.slideText : "",
    slideTitle: related ? input.slideTitle : "",
    context: correction ? undefined : input.context,
  };
  const lookup = slide
    ? input.slideTitle
    : project
      ? project + " " + q
      : topic || q;
  return { request, lookup, topic, project, followup, correction, related };
}

export function packPrompt(
  resolved: ReturnType<typeof resolveConversation>,
  decision: RoutingDecision,
  slot: IAiProviderSlot,
  matches: RepoMatch[],
  web: string,
) {
  const { request, topic } = resolved;
  const long = slot.model.startsWith("gemini-");
  const compact = slot.provider === "groq" || slot.provider === "local";
  const routine =
    decision.tier !== "complex" &&
    !["math", "code_debug"].includes(decision.intent);
  const history = request.context ?? "";
  const selected = matches.slice(
    0,
    resolved.project || long ? 4 : routine ? 2 : 3,
  );
  // Keep the full current question and instructions. Shorten optional material
  // first, always rebuilding from the original context when a provider fails.
  const budget = long
    ? 24000
    : resolved.project
      ? 7000
      : compact
        ? 8000
        : routine
          ? 3400
          : 6200;
  const make = (context: string, slideText: string) => {
    const messages = buildTutorMessages(
      { ...request, context, slideText },
      decision,
      selected,
      web,
    );
    if (topic)
      messages[1]!.content +=
        "\nThe student means: " + topic + ". Stay on this topic.";
    if (/\b(visuals?|diagram|draw|illustrate)\b/i.test(request.question))
      messages[1]!.content +=
        "\nStart with a small labeled diagram inside a ```text block. Use arrows connecting concrete inputs, steps and outputs. Keep each line under 32 characters. Then explain it.";
    return messages;
  };
  let slideText = request.slideText;

  const overhead = () => bytes(JSON.stringify(make("", slideText)));
  while (
    selected.length > 1 &&
    overhead() + Math.min(history.length, 800) > budget
  )
    selected.pop();
  if (overhead() > budget && slideText.length > 800)
    slideText = slideText.slice(
      0,
      Math.max(800, slideText.length - (overhead() - budget)),
    );
  const historyLimit = Math.min(
    long ? 16000 : compact ? 3200 : 5600,
    Math.max(600, budget - overhead() - 120),
  );
  const tail = history.slice(-historyLimit);
  const start = tail.indexOf("\nQuestion:");
  const recent =
    history.length > historyLimit && start >= 0 ? tail.slice(start + 1) : tail;
  return {
    messages: make(recent, slideText),
    selected,
    historyChars: recent.length,
  };
}

// An exact excerpt demonstrates traceability only. It cannot establish that
// every assertion, interpretation or calculation in the answer is correct.
export function assessAnswer(raw: string, matches: RepoMatch[]) {
  const excerpts: { path: string; quote: string }[] = [];
  const answer = raw
    .replace(
      /^[ \t]*SOURCE (\d+):[ \t]*([^\n]*)$/gm,
      (_, id: string, s: string) => {
        const match = matches[Number(id) - 1];
        const quote = s.trim().replace(/^["“]|["”]$/g, "");
        if (
          match &&
          quote.length >= 24 &&
          quote.length <= 180 &&
          match.snippet.includes(quote) &&
          !excerpts.some((e) => e.path === match.path)
        ) {
          excerpts.push({ path: match.path, quote });
        }
        return "";
      },
    )
    .trim();
  const uncertain =
    /\b(?:i(?:'m| am) (?:not sure|uncertain)|i (?:cannot|can't) (?:verify|confirm|tell)|insufficient (?:information|context)|i don['’]t know)\b/i.test(
      answer,
    );
  const confidence: "uncertain" | "excerpt" | "general" = uncertain
    ? "uncertain"
    : excerpts.length
      ? "excerpt"
      : "general";
  return { answer, confidence, excerpts, sources: excerpts.map((e) => e.path) };
}

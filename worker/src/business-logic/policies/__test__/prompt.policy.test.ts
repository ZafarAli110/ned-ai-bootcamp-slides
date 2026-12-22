import { describe, expect, test } from "bun:test";
import {
  buildSystemPrompt,
  buildTutorMessages,
  isQuestionRelatedToCurrentSlide,
} from "#business-logic/policies/prompt.policy";
import type { TutorAskRequestDto } from "#dto/tutor/tutor-ask-request.dto";

const baseRequest: TutorAskRequestDto = {
  deckTitle: "Module 3 · Day 1",
  slideId: "data-leakage",
  slideTitle: "What is data leakage? (Don't peek at the future)",
  slideText:
    "Data leakage means giving a model information during training such as actual_prep_mins that would not exist at prediction time. Stick to distance_km and is_rainy.",
  question: "",
  webSearch: false,
  softOverflow: false,
};

const easyDecision = {
  tier: "easy" as const,
  intent: "concept" as const,
  source: "rule_fallback" as const,
};

describe("promptPolicy cross-module slide gating", () => {
  test("omits unrelated Data leakage slideText when asked about Module 7 Agent loops", () => {
    const req: TutorAskRequestDto = {
      ...baseRequest,
      question:
        "Agent loop: observe, decide, act, verify Goals, state, context and stopping criteria Tool calling/function calling concepts Structured tool schemas and argument validation Planning and task decomposition Deterministic steps vs model-driven decisions Human-in-the-loop checkpoints Agent evaluation and trace inspection Risks: loops, tool misuse and prompt injection",
    };
    expect(isQuestionRelatedToCurrentSlide(req)).toBe(false);
    const messages = buildTutorMessages(req, easyDecision, [], "");
    const userContent = messages[1]?.content ?? "";
    expect(userContent.startsWith("Student question:")).toBe(true);
    expect(userContent).not.toContain("actual_prep_mins");
    expect(userContent).toContain("ignore unless needed");
  });

  test("keeps full slideText for direct slide requests and matching topic terms", () => {
    const presetReq: TutorAskRequestDto = {
      ...baseRequest,
      question: "Explain this slide simply for a complete beginner.",
    };
    const topicReq: TutorAskRequestDto = {
      ...baseRequest,
      question: "Why is actual_prep_mins leakage?",
    };
    expect(isQuestionRelatedToCurrentSlide(presetReq)).toBe(true);
    expect(isQuestionRelatedToCurrentSlide(topicReq)).toBe(true);
    const messages = buildTutorMessages(topicReq, easyDecision, [], "");
    expect(messages[1]?.content).toContain("actual_prep_mins");
  });

  test("omits repeated slideText on explain more follow-up with prior context", () => {
    const deepenReq: TutorAskRequestDto = {
      ...baseRequest,
      context:
        "Question: Explain this slide simply\nAnswer: Data leakage is peeking at actual_prep_mins.",
      question: "explain more please",
    };
    expect(isQuestionRelatedToCurrentSlide(deepenReq)).toBe(false);
    const messages = buildTutorMessages(deepenReq, easyDecision, [], "");
    expect(messages[1]?.content).not.toContain("Slide content:");
    expect(messages[0]?.content).toContain("do NOT repeat or paraphrase");
  });

  test("resolves pronoun follow-up 'it' from prior neural network chat instead of Data leakage slide", () => {
    const req: TutorAskRequestDto = {
      ...baseRequest,
      context:
        "Question: What is a neural network?\nAnswer: A neural network is like a team of workers who learn by making mistakes and adjusting weights to recognize cats.",
      question: "can you explain it for complete beginner and with visuals?",
    };
    expect(isQuestionRelatedToCurrentSlide(req)).toBe(false);
    const messages = buildTutorMessages(req, easyDecision, [], "");
    const userContent = messages[1]?.content ?? "";
    expect(userContent.indexOf("Previous conversation")).toBeLessThan(
      userContent.indexOf("Student question:"),
    );
    expect(userContent).toContain("neural network");
    expect(userContent.toLowerCase()).not.toContain("data leakage");
    expect(userContent).not.toContain("actual_prep_mins");
  });

  test("buildSystemPrompt injects zero-forward-jargon, controlled comparisons, and terminology precision", () => {
    const prompt = buildSystemPrompt(easyDecision);
    expect(prompt).toContain("Zero-forward-jargon");
    expect(prompt).toContain("holding all other inputs constant");
    expect(prompt).toContain("weight vs slope vs coefficient");
    expect(prompt).toContain("SOURCE 1:");
    expect(prompt).toContain("working snippet for that specific # TODO step");
    expect(prompt).not.toContain("—");
  });
});

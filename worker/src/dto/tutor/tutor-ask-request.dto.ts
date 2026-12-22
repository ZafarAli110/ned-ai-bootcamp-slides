import * as v from "valibot";

export const MAX_QUESTION_CHARS = 500;
export const MAX_SLIDE_CHARS = 3_500;

export const TutorAskRequestSchema = v.strictObject({
  deckTitle: v.optional(
    v.pipe(v.string(), v.trim(), v.maxLength(140)),
    "Bootcamp Slides",
  ),
  slideId: v.optional(v.pipe(v.string(), v.trim(), v.maxLength(80)), "unknown"),
  slideTitle: v.optional(
    v.pipe(v.string(), v.trim(), v.maxLength(160)),
    "Current Slide",
  ),
  slideText: v.optional(
    v.pipe(v.string(), v.trim(), v.maxLength(MAX_SLIDE_CHARS)),
    "",
  ),
  question: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(
      1,
      `Question must be between 1 and ${MAX_QUESTION_CHARS} characters.`,
    ),
    v.maxLength(
      MAX_QUESTION_CHARS,
      `Question must be between 1 and ${MAX_QUESTION_CHARS} characters.`,
    ),
  ),
  context: v.optional(v.pipe(v.string(), v.trim(), v.maxLength(16000))),
  googleTraining: v.optional(v.boolean()),
  webSearch: v.optional(v.boolean(), false),
  softOverflow: v.optional(v.boolean(), false),
});

export type TutorAskRequestDto = v.InferOutput<typeof TutorAskRequestSchema>;

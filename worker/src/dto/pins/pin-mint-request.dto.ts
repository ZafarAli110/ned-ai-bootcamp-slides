import * as v from "valibot";

export const PinMintRequestSchema = v.strictObject({
  ttlHours: v.optional(v.number(), 24),
  pin: v.optional(
    v.nullable(v.pipe(v.string(), v.trim(), v.maxLength(64))),
    null,
  ),
  label: v.optional(
    v.nullable(v.pipe(v.string(), v.trim(), v.maxLength(60))),
    null,
  ),
  oneTime: v.optional(v.boolean(), false),
  count: v.optional(v.number(), 1),
});

export type PinMintRequestDto = v.InferOutput<typeof PinMintRequestSchema>;

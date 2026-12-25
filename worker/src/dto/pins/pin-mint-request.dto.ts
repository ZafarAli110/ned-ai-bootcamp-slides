import * as v from "valibot";

export const PinMintRequestSchema = v.strictObject({
  ttlHours: v.optional(
    v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(24)),
    12,
  ),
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

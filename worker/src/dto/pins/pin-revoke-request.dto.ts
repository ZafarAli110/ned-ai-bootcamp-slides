import * as v from "valibot";

export const PinRevokeRequestSchema = v.strictObject({
  pin: v.optional(
    v.nullable(v.pipe(v.string(), v.trim(), v.maxLength(64))),
    null,
  ),
  revokeAll: v.optional(v.boolean(), false),
  openAccess: v.optional(v.boolean(), false),
});

export type PinRevokeRequestDto = v.InferOutput<typeof PinRevokeRequestSchema>;

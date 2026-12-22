import * as v from "valibot";

export const RosterRevokeRequestSchema = v.strictObject({
  traineeId: v.optional(v.nullable(v.string()), null),
  idHash: v.optional(v.nullable(v.string()), null),
  cohort: v.optional(v.nullable(v.string()), null),
  revokeAll: v.optional(v.boolean(), false),
  openAccess: v.optional(v.boolean(), false),
});

export type RosterRevokeRequestDto = v.InferOutput<
  typeof RosterRevokeRequestSchema
>;

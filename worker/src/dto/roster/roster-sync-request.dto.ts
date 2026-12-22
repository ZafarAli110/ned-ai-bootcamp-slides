import * as v from "valibot";

export const RosterSyncRequestSchema = v.strictObject({
  cohort: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(1, "cohort is required."),
    v.maxLength(64, "cohort must be at most 64 characters."),
  ),
  mode: v.optional(v.picklist(["upsert", "replace_cohort"]), "upsert"),
  idHashes: v.optional(v.array(v.string()), []),
  traineeIds: v.optional(v.array(v.string()), []),
});

export type RosterSyncRequestDto = v.InferOutput<
  typeof RosterSyncRequestSchema
>;

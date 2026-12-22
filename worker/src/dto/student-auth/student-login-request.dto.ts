import * as v from "valibot";

export const StudentLoginRequestSchema = v.strictObject({
  traineeId: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(
      1,
      "Enter a valid LMS Trainee ID (for example, TRN-YYYY-NNNNNN).",
    ),
    v.maxLength(
      64,
      "Enter a valid LMS Trainee ID (for example, TRN-YYYY-NNNNNN).",
    ),
  ),
});

export type StudentLoginRequestDto = v.InferOutput<
  typeof StudentLoginRequestSchema
>;

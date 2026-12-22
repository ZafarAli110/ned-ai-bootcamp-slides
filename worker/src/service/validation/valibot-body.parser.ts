import * as v from "valibot";
import {
  PayloadTooLargeException,
  ValidationException,
} from "#business-logic-abstractions/errors/application.exception";

export const MAX_BODY_BYTES = 16_384;
export const MAX_ROSTER_BODY_BYTES = 131_072;

export async function parseValidatedBodyAsync<
  TSchema extends v.BaseSchema<unknown, unknown, v.BaseIssue<unknown>>,
>(
  request: Request,
  schema: TSchema,
  options: { allowEmpty?: boolean; maxBytes?: number } = {},
): Promise<v.InferOutput<TSchema>> {
  const maxBytes = options.maxBytes ?? MAX_BODY_BYTES;
  const contentLength = request.headers.get("Content-Length");
  if (contentLength && Number(contentLength) > maxBytes) {
    throw new PayloadTooLargeException();
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    throw new ValidationException("Could not read request body.");
  }

  if (new TextEncoder().encode(rawText).length > maxBytes) {
    throw new PayloadTooLargeException();
  }

  let parsedJson: unknown;
  if (options.allowEmpty === true && rawText.trim().length === 0) {
    parsedJson = {};
  } else {
    try {
      parsedJson = JSON.parse(rawText);
    } catch {
      throw new ValidationException("Invalid JSON body.");
    }
  }

  const result = v.safeParse(schema, parsedJson);
  if (!result.success) {
    const firstIssue = result.issues[0];
    const message = firstIssue?.message ?? "Request validation failed.";
    throw new ValidationException(message);
  }
  return result.output;
}

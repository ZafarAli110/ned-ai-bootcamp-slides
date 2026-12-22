import { ApplicationException } from "#business-logic-abstractions/errors/application.exception";
import type { ILogger } from "#business-logic-abstractions/observability/logger.interface";
import type { IClock } from "#business-logic-abstractions/time/clock.interface";
import type { ProblemDetailsDto } from "#dto/problem-details/problem-details.dto";

export function jsonResponse(
  body: object,
  status: number,
  corsHeaders: Record<string, string>,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders,
      ...extraHeaders,
    },
  });
}

export function mapErrorToProblemResponse(
  err: unknown,
  options: {
    instance: string;
    traceId: string;
    clock: IClock;
    logger: ILogger;
    corsHeaders: Record<string, string>;
  },
): Response {
  const timestamp = options.clock.nowIso();

  if (err instanceof ApplicationException) {
    const problem: ProblemDetailsDto = {
      type: err.type,
      title: err.title,
      status: err.status,
      detail: err.message,
      instance: options.instance,
      traceId: options.traceId,
      timestamp,
      error: err.message,
      ...(err.extensions.authRequired === undefined
        ? {}
        : { authRequired: err.extensions.authRequired }),
      ...(err.extensions.rosterRequired === undefined
        ? {}
        : { rosterRequired: err.extensions.rosterRequired }),
      ...(err.extensions.pinRequired === undefined
        ? {}
        : { pinRequired: err.extensions.pinRequired }),
      ...(err.extensions.reason === undefined
        ? {}
        : { reason: err.extensions.reason }),
      ...(err.extensions.retryable === undefined
        ? {}
        : { retryable: err.extensions.retryable }),
      ...(err.extensions.retryAfterSec === undefined
        ? {}
        : { retryAfterSec: err.extensions.retryAfterSec }),
      ...(err.extensions.quota === undefined
        ? {}
        : { quota: err.extensions.quota }),
    };

    if (err.status >= 500) {
      options.logger.error("request_failed", {
        status: err.status,
        type: err.type,
        instance: options.instance,
        traceId: options.traceId,
      });
    } else {
      options.logger.warn("request_rejected", {
        status: err.status,
        type: err.type,
        instance: options.instance,
        traceId: options.traceId,
      });
    }

    return new Response(JSON.stringify(problem), {
      status: err.status,
      headers: {
        "Content-Type": "application/problem+json; charset=utf-8",
        ...options.corsHeaders,
        ...err.headers,
      },
    });
  }

  options.logger.error("unhandled_error", {
    instance: options.instance,
    traceId: options.traceId,
    message: err instanceof Error ? err.message : String(err),
  });

  const problem: ProblemDetailsDto = {
    type: "urn:ned-tutor:error:internal",
    title: "Internal Server Error",
    status: 500,
    detail: "An unexpected error occurred.",
    instance: options.instance,
    traceId: options.traceId,
    timestamp,
    error: "An unexpected error occurred.",
  };

  return new Response(JSON.stringify(problem), {
    status: 500,
    headers: {
      "Content-Type": "application/problem+json; charset=utf-8",
      ...options.corsHeaders,
    },
  });
}

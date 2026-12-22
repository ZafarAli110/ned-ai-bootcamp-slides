import type { QuotaSnapshotDto } from "#dto/tutor/tutor-ask-response.dto";

export interface ProblemExtensionMembers {
  readonly authRequired?: boolean;
  readonly rosterRequired?: boolean;
  readonly pinRequired?: boolean;
  readonly reason?: string;
  readonly retryable?: boolean;
  readonly retryAfterSec?: number;
  readonly quota?: QuotaSnapshotDto;
}

export class ApplicationException extends Error {
  public readonly status: number;
  public readonly type: string;
  public readonly title: string;
  public readonly extensions: ProblemExtensionMembers;
  public readonly headers: Record<string, string>;

  public constructor(
    message: string,
    status: number,
    errorKind: string,
    title: string,
    extensions: ProblemExtensionMembers = {},
    headers: Record<string, string> = {},
  ) {
    super(message);
    this.name = this.constructor.name;
    this.status = status;
    this.type = `urn:ned-tutor:error:${errorKind}`;
    this.title = title;
    this.extensions = extensions;
    this.headers = headers;
  }
}

export class ValidationException extends ApplicationException {
  public constructor(message: string) {
    super(message, 400, "validation", "Bad Request");
  }
}

export class PayloadTooLargeException extends ApplicationException {
  public constructor(message = "Request body is too large.") {
    super(message, 413, "payload-too-large", "Payload Too Large");
  }
}

export class ForbiddenOriginException extends ApplicationException {
  public constructor(message = "Origin not allowed.") {
    super(message, 403, "forbidden-origin", "Forbidden");
  }
}

export class UnauthorizedException extends ApplicationException {
  public constructor(
    message: string,
    options: {
      authRequired?: boolean;
      rosterRequired?: boolean;
      pinRequired?: boolean;
      reason?: string;
    } = {},
  ) {
    super(message, 401, "unauthorized", "Unauthorized", options);
  }
}

export class TooManyRequestsException extends ApplicationException {
  public constructor(
    message: string,
    options: {
      quota?: QuotaSnapshotDto;
      retryable?: boolean;
      retryAfterSec?: number;
    } = {},
  ) {
    const headers: Record<string, string> =
      options.retryAfterSec === undefined
        ? {}
        : { "Retry-After": String(options.retryAfterSec) };
    super(
      message,
      429,
      "too-many-requests",
      "Too Many Requests",
      options,
      headers,
    );
  }
}

export class ConfigurationException extends ApplicationException {
  public constructor(message: string) {
    super(message, 503, "configuration", "Service Unavailable");
  }
}

export class UpstreamEmptyException extends ApplicationException {
  public constructor(
    message = "The model returned an empty answer. Please rephrase.",
  ) {
    super(message, 502, "upstream-empty", "Bad Gateway");
  }
}

export class UpstreamUnavailableException extends ApplicationException {
  public constructor(message = "AI service is temporarily unavailable.") {
    super(message, 503, "service-unavailable", "Service Unavailable");
  }
}

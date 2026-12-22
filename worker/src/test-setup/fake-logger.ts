import type { ILogger } from "#business-logic-abstractions/observability/logger.interface";

export const fakeLogger: ILogger = {
  info: () => {},
  warn: () => {},
  error: () => {},
};

import type { ILogger } from "#business-logic-abstractions/observability/logger.interface";

export class StructuredJsonLogger implements ILogger {
  public info(event: string, data: Record<string, unknown>): void {
    console.log(JSON.stringify({ level: "info", event, ...data }));
  }

  public warn(event: string, data: Record<string, unknown>): void {
    console.warn(JSON.stringify({ level: "warn", event, ...data }));
  }

  public error(event: string, data: Record<string, unknown>): void {
    console.error(JSON.stringify({ level: "error", event, ...data }));
  }
}

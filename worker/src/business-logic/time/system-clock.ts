import type { IClock } from "#business-logic-abstractions/time/clock.interface";

export class SystemClock implements IClock {
  public nowMs(): number {
    return Date.now();
  }

  public nowIso(): string {
    return new Date(this.nowMs()).toISOString();
  }

  public utcDay(): string {
    return this.nowIso().slice(0, 10);
  }
}

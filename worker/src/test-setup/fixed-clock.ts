import type { IClock } from "#business-logic-abstractions/time/clock.interface";

export function createFixedClock(iso = "2026-12-21T12:00:00.000Z"): IClock {
  const fixedMs = Date.parse(iso);
  return {
    nowMs: () => fixedMs,
    nowIso: () => iso,
    utcDay: () => iso.slice(0, 10),
  };
}

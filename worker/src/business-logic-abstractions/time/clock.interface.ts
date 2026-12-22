export interface IClock {
  nowMs(): number;
  nowIso(): string;
  utcDay(): string;
}

export const CLOCK = Symbol("IClock");

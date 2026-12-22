import type { DurableObjectStubLike } from "#settings/tutor.settings";
import type { DurableObjectSqlLike } from "./tutor-gate.durable-object";

// Reserve before the call. Even failed calls can count against provider limits.
// Counters live in the same daily SQLite shard as the class, across isolates.
export interface Reservation {
  key: string;
  tokens: number;
  output: number;
  cooldown?: number;
}
export function reserve(
  sql: DurableObjectSqlLike,
  request: Reservation,
  now: number,
): boolean {
  const { key, tokens, output, cooldown } = request;
  const cloud = key.startsWith("cloudflare:");
  const groq = key.startsWith("groq:");
  const flash = key.startsWith("google:gemini-");
  const open = key.startsWith("openrouter:");
  const bucket = cloud ? "cloudflare" : open ? "openrouter" : key;
  const minute = Math.floor(now / 60000);
  const old = sql
    .exec<{
      minute: number;
      calls: number;
      units: number;
      daily: number;
      used: number;
      untilMs: number;
    }>("SELECT * FROM provider_usage WHERE bucket=?", bucket)
    .toArray()[0];
  const calls = old?.minute === minute ? old.calls : 0;
  const units = old?.minute === minute ? old.units : 0;
  const daily = old?.daily ?? 0;
  const used = old?.used ?? 0;
  const [rpm, tpm, rpd] = groq
    ? [10, 8000, 100]
    : open
      ? [20, Infinity, 50]
      : flash
        ? [15, 250000, 500]
        : cloud
          ? [Infinity, Infinity, Infinity]
          : [30, 16000, 14400];
  const cost = cloud
    ? Math.ceil(
        key.includes("bge-reranker")
          ? tokens * 0.0003
          : tokens * 0.01 + output * 0.03,
      )
    : tokens + (groq ? output : 0);
  const until = old?.untilMs ?? 0;
  if (
    !cooldown &&
    (now < until ||
      calls >= rpm ||
      daily >= rpd ||
      units + cost > tpm ||
      used + cost > (cloud ? 8000 : groq ? 200000 : Infinity))
  )
    return false;
  const add = cooldown ? 0 : 1;
  sql.exec(
    "INSERT OR REPLACE INTO provider_usage(bucket,minute,calls,units,daily,used,untilMs) VALUES(?,?,?,?,?,?,?)",
    bucket,
    minute,
    calls + add,
    units + cost * add,
    daily + add,
    used + cost * add,
    Math.max(until, cooldown ? now + cooldown : 0),
  );
  return true;
}

export async function reserveAsync(
  stub: DurableObjectStubLike | null,
  request: Reservation,
) {
  if (!stub) return false;
  const response = await stub.fetch("https://gate.internal/provider", {
    method: "POST",
    body: JSON.stringify(request),
  });
  return (
    response.ok &&
    ((await response.json()) as { allowed: boolean }).allowed === true
  );
}

// Estimates pace traffic. Provider-side free accounts enforce the spending ceiling.
export function estimateTokens(text: string) {
  return Math.ceil(new TextEncoder().encode(text).length / 3) + 32;
}

export async function meteredAsync<T>(
  stub: DurableObjectStubLike | null,
  request: Reservation,
  call: () => Promise<T>,
): Promise<T> {
  if (!(await reserveAsync(stub, request))) throw new Error("quota reserved");
  try {
    return await call();
  } catch (error) {
    if (/429|quota|rate.limit|HTTP 50[234]|timeout/i.test(String(error))) {
      const retry = Number((error as { retrySeconds?: number })?.retrySeconds);
      const isOutage = /HTTP 50[234]|timeout/i.test(String(error));
      const minCooldownMs = isOutage ? 300_000 : 60_000;
      await reserveAsync(stub, {
        ...request,
        cooldown: Math.max(
          minCooldownMs,
          Number.isFinite(retry) ? retry * 1000 : 0,
        ),
      });
    }
    throw error;
  }
}

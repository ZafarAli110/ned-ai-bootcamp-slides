import type {
  CachedTutorReply,
  IResponseCache,
} from "#business-logic-abstractions/cache/response-cache.interface";

export interface ExecutionContextLike {
  waitUntil: (promise: Promise<unknown>) => void;
}

function getDefaultCache(): Cache | null {
  const globalCaches = globalThis as unknown as {
    caches?: { default?: Cache };
  };
  return globalCaches.caches?.default ?? null;
}

export class CloudflareEdgeCacheAdapter implements IResponseCache {
  private readonly _ctx: ExecutionContextLike;
  private readonly _cache: Cache | null;

  public constructor(ctx: ExecutionContextLike) {
    this._ctx = ctx;
    this._cache = getDefaultCache();
  }

  public get available() {
    return !!this._cache;
  }
  public async getAsync(keyHash: string): Promise<CachedTutorReply | null> {
    if (!this._cache) {
      return null;
    }
    const req = new Request(`https://cache.internal/ask/${keyHash}`, {
      method: "GET",
    });
    const hit = await this._cache.match(req);
    if (!hit) {
      return null;
    }
    return (await hit.json()) as CachedTutorReply;
  }

  public put(
    keyHash: string,
    value: CachedTutorReply,
    ttlSeconds: number,
  ): void {
    if (!this._cache) {
      return;
    }
    const req = new Request(`https://cache.internal/ask/${keyHash}`, {
      method: "GET",
    });
    const res = new Response(
      JSON.stringify({ ...value, cachedAt: Date.now(), ttlSeconds }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": `public, max-age=${ttlSeconds}`,
        },
      },
    );
    this._ctx.waitUntil(this._cache.put(req, res));
  }
}

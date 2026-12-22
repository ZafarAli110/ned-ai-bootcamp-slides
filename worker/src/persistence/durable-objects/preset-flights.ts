import type { CachedTutorReply } from "#business-logic-abstractions/cache/response-cache.interface";
import type { DurableObjectStubLike } from "#settings/tutor.settings";

interface Flight {
  id: string;
  wait: Promise<CachedTutorReply | null>;
  finish: (reply: CachedTutorReply | null) => void;
}
type Ticket = { id: string } | { reply: CachedTutorReply | null };

// A classroom can click Explain at the same time. Coordinate only fixed public
// presets, after authorization, using the digest of all prompt inputs.
export class PresetFlights {
  private readonly flights = new Map<string, Flight>();
  async handle(request: Request): Promise<Response> {
    const { key, id, reply } = (await request.json()) as {
      key: string;
      id?: string;
      reply?: CachedTutorReply;
    };
    const existing = this.flights.get(key);
    if (id) {
      if (existing?.id === id) existing.finish(reply ?? null);
      return Response.json({});
    }
    if (existing) return Response.json({ reply: await existing.wait });
    if (this.flights.size >= 80) return Response.json({ reply: null });
    const pending = Promise.withResolvers<CachedTutorReply | null>();
    const ticket = crypto.randomUUID();
    const timer = setTimeout(() => this.flights.get(key)?.finish(null), 30000);
    this.flights.set(key, {
      id: ticket,
      wait: pending.promise,
      finish: (value) => {
        clearTimeout(timer);
        this.flights.delete(key);
        pending.resolve(value);
      },
    });
    return Response.json({ id: ticket });
  }
}
export class PresetCoordinator {
  constructor(private readonly stub: DurableObjectStubLike) {}
  async join(key: string): Promise<Ticket> {
    const response = await this.stub.fetch("https://gate.internal/preset", {
      method: "POST",
      body: JSON.stringify({ key }),
    });
    return (await response.json()) as Ticket;
  }
  async finish(key: string, id: string, reply?: CachedTutorReply) {
    await this.stub.fetch("https://gate.internal/preset", {
      method: "POST",
      body: JSON.stringify({ key, id, reply }),
    });
  }
}

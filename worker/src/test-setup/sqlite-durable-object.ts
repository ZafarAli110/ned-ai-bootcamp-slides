import { Database } from "bun:sqlite";
import {
  TutorGate,
  type DurableObjectStateLike,
} from "#persistence/durable-objects/tutor-gate.durable-object";
import type { DurableObjectNamespaceLike } from "#settings/tutor.settings";

export function makeSqliteDoState(): {
  db: Database;
  state: DurableObjectStateLike;
} {
  const db = new Database(":memory:");
  const state: DurableObjectStateLike = {
    storage: {
      sql: {
        exec: <T = Record<string, unknown>>(
          query: string,
          ...bindings: unknown[]
        ) => {
          const rows = db.query(query).all(...(bindings as never[])) as T[];
          return {
            toArray: () => rows,
            one: () => {
              if (rows.length === 0) {
                throw new Error("Expected one row");
              }
              return rows[0]!;
            },
          };
        },
      },
    },
    blockConcurrencyWhile: async <T>(cb: () => Promise<T>) => cb(),
  };
  return { db, state };
}

export function makeSqliteDoBinding(): {
  db: Database;
  binding: DurableObjectNamespaceLike;
} {
  const { db, state } = makeSqliteDoState();
  const gate = new TutorGate(state, {});
  return {
    db,
    binding: {
      idFromName: (name: string) => name,
      get: () => ({
        fetch: (req: RequestInfo | URL, init?: RequestInit) =>
          gate.fetch(new Request(req, init)),
      }),
    },
  };
}

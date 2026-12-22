import { describe, expect, test } from "bun:test";
import { TutorGate } from "#persistence/durable-objects/tutor-gate.durable-object";
import { makeSqliteDoState } from "#test-setup/sqlite-durable-object";

describe("TutorGate SQLite Durable Object", () => {
  test("enforces 200/day quota, ignores uncharged releases, and rejects when full", async () => {
    const { state } = makeSqliteDoState();
    const gate = new TutorGate(state, {});
    await new Promise((resolve) => setTimeout(resolve, 0));

    const q0 = (await (
      await gate.fetch(new Request("https://gate.internal/quota?studentId=s1"))
    ).json()) as { used: number; limit: number; remaining: number };
    expect(q0).toMatchObject({ used: 0, limit: 200, remaining: 200 });

    const acquire = (limit = 2) =>
      gate.fetch(
        new Request("https://gate.internal/acquire", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentId: "s1",
            studentLimit: limit,
            globalLimit: 4000,
          }),
        }),
      );
    const release = (slotToken: string, charged: boolean, limit = 2) =>
      gate.fetch(
        new Request("https://gate.internal/release", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slotToken,
            studentId: "s1",
            studentLimit: limit,
            charged,
          }),
        }),
      );

    const a1 = (await (await acquire()).json()) as { slotToken: string };
    expect(
      (await (await release(a1.slotToken, false)).json()) as Record<
        string,
        unknown
      >,
    ).toMatchObject({
      used: 0,
      remaining: 2,
    });
    const a2 = (await (await acquire()).json()) as { slotToken: string };
    await release(a2.slotToken, true);
    await release(a2.slotToken, true); // A retry cannot count twice.
    const a3 = (await (await acquire()).json()) as { slotToken: string };
    expect(a3.slotToken).toBeTruthy();
    expect((await acquire()).status).toBe(429); // Last question in flight in another tab.
    await release(a3.slotToken, true);

    const blocked = await acquire();
    expect(blocked.status).toBe(429);
    expect((await blocked.json()) as Record<string, unknown>).toMatchObject({
      allowed: false,
      reason: "student_limit",
    });
  });

  test("FIFO queue holds 6th concurrent caller until one releases", async () => {
    const { state } = makeSqliteDoState();
    const gate = new TutorGate(state, {});
    await new Promise((resolve) => setTimeout(resolve, 0));

    const tokens: string[] = [];
    for (let i = 0; i < 5; i += 1) {
      const res = await gate.fetch(
        new Request("https://gate.internal/acquire", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentId: `s${i}`,
            studentLimit: 200,
            globalLimit: 4000,
          }),
        }),
      );
      tokens.push(((await res.json()) as { slotToken: string }).slotToken);
    }

    let sixthDone = false;
    const sixth = gate
      .fetch(
        new Request("https://gate.internal/acquire", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentId: "s6",
            studentLimit: 200,
            globalLimit: 4000,
          }),
        }),
      )
      .then(async (res) => {
        sixthDone = true;
        return (await res.json()) as { allowed: boolean };
      });

    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(sixthDone).toBe(false);

    await gate.fetch(
      new Request("https://gate.internal/release", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slotToken: tokens[0],
          studentId: "s0",
          studentLimit: 200,
          charged: true,
        }),
      }),
    );
    expect((await sixth).allowed).toBe(true);
  });

  test("stores expiring shared and single-device PINs and stays locked on expiry", async () => {
    const { db, state } = makeSqliteDoState();
    const gate = new TutorGate(state, {});
    await new Promise((resolve) => setTimeout(resolve, 0));

    await gate.fetch(
      new Request("https://gate.internal/pins/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pins: [
            {
              pinHash: "hash-1x",
              label: "Test",
              expiresAt: Date.now() + 60_000,
              singleDevice: true,
            },
          ],
        }),
      }),
    );

    const claim = (sid: string) =>
      gate.fetch(
        new Request("https://gate.internal/pins/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pinHash: "hash-1x",
            studentId: sid,
            hasStaticPin: false,
          }),
        }),
      );

    expect((await claim("s1")).status).toBe(200);
    expect((await claim("s1")).status).toBe(200);
    const s2 = await claim("s2");
    expect(s2.status).toBe(401);
    expect(((await s2.json()) as { reason: string }).reason).toBe(
      "already_claimed",
    );

    db.query("UPDATE access_pins SET expires_at = ?").run(Date.now() - 1000);
    const exp = await claim("s1");
    expect(exp.status).toBe(401);
    expect(((await exp.json()) as { reason: string }).reason).toBe("expired");
  });

  test("syncs, replaces, verifies, rate-limits, and revokes hashed roster entries", async () => {
    const { state } = makeSqliteDoState();
    const gate = new TutorGate(state, {});
    await new Promise((resolve) => setTimeout(resolve, 0));

    const syncRes = await gate.fetch(
      new Request("https://gate.internal/roster/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cohort: "PSEB-AI-KHI-03",
          mode: "upsert",
          entries: [
            { idHash: "h1", studentKey: "trn_1", cohort: "PSEB-AI-KHI-03" },
            { idHash: "h2", studentKey: "trn_2", cohort: "PSEB-AI-KHI-03" },
          ],
        }),
      }),
    );
    expect(syncRes.status).toBe(200);
    expect((await syncRes.json()) as Record<string, unknown>).toMatchObject({
      ok: true,
      syncedCount: 2,
      totalActive: 2,
    });

    const replaceRes = await gate.fetch(
      new Request("https://gate.internal/roster/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cohort: "PSEB-AI-KHI-03",
          mode: "replace_cohort",
          entries: [
            { idHash: "h2", studentKey: "trn_2", cohort: "PSEB-AI-KHI-03" },
          ],
        }),
      }),
    );
    expect((await replaceRes.json()) as Record<string, unknown>).toMatchObject({
      totalActive: 1,
    });

    const verifyOk = await gate.fetch(
      new Request("https://gate.internal/roster/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idHash: "h2", rateLimitKey: "ip-ok" }),
      }),
    );
    expect(verifyOk.status).toBe(200);

    for (let i = 0; i < 25; i += 1) {
      const bad = await gate.fetch(
        new Request("https://gate.internal/roster/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idHash: "missing", rateLimitKey: "ip-bad" }),
        }),
      );
      expect(bad.status).toBe(401);
    }
    const throttled = await gate.fetch(
      new Request("https://gate.internal/roster/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idHash: "h2", rateLimitKey: "ip-bad" }),
      }),
    );
    expect(throttled.status).toBe(429);

    const revokeRes = await gate.fetch(
      new Request("https://gate.internal/roster/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idHash: "h2", openAccess: false }),
      }),
    );
    expect((await revokeRes.json()) as Record<string, unknown>).toMatchObject({
      enforced: true,
      activeCount: 0,
    });
  });
});

const post = (gate: TutorGate, path: string, args: Record<string, unknown>) =>
  gate.fetch(
    new Request("https://gate.internal/" + path, {
      method: "POST",
      body: JSON.stringify({
        studentId: "learner",
        studentLimit: 1,
        ...args,
      }),
    }),
  );
test("a slow response survives a gate restart and is counted exactly once", async () => {
  const { state, db } = makeSqliteDoState();
  const first = new TutorGate(state, {});
  const { slotToken } = (await (await post(first, "acquire", {})).json()) as {
    slotToken: string;
  };
  const restored = new TutorGate(state, {});
  expect((await post(restored, "acquire", {})).status).toBe(429);
  for (let i = 0; i < 2; i++) {
    const res = await post(new TutorGate(state, {}), "release", {
      slotToken,
      charged: true,
      outputTokens: 114,
    });
    expect(await res.json()).toMatchObject({
      used: 1,
      outputTokens: 114,
      remaining: 0,
    });
  }
  db.close();
});

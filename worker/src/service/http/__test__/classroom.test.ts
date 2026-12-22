import { expect, test } from "bun:test";
import worker, { LearningRoom, PollRoom, type Env } from "../../../index";
import {
  makeSqliteDoBinding,
  makeSqliteDoState,
} from "#test-setup/sqlite-durable-object";
import { outputCount } from "#rest-clients/ai-gateway/output-count";

function room<T extends typeof LearningRoom | typeof PollRoom>(Room: T) {
  const { db, state } = makeSqliteDoState();
  const instance = new Room({
    storage: {
      ...state.storage,
      setAlarm: async () => {},
      transactionSync: (fn) => db.transaction(fn)(),
    },
  });
  return {
    instance,
    binding: {
      idFromName: (name: string) => name,
      get: () => ({
        fetch: (url: RequestInfo | URL, init?: RequestInit) =>
          instance.fetch(new Request(url, init)),
      }),
    },
  };
}
test("80 voters, atomic replacements, hidden totals, frozen results and expiry", async () => {
  const { instance } = room(PollRoom);
  const now = Date.now();
  const run = (route: string, body: unknown = {}, learner = "", time = now) =>
    instance.handle({ route, body, learner }, time);
  const draft = run("POST /admin/polls", {
    prompt: "Break?",
    choices: ["Now", "Later"],
    seconds: 45,
  });
  const { poll } = (await draft.json()) as { poll: { id: string } };
  const path = "POST /admin/polls/" + poll.id + "/action";
  run(path, { action: "start", revision: 1 });
  const vote = "POST /polls/" + poll.id + "/vote";
  const b = { choice: 1, requestId: crypto.randomUUID(), revision: 0 };
  const results = await Promise.all(
    Array.from({ length: 80 }, (_, i) =>
      instance.fetch(
        new Request("https://room/", {
          method: "POST",
          body: JSON.stringify({ route: vote, learner: "s" + i, body: b }),
        }),
      ),
    ),
  );
  expect(results.every((r) => r.status === 200)).toBe(true);
  const cast = (body: unknown) =>
    instance.fetch(
      new Request("https://room/", {
        method: "POST",
        body: JSON.stringify({ route: vote, learner: "s0", body }),
      }),
    );
  expect(await (await cast(b)).json()).toMatchObject({
    poll: { total: 80 },
  });
  expect((await cast({ ...b, requestId: crypto.randomUUID() })).status).toBe(
    409,
  );
  await cast({ choice: 0, requestId: crypto.randomUUID(), revision: 1 });
  expect(
    JSON.stringify(await run("GET /polls/current", {}, "s1").json()),
  ).not.toContain("totals");
  expect(run(vote, b, "late", now + 45000).status).toBe(409);
  expect(
    await run(path, { action: "reveal", revision: 3 }).json(),
  ).toMatchObject({ poll: { total: 80, totals: [1, 79] } });
  expect(
    await run("GET /polls/current", {}, "s1", now + 86400001).json(),
  ).toEqual({ poll: null });
});
test("consented learning and polls never invoke AI, metrics count real cache lookups", async () => {
  const learning = room(LearningRoom),
    poll = room(PollRoom);
  let aiCalls = 0;
  const env: Env = {
    TUTOR_GATE: makeSqliteDoBinding().binding,
    ADMIN_TOKEN: "roster",
    PRESENTER_TOKEN: "teacher",
    PRESENTER_COHORT: "A",
    LEARNING_ROOM: learning.binding,
    POLL_ROOM: poll.binding,
    LEARNING_SYNC: "1",
    LEARNING_ANALYTICS: "1",
    CACHE_METRICS: "1",
    TUTOR_FEEDBACK: "1",
    LIVE_POLLS: "1",
    AI: {
      run: async (model) => {
        aiCalls++;
        if (model.includes("rerank")) return { response: [] };
        return { response: "An example.", usage: { completion_tokens: 37 } };
      },
    },
  };
  const jobs: Promise<unknown>[] = [];
  const send = (
    path: string,
    body?: unknown,
    token = "",
    admin = "",
    method = body ? "POST" : "GET",
  ) =>
    worker.fetch(
      new Request("https://tutor.test" + path, {
        method,
        headers: {
          "content-type": "application/json",
          "X-Student-Token": token,
          "X-Admin-Token": admin,
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      }),
      env,
      { waitUntil: (p) => jobs.push(p) },
    );
  const traineeId = "TRN-2026-000001";
  await send(
    "/admin/roster",
    { cohort: "cohort-A", traineeIds: [traineeId] },
    "",
    "roster",
  );
  const { token } = (await (
    await send("/auth/student", { traineeId })
  ).json()) as { token: string };
  expect(token).toBeTruthy();
  expect((await send("/admin/learning/summary", undefined, token)).status).toBe(
    403,
  );
  expect((await send("/learning/progress")).status).toBe(401);
  expect(
    (await send("/learning/preferences", { enabled: true }, token)).status,
  ).toBe(200);
  const event = {
    eventId: crypto.randomUUID(),
    expectedRevision: 0,
    topicId: "m03.split",
    kind: "feedback",
    value: "confused",
    contentVersion: "m03-v1",
  };
  for (let i = 0; i < 2; i++)
    expect((await send("/learning/events", event, token)).status).toBe(200);
  expect(
    (await send("/learning/events", { ...event, value: "clear" }, token))
      .status,
  ).toBe(409);
  expect(
    (await send("/learning/events", { ...event, question: "private" }, token))
      .status,
  ).toBe(400);
  const check = {
    attemptId: crypto.randomUUID(),
    questionId: "Q1",
    version: 1,
    optionId: "B",
    contentVersion: "m03-v1",
  };
  expect(
    await (await send("/learning/quiz/submit", check, token)).json(),
  ).toMatchObject({ answers: { Q1: { correct: true } } });
  expect(
    await (
      await send("/admin/learning/summary", undefined, "", "teacher")
    ).json(),
  ).toMatchObject({ participants: null });
  expect(
    (await send("/learning/progress", undefined, token, "", "DELETE")).status,
  ).toBe(200);
  expect(
    await (await send("/learning/progress", undefined, token)).json(),
  ).toMatchObject({ enabled: false, answers: {} });
  expect((await send("/polls/current", undefined, token)).status).toBe(200);
  expect(aiCalls).toBe(0);
  const saved = Object.getOwnPropertyDescriptor(globalThis, "caches");
  let cached: Response | undefined;
  Object.defineProperty(globalThis, "caches", {
    configurable: true,
    value: {
      default: {
        match: async () => cached?.clone(),
        put: async (_: Request, r: Response) => {
          cached = r;
        },
      },
    },
  });
  try {
    const ask = () =>
      send(
        "/ask",
        {
          slideId: "checkout",
          question: "Explain this slide simply for a complete beginner.",
        },
        token,
      );
    expect(await (await ask()).json()).toMatchObject({
      cacheStatus: "miss",
      outputLimit: 1024,
      outputTokens: 37,
      quota: { used: 1, measuredReplies: 1, outputTokens: 37 },
    });
    await Promise.all(jobs);
    const before = aiCalls;
    const cachedReply = (await (await ask()).json()) as { receipt: string };
    expect(cachedReply).toMatchObject({
      cached: true,
      cacheStatus: "hit",
    });
    await Promise.all(jobs);
    expect(
      await (
        await send("/admin/learning/cache", undefined, "", "teacher")
      ).json(),
    ).toMatchObject({ total: 2, hits: 1, misses: 1, rate: 0.5 });
    expect(await (await send("/quota", undefined, token)).json()).toMatchObject(
      { used: 1, measuredReplies: 1, outputTokens: 37 },
    );
    expect(aiCalls).toBe(before);
    for (const rating of ["helpful", "partial", "remove"]) {
      expect(
        (
          await send(
            "/learning/feedback",
            { receipt: cachedReply.receipt, rating },
            token,
          )
        ).status,
      ).toBe(200);
    }
    expect(
      (
        await send(
          "/learning/feedback",
          { receipt: cachedReply.receipt + "x", rating: "helpful" },
          token,
        )
      ).status,
    ).toBe(403);
    expect(
      (await send("/admin/learning/feedback", undefined, token)).status,
    ).toBe(403);
    expect(aiCalls).toBe(before);
    const personal = await send(
      "/ask",
      { question: "Can you explain my own example?", slideId: "checkout" },
      token,
    );
    expect(await personal.json()).toMatchObject({
      cacheStatus: "private",
      cached: false,
    });
    const follow = {
      question: "Why square it?",
      context: "Earlier private question",
      slideId: "checkout",
    };
    const response = await (await send("/ask", follow, token)).json();
    expect(response).toMatchObject({ cacheStatus: "private", cached: false });
    expect(aiCalls).toBeGreaterThan(before);
    expect(
      await (
        await send("/ask", { ...follow, context: "x".repeat(16001) }, token)
      ).status,
    ).toBe(400);
    expect(
      await (
        await send("/admin/learning/cache", undefined, "", "teacher")
      ).json(),
    ).toMatchObject({ total: 2 });
    expect(await cached!.clone().text()).not.toContain(
      "Earlier private question",
    );
    expect(await cached!.clone().text()).not.toContain("receipt");
  } finally {
    if (saved) Object.defineProperty(globalThis, "caches", saved);
    else Reflect.deleteProperty(globalThis, "caches");
  }
});
test("provider counts distinguish absent and zero", () => {
  expect(outputCount({ usageMetadata: { candidatesTokenCount: 99 } })).toBe(99);
  expect(outputCount({ usage: { completion_tokens: 0 } })).toBe(0);
  expect(outputCount({ usage: { total_tokens: 300 } })).toBeUndefined();
});

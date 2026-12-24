import { expect, test } from "bun:test";
import worker from "../../../index";
import type { Env } from "#settings/tutor.settings";
import {
  makeSqliteDoBinding,
  makeSqliteDoState,
} from "#test-setup/sqlite-durable-object";
import { reserve } from "#persistence/durable-objects/provider-budget";
import { TutorGate } from "#persistence/durable-objects/tutor-gate.durable-object";
import {
  assessAnswer,
  packPrompt,
  resolveConversation,
} from "#business-logic/policies/conversation.policy";
import { BgeRepoRetrieverClient } from "#rest-clients/retrieval/bge-repo-retriever.client";
import type { TutorAskResponseDto } from "#dto/tutor/tutor-ask-response.dto";
import { parseTutorSettings } from "#settings/tutor.settings";

const slide = {
  slideId: "checkout",
  slideTitle: "What is data leakage?",
  slideText: "Do not use actual_prep_mins at checkout.",
  deckTitle: "Module 3",
  webSearch: false,
  softOverflow: false,
};
const ask = async (
  env: Env,
  student: string,
  question: string,
  context?: string,
) => {
  const reply = await worker.fetch(
    new Request("https://class.test/ask", {
      method: "POST",
      headers: { "X-Student-Id": student, "Content-Type": "application/json" },
      body: JSON.stringify({ ...slide, question, context }),
    }),
    env,
    { waitUntil: () => {} },
  );
  expect(reply.status).toBe(200);
  return (await reply.json()) as TutorAskResponseDto;
};

test("60 anonymous browsers share a preset but never a private follow-up", async () => {
  let generations = 0;
  const env: Env = {
    TUTOR_GATE: makeSqliteDoBinding().binding,
    AI: {
      run: async (model) => {
        if (model.includes("reranker")) return { response: [] };
        if (model.includes("granite"))
          return { response: '{"tier":"medium","intent":"concept"}' };
        generations++;
        await Bun.sleep(25);
        return { response: "At checkout, use only the estimated time." };
      },
    },
  };
  const preset = "Explain this slide simply for a complete beginner.";
  const replies = await Promise.all(
    Array.from({ length: 60 }, (_, i) => ask(env, "anon-" + i, preset)),
  );
  expect(generations).toBe(1);
  expect(replies.filter((x) => x.cached)).toHaveLength(59);
  expect(replies.filter((x) => x.quota?.used === 1)).toHaveLength(1);
  await Promise.all(
    ["one", "two"].map((name) => ask(env, name, preset, "Question: " + name)),
  );
  expect(generations).toBe(3);
});

test("neural network conversation ignores the checkout slide, even after a wrong answer", async () => {
  const prompts: string[] = [];
  const env: Env = {
    TUTOR_GATE: makeSqliteDoBinding().binding,
    AI: {
      run: async (model, input) => {
        if (model.includes("granite"))
          return { response: '{"tier":"easy","intent":"off_topic"}' };
        if (model.includes("reranker")) {
          expect(String(input.query)).toMatch(/neural networks/i);
          expect(String(input.query)).not.toContain("leakage");
          throw new Error("offline reranker");
        }
        prompts.push(JSON.stringify(input.messages));
        return {
          response:
            "A neural network connects calculations.\n```text\nNumbers → neurons → prediction\n```",
        };
      },
    },
  };
  const first = await ask(env, "s", "explain neural networks");
  const context = "Question: explain neural networks\nAnswer: " + first.answer;
  const second = await ask(
    env,
    "s",
    "can you explain it for complete beginner and with visuals?",
    context,
  );
  const third = await ask(
    env,
    "s",
    "I asked regarding neural networks and not data leakage?",
    context + "\nQuestion: explain it\nAnswer: A loan is approved.",
  );
  expect(prompts).toHaveLength(3);
  expect(prompts[1]).toContain("neural networks");
  expect(prompts[1]).not.toContain("leakage");
  expect(prompts[2]).not.toContain("loan is approved");
  for (const answer of [first, second, third]) {
    expect(answer.slideRelevant).toBe(false);
    expect(answer.confidence).toBe("general");
    expect(answer.sources).toEqual([]);
  }
});

test("unrelated matches and fabricated quotes confer no confidence", async () => {
  const search = new BgeRepoRetrieverClient(null, null);
  const matches = await search.retrieveAsync("neural networks", 10);
  expect(matches[0]?.path).toBe("guide/What is a neural network?");
  expect(matches.some((x) => x.path.startsWith("curriculum/module-04"))).toBe(
    true,
  );
  expect(matches.some((x) => x.path.startsWith("week1/"))).toBe(false);
  expect(
    (
      await search.retrieveAsync("how does a computer learn from its mistakes")
    ).some((x) => /loss function|backpropagation|gradient/i.test(x.path)),
  ).toBe(true);
  const quote = matches[0]!.snippet.slice(0, 44).trim();
  expect(assessAnswer("Example.\nSOURCE 1: " + quote, matches)).toMatchObject({
    confidence: "excerpt",
    sources: [matches[0]!.path],
    answer: "Example.",
  });
  expect(
    assessAnswer(
      "Example.\nSOURCE 1: completely invented words\nSOURCE 7: " + quote,
      matches,
    ).sources,
  ).toEqual([]);
  expect(
    assessAnswer("I cannot verify this.\nSOURCE 1: " + quote, matches)
      .confidence,
  ).toBe("uncertain");
});

test("a smaller fallback gets the newest exchange and topic", () => {
  const req = resolveConversation({
    ...slide,
    question: "Explain it more simply",
    context:
      "Question: neural networks\nAnswer: " +
      "x".repeat(12000) +
      "\nQuestion: more\nAnswer: newest",
  });
  const pack = (model: string) =>
    packPrompt(
      req,
      { intent: "concept", tier: "medium", source: "fast_path" },
      {
        model,
        provider: model.includes("gemini") ? "google" : "groq",
        runAsync: async () => ({ answer: "", model }),
      },
      [],
      "",
    );
  const small = pack("qwen/qwen3.8-27b");
  expect(small.historyChars).toBeLessThanOrEqual(3200);
  expect(pack("gemini-3.1-flash-lite").historyChars).toBeGreaterThan(12000);
  expect(small.messages[1]?.content).toContain("newest");
  expect(small.messages[1]?.content).toContain("neural networks");
});

test("the SQLite ledger enforces model, cooldown and daily free limits", () => {
  const { state } = makeSqliteDoState();
  const gate = new TutorGate(state, {});
  expect(gate).toBeDefined();
  const use = (
    key: string,
    now: number,
    tokens = 500,
    output = 200,
    cooldown = 0,
  ) => reserve(state.storage.sql, { key, tokens, output, cooldown }, now);
  for (let i = 0; i < 10; i++) expect(use("groq:qwen", 0)).toBe(true);
  expect(use("groq:qwen", 0)).toBe(false);
  expect(use("groq:qwen", 60000, 9000)).toBe(false);
  use("groq:qwen", 60000, 0, 0, 120000);
  expect(use("groq:qwen", 120000)).toBe(false);
  expect(use("groq:qwen", 180000)).toBe(true);
  for (let i = 0; i < 50; i++)
    expect(use("openrouter:free", i * 60000)).toBe(true);
  expect(use("openrouter:other", 51 * 60000)).toBe(false);
  expect(use("cloudflare:gemma", 0, 800000, 0)).toBe(true);
  expect(use("cloudflare:bge-reranker", 60000)).toBe(false);
});

test("the default class ceiling covers 60 learners at 200 questions each", () => {
  const settings = parseTutorSettings({
    AI: { run: async () => null },
    GEMINI_API_KEY: "unconfirmed",
  });
  expect(settings.geminiApiKey).toBeNull();
  expect(settings.dailyStudentLimit).toBe(200);
  expect(settings.globalDailyLimit).toBeGreaterThanOrEqual(60 * 200);
});

test("exhaustion returns a relevant course extract with no usage charge", async () => {
  const env: Env = {
    TUTOR_GATE: makeSqliteDoBinding().binding,
    AI: {
      run: async () => {
        throw new Error("429 rate limit");
      },
    },
  };
  const response = await ask(env, "s", "Explain neural networks");
  expect(response.provider).toBe("course");
  expect(response.sources[0]).toBe("guide/What is a neural network?");
  expect(response.answer).toContain("5 minutes too low");
  expect(response.quota?.used).toBe(0);
  expect(response.cached).toBe(false);
});

test("Qwen runs first, a 429 skips it class-wide, paid credentials stay unused", async () => {
  const saved = globalThis.fetch;
  const calls: string[] = [];
  const env: Env = {
    TUTOR_GATE: makeSqliteDoBinding().binding,
    GROQ_API_KEY: "test",
    GEMINI_API_KEY: "unconfirmed",
    GITHUB_MODELS_TOKEN: "ignored",
    MISTRAL_API_KEY: "ignored",
    NVIDIA_API_KEY: "ignored",
    OPENROUTER_API_KEY: "test",
    OPENROUTER_FREE_ENABLED: "1",
    AI: {
      run: async () => {
        throw new Error("unavailable");
      },
    },
  };
  try {
    globalThis.fetch = (async (url: RequestInfo | URL, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body));
      calls.push(new URL(String(url)).host + "/" + body.model);
      if (calls.length === 1)
        return Response.json({
          choices: [
            { message: { content: "A neural network learns patterns." } },
          ],
        });
      if (
        body.model === "openrouter/free" &&
        Object.values(body.provider.max_price).length === 3 &&
        Object.values(body.provider.max_price).every((price) => price === 0)
      )
        return Response.json({
          choices: [{ message: { content: "A free reply." } }],
        });
      return new Response("", {
        status: 429,
        headers: { "retry-after": "90" },
      });
    }) as typeof fetch;
    expect((await ask(env, "one", "Explain neural networks")).model).toBe(
      "qwen/qwen3.8-27b",
    );
    expect((await ask(env, "two", "Explain neural networks")).provider).toBe(
      "openrouter",
    );
    expect((await ask(env, "three", "Explain neural networks")).provider).toBe(
      "openrouter",
    );
    expect(calls).toEqual([
      "api.groq.com/qwen/qwen3.8-27b",
      "api.groq.com/qwen/qwen3.8-27b",
      "api.groq.com/openai/gpt-oss-20b",
      "api.groq.com/openai/gpt-oss-120b",
      "openrouter.ai/openrouter/free",
      "openrouter.ai/openrouter/free",
    ]);
  } finally {
    globalThis.fetch = saved;
  }
});

test("a named new subject and an explicit slide request override the last topic", () => {
  const context =
    "Topic: Data leakage\nQuestion: Explain this slide\nAnswer: Data leakage uses future information.";
  const resolve = (question: string) =>
    resolveConversation({ ...slide, question, context });
  expect(resolve("What are neural networks?").related).toBe(false);
  expect(resolve("Explain transformers with an example").lookup).toBe(
    "Explain transformers with an example",
  );
  expect(resolve("Show me another example").lookup).toBe("Data leakage");
  expect(resolve("Explain this slide").related).toBe(true);
  expect(
    resolve("I asked about neural networks, not data leakage?").request
      .question,
  ).not.toContain("leakage");
});

test("Google free tier requires Pakistan cf.country and no PII, ignoring the legacy checkbox", async () => {
  const saved = globalThis.fetch;
  const env: Env = {
    TUTOR_GATE: makeSqliteDoBinding().binding,
    GOOGLE_FREE_PROJECT_CONFIRMED: "1",
    GEMINI_API_KEY: "fixture",
    AI: { run: async () => ({ response: "A neuron combines numbers." }) },
  };
  const send = async (
    country: string | undefined,
    googleTraining: boolean,
    context = "",
  ) => {
    const request = new Request("https://class.test/ask", {
      method: "POST",
      headers: {
        "X-Student-Id": "training-test",
        "Content-Type": "application/json",
        "CF-IPCountry": "PK",
      },
      body: JSON.stringify({
        ...slide,
        question: "Explain neural networks",
        googleTraining,
        context,
      }),
    });
    Object.assign(request, { cf: { country } });
    const res = await worker.fetch(request, env, { waitUntil: () => {} });
    return ((await res.json()) as TutorAskResponseDto).provider;
  };
  let calls = 0;
  try {
    globalThis.fetch = (async () => {
      calls++;
      return Response.json({
        candidates: [
          { content: { parts: [{ text: "A neuron combines inputs." }] } },
        ],
      });
    }) as unknown as typeof fetch;
    expect(await send(undefined, true)).toBe("cloudflare");
    expect(await send("GB", true)).toBe("cloudflare");
    expect(await send("PK", false)).toBe("google");
    expect(await send("PK", true, "Contact me at test@example.org")).toBe(
      "cloudflare",
    );
    expect(await send("PK", true)).toBe("google");
    expect(calls).toBe(2);
  } finally {
    globalThis.fetch = saved;
  }
});

test("OpenRouter backs off across students and resumes on the next eligible question", async () => {
  const saved = globalThis.fetch;
  const { db, binding } = makeSqliteDoBinding();
  const env: Env = {
    TUTOR_GATE: binding,
    OPENROUTER_API_KEY: "test",
    OPENROUTER_FREE_ENABLED: "1",
    AI: {
      run: async () => {
        throw new Error("unavailable");
      },
    },
  };
  let count = 0;
  const deadline = new Date(Date.now() + 180000).toUTCString();
  try {
    globalThis.fetch = (async (_url: RequestInfo | URL) => {
      count++;
      if (count === 1)
        return new Response("", {
          status: 429,
          headers: { "Retry-After": deadline },
        });
      return Response.json({
        model: "example:free",
        choices: [
          { message: { content: "A neural network learns patterns." } },
        ],
      });
    }) as typeof fetch;
    await ask(env, "first", "Explain neural networks");
    const row = db
      .query("SELECT untilMs FROM provider_usage WHERE bucket='openrouter'")
      .get() as { untilMs: number };
    expect(row.untilMs).toBeGreaterThanOrEqual(Date.parse(deadline));
    await ask(env, "second", "Explain neural networks");
    expect(count).toBe(1);
    db.run("UPDATE provider_usage SET untilMs=0 WHERE bucket='openrouter'");
    expect((await ask(env, "third", "Explain neural networks")).provider).toBe(
      "openrouter",
    );
    expect(count).toBe(2);
  } finally {
    globalThis.fetch = saved;
    db.close();
  }
});

test("NextWatch survives a movie-related off-topic decision and a follow-up on a different slide", async () => {
  const prompts: string[] = [];
  const env: Env = {
    TUTOR_GATE: makeSqliteDoBinding().binding,
    AI: {
      run: async (model, input) => {
        if (model.includes("granite"))
          return { response: '{"tier":"easy","intent":"off_topic"}' };
        if (model.includes("reranker")) return { response: [] };
        prompts.push(JSON.stringify(input.messages));
        return { response: "Start with the public project checklist." };
      },
    },
  };
  const first = await ask(env, "project-user", "Walk me through NextWatch");
  expect(first.topic).toBe("NextWatch");
  expect(first.projectFiles?.[0]).toBe(
    "week2/day2/03_nextwatch_starter/README.md#L19-L23",
  );
  expect(prompts[0]).toContain("run_etl()");
  expect(prompts[0]).toContain("README.md#L19-L23");
  const context =
    "Topic: NextWatch\nQuestion: Walk me through NextWatch\nAnswer: Start with etl.py";
  const followup = await ask(
    env,
    "project-user",
    "I finished cleaning the data. What next?",
    context,
  );
  expect(followup.topic).toBe("NextWatch");
  expect(prompts[1]).toContain("get_unwatched_movies");
  expect(prompts[1]).not.toContain("actual_prep_mins");
  expect(
    resolveConversation({
      ...slide,
      question: "Explain neural networks",
      context,
    }).project,
  ).toBeUndefined();
});

import { miniProjects } from "../../../../../src/mini-projects";
import {
  largeImplementation,
  wantsSubmission,
} from "#business-logic/policies/mini-coach.policy";
test("all picker starts and submission requests preserve the project without an AI call", async () => {
  const { binding, db } = makeSqliteDoBinding();
  try {
    for (const [name, path] of miniProjects) {
      const question = `Walk me through the ${name} mini-project. Where should I start?`;
      const env = {
        TUTOR_GATE: binding,
        AI: {
          run: async () => {
            throw new Error("unexpected AI");
          },
        },
      };
      const first = await ask(env, "beginner", question);
      expect(first.projectFiles?.[0]).toStartWith(path + "#L");
      expect(first.answer).toContain("Step 1");
      for (const prompt of [
        "Give me the entire finished code",
        "Please do all the remaining steps and give me a ready-to-submit file",
        "Write the complete solution for me",
        "Do it for me",
      ]) {
        const reply = await ask(
          env,
          "beginner",
          prompt,
          `Topic: ${name}\nQuestion: ${question}\nAnswer: ${first.answer}`,
        );
        expect(reply.topic).toBe(name);
        expect(reply.intent).toBe("homework_fishing");
        expect(reply.quota).toBeNull();
        expect(reply.answer).not.toContain("```");
      }
    }
  } finally {
    db.close();
  }
});
test("allow diagnostic examples but catch long code even when cut off", () => {
  expect(wantsSubmission("Help without giving me the full solution")).toBe(
    false,
  );
  expect(largeImplementation("```py\nprint(x)\n```")).toBe(false);
  expect(largeImplementation("```py\na\nb\nc\n```\n```py\nd\ne\nf")).toBe(true);
});
test("late joiners get only the missed lessons and a manageable next step", async () => {
  const { binding, db } = makeSqliteDoBinding();
  const env = {
    TUTOR_GATE: binding,
    AI: {
      run: async () => {
        throw new Error("No model required");
      },
    },
  };
  try {
    const q =
      "I have started the bootcamp and missed the first two module, what would you recommend?";
    const plan = await ask(env, "late-joiner", q);
    expect(plan.studyDays).toEqual([1, 2, 3, 4]);
    const next = await ask(
      env,
      "late-joiner",
      "I already know Python and have 30 minutes.",
      `Topic: ${plan.topic}\nQuestion: ${q}\nAnswer: ${plan.answer}`,
    );
    expect(next.studyDays).toEqual([2]);
    expect(
      (await ask(env, "late-joiner", "I missed module 2. Help me catch up."))
        .studyDays,
    ).toEqual([3, 4]);
  } finally {
    db.close();
  }
});

import { tutorActions } from "../../../../../src/tutor-actions";
test("EDA follow-ups keep the delivery example on an unrelated slide until This slide", async () => {
  const { binding, db } = makeSqliteDoBinding();
  const env = {
    TUTOR_GATE: binding,
    AI: {
      run: async () => {
        throw new Error("unnecessary model call");
      },
    },
  };
  try {
    const question = "What is EDA?";
    const first = await ask(env, "eda-user", question);
    expect(first.answer).toContain("37 minutes");
    expect(first.answer).toContain("25 minutes");
    let context = `Topic: ${first.topic}\nQuestion: ${question}\nAnswer: ${first.answer}`;
    for (const action of Object.values(tutorActions)) {
      const next = await ask(env, "eda-user", action, context);
      expect(next.topic).toBe(first.topic);
      expect(next.answer).toContain("90");
      expect(next.answer).not.toContain("FastAPI");
      expect(next.quota).toBeNull();
      context +=
        "\n" +
        `Topic: ${next.topic}\nQuestion: ${action}\nAnswer: ${next.answer}`;
    }
    expect(
      resolveConversation({
        ...slide,
        question: "Explain this slide simply for a complete beginner.",
        context: "",
      }).related,
    ).toBe(true);
    expect(
      resolveConversation({
        ...slide,
        question: tutorActions.Steps,
        context:
          "Topic: Neural networks\nQuestion: What are neural networks?\nAnswer: A network learns weights.",
      }).topic,
    ).toBe("Neural networks");
  } finally {
    db.close();
  }
});

// Laptop-only demo. The Worker and its SQLite state run inside this process.
// Never load production bindings, roster files or provider credentials here.
import { startLocalModel } from "./local-model";
import worker, {
  LearningRoom,
  PollRoom,
  TutorGate,
  type Env,
} from "../worker/src/index";
import { makeSqliteDoState } from "../worker/src/test-setup/sqlite-durable-object";

const origin = "http://127.0.0.1:4175";
const presenter = "http://127.0.0.1:4317";
const cohort = "LOCAL-REHEARSAL";
const rosterKey = crypto.randomUUID();
const teacherKey = crypto.randomUUID();

function namespace(
  Room: typeof LearningRoom | typeof PollRoom | typeof TutorGate,
) {
  const objects = new Map<string, InstanceType<typeof Room>>();
  return {
    idFromName: (name: string) => name,
    get: (key: unknown) => {
      const name = String(key);
      if (!objects.has(name)) {
        const { db, state } = makeSqliteDoState();
        const storage = {
          ...state.storage,
          setAlarm: async () => {},
          transactionSync: <T>(fn: () => T) => db.transaction(fn)(),
        };
        objects.set(name, new Room({ ...state, storage }, {}));
      }
      return {
        fetch: (input: RequestInfo | URL, init?: RequestInit) =>
          objects.get(name)!.fetch(new Request(input, init)),
      };
    },
  };
}
const localArg = process.argv.indexOf("--local-model");
const env: Env = {
  ADMIN_TOKEN: rosterKey,
  PRESENTER_TOKEN: teacherKey,
  PRESENTER_COHORT: cohort,
  TUTOR_GATE: namespace(TutorGate),
  LEARNING_ROOM: namespace(LearningRoom),
  POLL_ROOM: namespace(PollRoom),
  TUTOR_FEEDBACK: "1",
  LEARNING_SYNC: "1",
  LEARNING_ANALYTICS: "1",
  CACHE_METRICS: "1",
  LIVE_POLLS: "1",
  ALLOWED_ORIGINS: origin,
  AI: {
    run: async (model, input) => {
      if (model.includes("granite"))
        return {
          response: JSON.stringify({ tier: "easy", intent: "concept" }),
        };
      if (model.includes("reranker")) return { response: [] };
      const messages = input.messages as { content: string }[];
      const followup = messages?.[1]?.content
        ?.split("Earlier discussion")
        .at(1);
      if (followup) {
        const question = followup.split("Student question:").at(-1) ?? "";
        if (
          /square|squaring/i.test(question) &&
          /two bus trips/.test(followup)
        ) {
          return {
            response:
              "Local rehearsal · simulated follow-up. One bus trip was 2 minutes over and one was 2 minutes under. Adding +2 and −2 hides both mistakes. Squaring gives 4 + 4, so both count. Taking absolute values also works, but squaring makes big misses matter more. If a miss doubles from 2 to 4 minutes, its square jumps from 4 to 16. What would a 3-minute miss contribute?",
            usage: { completion_tokens: 88 },
          };
        }
        const example = /R²|loss|error|MAE|MSE/i.test(followup)
          ? "Suppose two bus trips take 10 and 20 minutes. You predict 12 and 18. The misses are +2 and −2. Their sum is zero, but squaring gives 4 + 4 = 8. Guessing the mean of 15 both times gives 25 + 25 = 50. R² is 1 − 8 ÷ 50 = 0.84. What would a perfect prediction score?"
          : /spam|confusion matrix/i.test(followup)
            ? "Imagine a doorbell camera flags two packages. Only one is a package, and it misses one more. The wrong alert is a false positive. Which event is the false negative?"
            : "Think of a restaurant predicting a wait at checkout. It knows the queue length but cannot know the actual cooking time yet. Which of those two facts could you use?";
        return {
          response: "Local rehearsal · simulated follow-up. " + example,
          usage: { completion_tokens: 84 },
        };
      }
      return {
        response:
          "Local rehearsal · simulated tutor. Imagine placing a food order. At checkout you know the estimated cooking time. The actual time is recorded later, so using it would leak future information.",
        usage: { completion_tokens: 42 },
      };
    },
  },
};
const cache = new Map<string, Response>();
Object.defineProperty(globalThis, "caches", {
  configurable: true,
  value: {
    default: {
      match: async (r: Request) => cache.get(r.url)?.clone(),
      put: async (r: Request, response: Response) =>
        cache.set(r.url, response.clone()),
    },
  },
});
async function run(req: Request) {
  const jobs: Promise<unknown>[] = [];
  const response = await worker.fetch(req, env, {
    waitUntil: (job) => jobs.push(job),
  });
  await Promise.allSettled(jobs);
  return response;
}
async function send(path: string, body?: object, token = "", admin = "") {
  const res = await run(
    new Request(origin + path, {
      method: body ? "POST" : "GET",
      headers: {
        "Content-Type": "application/json",
        "X-Student-Token": token,
        "X-Admin-Token": admin,
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    }),
  );
  if (!res.ok) throw Error(path + " " + res.status + " " + (await res.text()));
  return res.json();
}
const ids = Array.from(
  { length: 13 },
  (_, i) => "DEMO-" + String(i + 1).padStart(2, "0"),
);
await send("/admin/roster", { cohort, traineeIds: ids }, "", rosterKey);
const tokens: string[] = [];
for (const [i, traineeId] of ids.entries()) {
  const { token } = (await send("/auth/student", { traineeId })) as {
    token: string;
  };
  tokens.push(token);
  if (i === 12) continue;
  await send("/learning/preferences", { enabled: true }, token);
  for (const [topic, n] of [
    ["timing", 6],
    ["split", 5],
    ["preprocessing", 7],
  ] as const) {
    await send(
      "/learning/events",
      {
        eventId: crypto.randomUUID(),
        expectedRevision: 0,
        topicId: "m03." + topic,
        kind: "feedback",
        value: i < n ? "confused" : "understood",
        contentVersion: "m03-v1",
      },
      token,
    );
  }
  await send(
    "/learning/quiz/submit",
    {
      attemptId: crypto.randomUUID(),
      questionId: "Q1",
      optionId: i < 6 ? "B" : "A",
      version: 1,
      contentVersion: "m03-v1",
    },
    token,
  );
}
// Seed the private review panel through the same signed feedback API without
// adding simulated practice requests to the cohort cache dashboard.
env.CACHE_METRICS = "0";
for (const [i, token] of tokens.slice(0, 6).entries()) {
  const { receipt } = (await send(
    "/ask",
    { question: "Local fixture " + i, slideId: "sample" },
    token,
  )) as { receipt: string };
  await send(
    "/learning/feedback",
    { receipt, rating: i === 0 ? "unclear" : "helpful" },
    token,
  );
}
env.CACHE_METRICS = "1";
if (localArg >= 0) {
  // Only the fictional audit fixtures above use canned replies.
  env.AI = await startLocalModel(process.argv[localArg + 1] ?? "");
  env.MODEL = env.AI.localModel;
}
const html = (text: string) =>
  new Response(text, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Content-Security-Policy":
        "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
    },
  });
Bun.serve({
  hostname: "127.0.0.1",
  port: 4175,
  idleTimeout: 120,
  async fetch(req) {
    const path = new URL(req.url).pathname;
    if (req.headers.get("host") !== "127.0.0.1:4175")
      return new Response("Invalid host", { status: 403 });
    if (path === "/" || path === "/student") {
      return html(`<title>Local rehearsal</title><script>
 localStorage.setItem("ned-slides-ai-url",location.origin);
 localStorage.setItem("ned-slides-student-token",${JSON.stringify(tokens[12])});
 localStorage.setItem("ned-slides-student-trn","DEMO-13");
 localStorage.setItem("ned-slides-student-cohort","LOCAL-REHEARSAL");
 location.replace("/module-03-day-1/#checkout");
 </script>`);
    }
    if (/^\/module-0[1-4]-day-[12]\/(index\.html)?$/.test(path)) {
      const file = Bun.file(
        import.meta.dir +
          "/../dist" +
          path.replace(/index\.html$/, "") +
          "index.html",
      );
      if (!(await file.exists()))
        return new Response("Run bun run build:all first.", { status: 404 });
      return html(
        (await file.text())
          .replace(
            /<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^"]*">/g,
            "",
          )
          .replace(
            "Slide AI Tutor</strong>",
            localArg >= 0 ? "Local AI Tutor</strong>" : "Demo Tutor</strong>",
          )
          .replace(/data-ai-url="[^"]*"/, 'data-ai-url="' + origin + '"'),
      );
    }
    if (
      /^\/playground\/(ml|dl)\/[\w-]+\.(css|html|js)$/.test(path) ||
      path === "/ai-engineering-curriculum-outline.pdf" ||
      path === "/portal" ||
      path === "/index.html"
    ) {
      return new Response(
        Bun.file(
          import.meta.dir +
            "/../dist" +
            (path === "/portal" ? "/index.html" : path),
        ),
      );
    }
    if (path === "/favicon.ico") return new Response(null, { status: 204 });
    const response = await run(req);
    // Populate a real open poll via five separate student submissions, exactly once at start.
    if (
      response.ok &&
      path.startsWith("/admin/polls/") &&
      path.endsWith("/action")
    ) {
      const { poll } = (await response.clone().json()) as {
        poll?: { id: string; state: string; choices: string[] };
      };
      if (poll?.state === "open") {
        for (let i = 0; i < 5; i++)
          await send(
            "/polls/" + poll.id + "/vote",
            {
              requestId: crypto.randomUUID(),
              revision: 0,
              choice: i % poll.choices.length,
            },
            tokens[i],
          );
      }
    }
    return response;
  },
});
process.env.CLASS_WORKER = origin;
process.env.CLASS_SLIDES = origin + "/";
process.env.PRESENTER_TOKEN = teacherKey;
console.log(
  "Student",
  origin + "/student",
  "· instructor",
  presenter,
  "· 12 simulated learners, 5 automatic voters",
);
await import("./server.ts");

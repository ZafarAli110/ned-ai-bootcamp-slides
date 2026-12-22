import * as v from "valibot";
import bank from "../../dto/learning.json";
import type { DurableObjectSqlLike } from "./tutor-gate.durable-object";

type State = {
  storage: {
    sql: DurableObjectSqlLike;
    setAlarm: (at: number) => Promise<void>;
    transactionSync: <T>(fn: () => T) => T;
  };
};
const safe = (n: number, total: number) =>
  n >= 5 && total - n >= 5 ? n : null;
const day = 86400000;
const uuid = v.pipe(v.string(), v.uuid());
const ok = (data: unknown) => Response.json(data);
const fail = (detail: string, status = 400) =>
  Response.json({ detail }, { status });
const conflict = () => fail("Refresh to see the latest version.", 409);
type Call = { pollId?: string; route: string; learner: string; body: unknown };
abstract class Room {
  protected sql: DurableObjectSqlLike;
  protected nextAlarm?: number;
  private bursts = new Map<string, number>();
  private minute = 0;
  constructor(protected state: State) {
    this.sql = state.storage.sql;
  }
  async fetch(req: Request) {
    const call = (await req.json()) as Call;
    return this.process(call);
  }
  protected async process(call: Call) {
    const now = Date.now();
    if (call.learner) {
      const minute = Math.floor(now / 60000);
      if (this.minute !== minute) {
        this.minute = minute;
        this.bursts.clear();
      }
      const count = (this.bursts.get(call.learner) ?? 0) + 1;
      if (count > 90) return fail("Try again in a minute.", 429);
      this.bursts.set(call.learner, count);
    }
    this.nextAlarm = undefined;
    const response = this.state.storage.transactionSync(() =>
      this.handle(call, now),
    );
    if (this.nextAlarm !== undefined)
      await this.state.storage.setAlarm(this.nextAlarm);
    return response;
  }
  abstract handle(call: Call, now: number): Response;
}
const action = v.strictObject({
  topicId: v.string(),
  eventId: uuid,
  expectedRevision: v.pipe(v.number(), v.integer()),
  kind: v.picklist(["feedback", "bookmark"]),
  value: v.picklist(["confused", "understood", "clear", "saved", "removed"]),
  contentVersion: v.literal(bank.contentVersion),
});
const check = v.strictObject({
  attemptId: uuid,
  questionId: v.string(),
  version: v.number(),
  optionId: v.string(),
  contentVersion: v.literal(bank.contentVersion),
});
type Snapshot = {
  feedbackAt?: number;
  feedback: string;
  saved: boolean;
  revision: number;
  at: number;
};
type Result = { choice: string; correct: boolean; at: number };
type Profile = {
  topics: Record<string, Snapshot>;
  answers: Record<string, Result>;
};
const ratingSchema = v.strictObject({
  id: uuid,
  at: v.number(),
  provider: v.string(),
  model: v.string(),
  intent: v.string(),
  source: v.picklist(["cached", "fresh", "follow-up"]),
  rating: v.picklist([
    "helpful",
    "partial",
    "unclear",
    "incorrect",
    "irrelevant",
    "remove",
  ]),
});
export class LearningRoom extends Room {
  constructor(state: State) {
    super(state);
    this.sql.exec(
      "CREATE TABLE IF NOT EXISTS ratings(id TEXT PRIMARY KEY,student TEXT,provider TEXT,model TEXT,intent TEXT,source TEXT,rating TEXT,at INTEGER)",
    );
    this.sql.exec("CREATE INDEX IF NOT EXISTS ratings_date ON ratings(at)");
    this.sql.exec(
      "CREATE TABLE IF NOT EXISTS profiles (student TEXT PRIMARY KEY,data TEXT,updated INTEGER)",
    );
    this.sql.exec(
      "CREATE TABLE IF NOT EXISTS receipts (student TEXT,id TEXT,payload TEXT,at INTEGER,PRIMARY KEY(student,id))",
    );
    this.sql.exec(
      "CREATE TABLE IF NOT EXISTS lookups (day INTEGER PRIMARY KEY,hits INTEGER,misses INTEGER)",
    );
  }
  private profiles(since: number) {
    return this.sql
      .exec<{ data: string }>(
        "SELECT data FROM profiles WHERE updated>=?",
        since,
      )
      .toArray()
      .map((row) => JSON.parse(row.data) as Profile);
  }
  private summary(now: number) {
    // Fixed Karachi classroom day. Never return a row or an individual learner key.
    const offset = 5 * 3600000;
    const since = Math.floor((now + offset) / day) * day - offset;
    const profiles = this.profiles(since).filter(
      (p) =>
        Object.values(p.topics).some((t) => t.at >= since) ||
        Object.values(p.answers).some((a) => a.at >= since),
    );

    const topics = bank.topics
      .map((topic) => {
        const states = profiles
          .map((p) => p.topics[topic.id])
          .filter((s): s is Snapshot => !!s && s.at >= since);
        const confused = states.filter(
          (s) => s.feedback === "confused" && (s.feedbackAt ?? 0) >= since,
        ).length;
        const saved = states.filter((s) => s.saved).length;
        const outcomes = bank.questions
          .filter((q) => q.topicId === topic.id)
          .map((q) => {
            const attempts = profiles
              .map((p) => p.answers[q.questionId])
              .filter((a): a is Result => !!a && a.at >= since);
            const correct = safe(
              attempts.filter((a) => a.correct).length,
              attempts.length,
            );
            return {
              item: q.questionId,
              stage: q.stage,
              correct,
              attempted: correct === null ? null : attempts.length,
            };
          });
        return {
          title: topic.title,
          deck: topic.deck,
          slide: topic.slides[0],
          confused: safe(confused, profiles.length),
          saved: safe(saved, profiles.length),
          outcomes,
        };
      })
      .toSorted((a, b) => (b.confused ?? 0) - (a.confused ?? 0));
    return ok({
      since,
      participants: profiles.length >= 5 ? profiles.length : null,
      topics,
    });
  }
  handle({ route, learner, body }: Call, now: number) {
    const today = Math.floor(now / day);
    if (route === "POST /learning/feedback" && learner) {
      const parsed = v.safeParse(ratingSchema, body);
      if (!parsed.success) return fail("Invalid rating.");
      const a = parsed.output;
      if (a.rating === "remove")
        this.sql.exec(
          "DELETE FROM ratings WHERE id=? AND student=?",
          a.id,
          learner,
        );
      else
        this.sql.exec(
          "INSERT INTO ratings VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET rating=excluded.rating WHERE ratings.student=excluded.student",
          a.id,
          learner,
          a.provider,
          a.model,
          a.intent,
          a.source,
          a.rating,
          now,
        );
      this.nextAlarm = (today + 1) * day;
      return ok({ saved: true });
    }
    if (route === "GET /admin/learning/feedback") {
      const results = (group: string) =>
        this.sql
          .exec(
            "SELECT " +
              group +
              " AS label,COUNT(*) AS total,SUM(rating='helpful') AS helpful,SUM(rating='partial') AS partial,SUM(rating='unclear') AS unclear,SUM(rating='incorrect') AS incorrect,SUM(rating='irrelevant') AS irrelevant FROM ratings WHERE at>=? GROUP BY label HAVING COUNT(DISTINCT student)>=5 ORDER BY total DESC",
            now - 30 * day,
          )
          .toArray();
      return ok({
        overall: results("'All replies'"),
        models: results("provider||' / '||model"),
        sources: results("source"),
        intents: results("intent"),
      });
    }
    if (route === "metric") {
      const hit = Number((body as { hit: boolean }).hit);
      this.sql.exec(
        "INSERT INTO lookups VALUES(?,?,?) ON CONFLICT(day) DO UPDATE SET hits=hits+excluded.hits,misses=misses+excluded.misses",
        today,
        hit,
        1 - hit,
      );
      this.nextAlarm = (today + 1) * day;
      return ok({});
    }
    if (route === "GET /admin/learning/cache") {
      const row = this.sql
        .exec<{ hits: number; misses: number }>(
          "SELECT hits,misses FROM lookups WHERE day=?",
          today,
        )
        .toArray()[0] ?? { hits: 0, misses: 0 };
      const total = row.hits + row.misses;
      return ok({
        ...row,
        total,
        rate: total ? row.hits / total : null,
        dayUtc: new Date(now).toISOString().slice(0, 10),
      });
    }
    if (route === "GET /admin/learning/summary") return this.summary(now);
    if (!learner) return fail("Unknown route", 404);
    if (route === "DELETE /learning/progress") {
      this.sql.exec("DELETE FROM ratings WHERE student=?", learner);
      this.sql.exec("DELETE FROM profiles WHERE student=?", learner);
      this.sql.exec("DELETE FROM receipts WHERE student=?", learner);
      return ok({ removed: true });
    }
    const row = this.sql
      .exec<{ data: string }>(
        "SELECT data FROM profiles WHERE student=?",
        learner,
      )
      .toArray()[0];
    const profile: Profile = row
      ? JSON.parse(row.data)
      : { topics: {}, answers: {} };
    if (route === "GET /learning/progress")
      return ok({ enabled: !!row, ...profile });
    if (route === "POST /learning/preferences") {
      if (
        !v.safeParse(v.strictObject({ enabled: v.literal(true) }), body).success
      )
        return fail("Consent required.");
      if (!row)
        this.sql.exec(
          "INSERT INTO profiles VALUES(?,?,?)",
          learner,
          JSON.stringify(profile),
          now,
        );
      this.nextAlarm = (today + 1) * day;
      return ok(profile);
    }
    if (!row) return fail("Enable sync first.", 403);
    let id: string;
    const payload = JSON.stringify(body);
    if (route === "POST /learning/events") {
      const parsed = v.safeParse(action, body);
      if (!parsed.success) return fail("Invalid feedback or version.");
      const a = parsed.output;
      id = a.eventId;
      if (
        !bank.topics.some((t) => t.id === a.topicId) ||
        (a.kind === "bookmark") !== ["saved", "removed"].includes(a.value)
      )
        return fail("Invalid topic or choice.");
      const previous = profile.topics[a.topicId] ?? {
        feedback: "clear",
        saved: false,
        revision: 0,
        at: 0,
      };
      const prior = this.sql
        .exec<{ payload: string }>(
          "SELECT payload FROM receipts WHERE student=? AND id=?",
          learner,
          id,
        )
        .toArray()[0];
      if (prior) return prior.payload === payload ? ok(profile) : conflict();
      if (previous.revision !== a.expectedRevision) return conflict();
      profile.topics[a.topicId] = {
        feedbackAt: a.kind === "feedback" ? now : previous.feedbackAt,
        feedback: a.kind === "feedback" ? a.value : previous.feedback,
        saved: a.kind === "bookmark" ? a.value === "saved" : previous.saved,
        revision: previous.revision + 1,
        at: now,
      };
    } else if (route === "POST /learning/quiz/submit") {
      const parsed = v.safeParse(check, body);
      if (!parsed.success) return fail("Invalid response or version.");
      const a = parsed.output;
      id = a.attemptId;
      const q = bank.questions.find(
        (item) =>
          item.questionId === a.questionId && item.version === a.version,
      );
      if (!q || !q.options.some((o) => o.id === a.optionId))
        return fail("Unknown question or option.");
      if (
        q.stage === "retest" &&
        !bank.questions.some(
          (item) =>
            item.stage === "diagnostic" &&
            item.topicId === q.topicId &&
            profile.answers[item.questionId],
        )
      )
        return fail("Try a diagnostic first.");
      const prior = this.sql
        .exec<{ payload: string }>(
          "SELECT payload FROM receipts WHERE student=? AND id=?",
          learner,
          id,
        )
        .toArray()[0];
      if (prior) return prior.payload === payload ? ok(profile) : conflict();
      if (profile.answers[q.questionId]) return conflict();
      profile.answers[q.questionId] = {
        choice: a.optionId,
        correct: a.optionId === q.correctOptionId,
        at: now,
      };
    } else return fail("Unknown route", 404);
    this.sql.exec(
      "INSERT INTO receipts VALUES(?,?,?,?)",
      learner,
      id,
      payload,
      now,
    );
    this.sql.exec(
      "UPDATE profiles SET data=?,updated=? WHERE student=?",
      JSON.stringify(profile),
      now,
      learner,
    );
    return ok(profile);
  }
  async alarm() {
    const now = Date.now();
    this.sql.exec("DELETE FROM ratings WHERE at<?", now - 30 * day);
    this.sql.exec("DELETE FROM receipts WHERE at<?", now - 30 * day);
    this.sql.exec("DELETE FROM profiles WHERE updated<?", now - 30 * day);
    this.sql.exec("DELETE FROM lookups WHERE day<?", Math.floor(now / day));
    if (
      this.sql
        .exec("SELECT 1 FROM profiles UNION ALL SELECT 1 FROM ratings LIMIT 1")
        .toArray().length
    )
      await this.state.storage.setAlarm(now + day);
  }
}
const draft = v.strictObject({
  prompt: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(180)),
  choices: v.pipe(
    v.array(v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(60))),
    v.minLength(2),
    v.maxLength(5),
  ),
  seconds: v.pipe(v.number(), v.integer(), v.minValue(15), v.maxValue(180)),
});
const ballot = v.strictObject({
  choice: v.pipe(v.number(), v.integer()),
  revision: v.number(),
  requestId: uuid,
});
const transition = v.strictObject({
  action: v.picklist(["start", "close", "reveal", "cancel"]),
  revision: v.number(),
});
type Poll = v.InferOutput<typeof draft> & {
  id: string;
  state: "draft" | "open" | "closed" | "revealed" | "cancelled";
  revision: number;
  expires: number;
  closesAt: number;
  totals?: number[];
};
type Vote = { choice: number; revision: number; requestId: string };
export class PollRoom extends Room {
  constructor(state: State) {
    super(state);
    this.sql.exec(
      "CREATE TABLE IF NOT EXISTS current_poll(id INTEGER PRIMARY KEY,data TEXT)",
    );
    this.sql.exec(
      "CREATE TABLE IF NOT EXISTS ballots(voter TEXT PRIMARY KEY,choice INTEGER,revision INTEGER,requestId TEXT)",
    );
  }
  private clear() {
    this.sql.exec("DELETE FROM ballots");
    this.sql.exec("DELETE FROM current_poll");
  }
  private write(p: Poll) {
    this.sql.exec(
      "INSERT OR REPLACE INTO current_poll VALUES(1,?)",
      JSON.stringify(p),
    );
  }
  private current(now: number) {
    const data = this.sql
      .exec<{ data: string }>("SELECT data FROM current_poll")
      .toArray()[0]?.data;
    if (!data) return;
    const p = JSON.parse(data) as Poll;
    if (now >= p.expires) {
      this.clear();
      return;
    }
    if (p.state === "open" && now >= p.closesAt) {
      p.state = "closed";
      p.revision++;
      this.write(p);
    }
    return p;
  }
  // Derive a different ballot key for each poll. Reads and writes recheck the poll
  // after the asynchronous digest, before entering the SQLite transaction.
  override async fetch(req: Request) {
    const call = (await req.json()) as Call;
    if (!call.learner) return this.process(call);
    const id = this.current(Date.now())?.id;
    if (!id) return ok({ poll: null });
    const digest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(id + "|" + call.learner),
    );
    call.learner = Array.from(new Uint8Array(digest), (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("");
    return this.process({ ...call, pollId: id });
  }
  private counts(p: Poll) {
    if (p.totals) return p.totals;
    const totals = p.choices.map(() => 0);
    for (const row of this.sql
      .exec<{ choice: number; n: number }>(
        "SELECT choice,count(*) n FROM ballots GROUP BY choice",
      )
      .toArray())
      totals[row.choice] = row.n;
    return totals;
  }
  handle({ route, learner, body, pollId }: Call, now: number) {
    let p = this.current(now);
    if (pollId && p?.id !== pollId) return conflict();
    const admin = !learner;
    if (route === "POST /admin/polls") {
      if (p && !["revealed", "cancelled"].includes(p.state)) return conflict();
      const parsed = v.safeParse(draft, body);
      if (
        !parsed.success ||
        new Set(parsed.output.choices.map((c) => c.toLowerCase())).size !==
          parsed.output.choices.length
      )
        return fail(
          "Provide a question, 2–5 distinct choices and 15–180 seconds.",
        );
      this.clear();
      p = {
        ...parsed.output,
        id: crypto.randomUUID(),
        state: "draft",
        revision: 1,
        expires: now + day,
        closesAt: 0,
      };
      this.write(p);
      this.nextAlarm = p.expires;
    }
    if (!p || (!admin && ["draft", "cancelled"].includes(p.state)))
      return ok({ poll: null });
    const vote = this.sql
      .exec<Vote>(
        "SELECT choice,revision,requestId FROM ballots WHERE voter=?",
        learner,
      )
      .toArray()[0];
    if (route === "POST /polls/" + p.id + "/vote") {
      const parsed = v.safeParse(ballot, body);
      if (
        !parsed.success ||
        parsed.output.choice < 0 ||
        parsed.output.choice >= p.choices.length
      )
        return fail("Invalid vote.");
      const a = parsed.output;
      if (p.state !== "open") return fail("Voting closed.", 409);
      if (vote?.requestId === a.requestId) {
        if (vote.choice !== a.choice) return conflict();
      } else {
        if ((vote?.revision ?? 0) !== a.revision) return conflict();
        this.sql.exec(
          "INSERT OR REPLACE INTO ballots VALUES(?,?,?,?)",
          learner,
          a.choice,
          a.revision + 1,
          a.requestId,
        );
      }
    } else if (route === "POST /admin/polls/" + p.id + "/action") {
      const parsed = v.safeParse(transition, body);
      if (!parsed.success || parsed.output.revision !== p.revision)
        return conflict();
      const a = parsed.output.action;
      if (a === "start" && p.state === "draft") {
        p.state = "open";
        p.closesAt = now + p.seconds * 1000;
        this.nextAlarm = p.closesAt;
      } else if (a === "close" && p.state === "open") p.state = "closed";
      else if (a === "reveal" && p.state === "closed") {
        p.state = "revealed";
        p.totals = this.counts(p);
        this.sql.exec("DELETE FROM ballots");
      } else if (
        a === "cancel" &&
        ["draft", "open", "closed"].includes(p.state)
      ) {
        p.state = "cancelled";
        this.sql.exec("DELETE FROM ballots");
      } else return conflict();
      p.revision++;
      this.write(p);
    } else if (
      ![
        "GET /polls/current",
        "GET /admin/polls/current",
        "POST /admin/polls",
      ].includes(route)
    )
      return fail("Unknown or replaced poll.", 409);
    const counts = this.counts(p);
    const total = counts.reduce((a, b) => a + b, 0);
    const visible = p.state === "revealed" || (admin && p.state === "closed");
    const mine = admin
      ? undefined
      : this.sql
          .exec<Vote>(
            "SELECT choice,revision FROM ballots WHERE voter=?",
            learner,
          )
          .toArray()[0];
    return ok({
      poll: {
        ...p,
        now,
        total,
        totals: visible && total >= 5 ? counts : undefined,
        mine,
      },
    });
  }
  async alarm() {
    const p = this.current(Date.now());
    if (p)
      await this.state.storage.setAlarm(
        p.state === "open" ? p.closesAt : p.expires,
      );
  }
}

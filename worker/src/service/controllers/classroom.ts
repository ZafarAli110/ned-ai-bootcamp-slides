import type { Env } from "#settings/tutor.settings";
import type { IAccessControlService } from "#business-logic-abstractions/security/access-control.interface";
import type { ICryptoService } from "#business-logic-abstractions/security/crypto-service.interface";

// No provider or quota dependencies. Resolve identity before addressing a cohort's object.
const error = (status: number, detail: string) =>
  Response.json({ detail }, { status });
export class ClassroomController {
  constructor(
    private env: Env,
    private access: IAccessControlService,
    private crypto: ICryptoService,
  ) {}
  // A signed, short-lived reference associates feedback with one delivered reply.
  // Bind it to the current session. Never cache it or store either side of the chat.
  async receipt(
    token: string,
    reply: {
      provider: string;
      model: string;
      cached: boolean;
      intent: string;
      cacheStatus?: string;
    },
  ) {
    const key = this.env.ROSTER_SECRET || this.env.ADMIN_TOKEN;
    if (
      this.env.TUTOR_FEEDBACK !== "1" ||
      !key ||
      !token ||
      reply.provider === "router" ||
      reply.provider === "course"
    )
      return;
    const raw = JSON.stringify({
      id: crypto.randomUUID(),
      at: Date.now(),
      provider: reply.provider,
      model: reply.model.slice(0, 100),
      intent: reply.intent,
      source: reply.cached
        ? "cached"
        : reply.cacheStatus === "private"
          ? "follow-up"
          : "fresh",
    });
    const signature = await this.crypto.hmacSha256HexAsync(
      key,
      JSON.stringify(["rating", token, raw]),
    );
    return signature + raw;
  }
  async handle(request: Request) {
    const path = new URL(request.url).pathname;
    const admin = path.startsWith("/admin/");
    const polls = path.startsWith(admin ? "/admin/polls" : "/polls");
    const binding = polls ? this.env.POLL_ROOM : this.env.LEARNING_ROOM;
    const enabled =
      path === "/learning/feedback" || path === "/admin/learning/feedback"
        ? this.env.TUTOR_FEEDBACK
        : path === "/admin/learning/cache"
          ? this.env.CACHE_METRICS
          : polls
            ? this.env.LIVE_POLLS
            : admin
              ? this.env.LEARNING_ANALYTICS
              : this.env.LEARNING_SYNC;

    if (!binding || enabled !== "1")
      return error(503, "Classroom feature is offline.");
    let cohort: string,
      learner = "";
    if (admin) {
      const key = this.env.PRESENTER_TOKEN;
      if (
        !key ||
        !this.env.PRESENTER_COHORT ||
        !(await this.crypto.verifySecretAsync(
          request.headers.get("X-Admin-Token") ?? "",
          key,
        ))
      )
        return error(403, "Presenter access required.");
      cohort = this.env.PRESENTER_COHORT;
    } else {
      const auth = await this.access.authorizeAsync({
        studentToken: request.headers.get("X-Student-Token") ?? "",
        providedPin: "",
        fallbackStudentKey: "",
      });
      const secret = this.env.ROSTER_SECRET || this.env.ADMIN_TOKEN;
      if (
        !secret ||
        !auth.ok ||
        auth.authMethod !== "student_token" ||
        !auth.cohort
      )
        return error(401, "Sign in with your active roster account.");
      cohort = auth.cohort;
      learner = await this.crypto.hmacSha256HexAsync(
        secret,
        JSON.stringify([
          polls ? "vote" : "learning",
          cohort,
          auth.effectiveStudentKey,
        ]),
      );
    }
    if (Number(request.headers.get("content-length")) > 4096)
      return error(413, "Payload too large.");
    let body: unknown = {};
    if (request.method === "POST") {
      const text = await request.text();
      if (text.length > 4096) return error(413, "Payload too large.");
      try {
        body = JSON.parse(text);
      } catch {
        return error(400, "Invalid JSON.");
      }
    }
    if (path === "/learning/feedback") {
      const { receipt, rating } =
        (body as { receipt?: string; rating?: string }) ?? {};
      const key = this.env.ROSTER_SECRET || this.env.ADMIN_TOKEN;
      if (
        !key ||
        typeof receipt !== "string" ||
        !body ||
        Object.keys(body).length !== 2
      )
        return error(400, "Invalid rating.");
      const raw = receipt.slice(64);
      const expected = await this.crypto.hmacSha256HexAsync(
        key,
        JSON.stringify([
          "rating",
          request.headers.get("X-Student-Token") ?? "",
          raw,
        ]),
      );
      if (
        !(await this.crypto.verifySecretAsync(receipt.slice(0, 64), expected))
      )
        return error(403, "Invalid reply reference.");
      const ref = JSON.parse(raw);
      if (Date.now() - ref.at > 86400000)
        return error(410, "Feedback window closed.");
      body = { ...ref, rating };
    }
    return binding
      .get(binding.idFromName(cohort))
      .fetch("https://room.internal/", {
        method: "POST",
        body: JSON.stringify({
          route: request.method + " " + path,
          learner,
          body,
        }),
      });
  }
}

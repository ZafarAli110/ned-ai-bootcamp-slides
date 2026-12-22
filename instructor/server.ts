import qr from "qrcode-generator";
import { timingSafeEqual } from "node:crypto";

const origin = "http://127.0.0.1:4317";
const worker = new URL(process.env.CLASS_WORKER!);
const token = process.env.PRESENTER_TOKEN;
const slides = new URL(process.env.CLASS_SLIDES!);
if (
  !token ||
  ![worker, slides].every(
    (url) => url.protocol === "https:" || url.hostname === "127.0.0.1",
  )
)
  throw Error("Set CLASS_WORKER, CLASS_SLIDES and PRESENTER_TOKEN.");
const code = crypto.randomUUID();
const session = crypto.randomUUID();
const presenterHeaders = {
  "Cache-Control": "no-store",
  "Referrer-Policy": "same-origin",
  "Content-Security-Policy":
    "default-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
};
const page = (text: string) =>
  new Response(text, {
    headers: {
      ...presenterHeaders,
      "Content-Type": "text/html; charset=utf-8",
    },
  });
const join = new URL("module-03-day-1/#live", slides);
const image = qr(0, "M");
image.addData(join.href);
image.make();
const expires = Date.now() + 10 * 3600000;
Bun.serve({
  hostname: "127.0.0.1",
  port: 4317,
  async fetch(req) {
    const url = new URL(req.url);
    const denied = () =>
      new Response("Presenter sign-in required.", { status: 403 });
    if (
      req.headers.get("host") !== new URL(origin).host ||
      Date.now() > expires ||
      (req.method !== "GET" && req.headers.get("origin") !== origin)
    )
      return denied();
    if (url.pathname === "/login" && req.method === "POST") {
      const input = String((await req.formData()).get("pass"));
      if (
        input.length !== code.length ||
        !timingSafeEqual(
          Buffer.from(input.padEnd(36).slice(0, 36), "ascii"),
          Buffer.from(code),
        )
      )
        return denied();
      return new Response(null, {
        status: 303,
        headers: {
          ...presenterHeaders,
          Location: "/",
          "Set-Cookie":
            "room=" + session + "; HttpOnly; SameSite=Strict; Path=/",
        },
      });
    }
    if (
      !req.headers
        .get("cookie")
        ?.split("; ")
        .includes("room=" + session)
    )
      return page(
        '<form method="post" action="/login"><label>Presenter code from terminal <input type="password" name="pass"></label><button>Open dashboard</button></form>',
      );
    if (url.pathname === "/")
      return page(
        (await Bun.file(import.meta.dir + "/index.html").text()).replace(
          "SLIDES_ROOT",
          slides.href.replaceAll('"', "&quot;"),
        ),
      );
    if (url.pathname === "/ui.js")
      return new Response(Bun.file(import.meta.dir + "/ui.js"), {
        headers: { ...presenterHeaders, "Content-Type": "text/javascript" },
      });
    if (url.pathname === "/join.svg")
      return new Response(image.createSvgTag(5, 20), {
        headers: { "Content-Type": "image/svg+xml" },
      });
    const endpoint = req.method + " " + url.pathname;
    if (
      !/^(GET \/admin\/(learning\/(summary|cache|feedback)|polls\/current)|POST \/admin\/polls(\/[a-f0-9-]{36}\/action)?)$/.test(
        endpoint,
      )
    )
      return denied();
    try {
      const reply = await fetch(worker.origin + url.pathname, {
        method: req.method,
        headers: {
          "X-Admin-Token": token!,
          "Content-Type": "application/json",
        },
        body: req.method === "POST" ? await req.text() : undefined,
        redirect: "error",
        signal: AbortSignal.timeout(8000),
      });
      return new Response(reply.body, {
        status: reply.status,
        headers: { ...presenterHeaders, "Content-Type": "application/json" },
      });
    } catch {
      return Response.json(
        { detail: "Classroom Worker unavailable." },
        { status: 503 },
      );
    }
  },
});
console.log("Open", origin, "· local presenter code", code);

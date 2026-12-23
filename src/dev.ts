// Live preview while you write: builds the bootcamp decks, serves them on localhost, opens the portal in your browser,
// then rebuilds and reloads whenever a deck, src/ or asset changes. Use --template for the root slides.ts example.
//
//   bun run dev                 http://localhost:4300   (PORT=4301 bun run dev for another port; --no-open to serve only)
//   bun run dev:template        preview slides.ts instead
//
// Ctrl-C stops it. The reload script is added only to served HTML, never written into files you present or share.
import { existsSync, readdirSync, statSync, watch } from "node:fs";
import { resolve, sep } from "node:path";

const port = Number(process.env["PORT"] ?? 4300);
const distDir = resolve("dist");
const templateMode = process.argv.includes("--template");
const encoder = new TextEncoder();
const pages = new Set<ReadableStreamDefaultController<Uint8Array>>();
const SOURCES = templateMode
  ? ["slides.ts", "src", "assets"]
  : ["decks", "src", "scripts", "assets"];

/**
 * The sources' latest modified time. macOS also reports a read (the build importing slides.ts) as a change, so a
 * rebuild only happens when this has really moved.
 */
function sourcesModifiedMs(): number {
  let latest = 0;
  const visit = (path: string): void => {
    const stats = statSync(path);
    latest = Math.max(latest, stats.mtimeMs);
    if (stats.isDirectory()) {
      for (const name of readdirSync(path)) {
        visit(`${path}/${name}`);
      }
    }
  };
  for (const source of SOURCES) {
    if (existsSync(source)) {
      visit(source);
    }
  }
  return latest;
}
let builtFromMs = sourcesModifiedMs();

const reloadScript = `<script>new EventSource("/__reload").onmessage = () => location.reload();</script>`;

async function buildAsync(): Promise<boolean> {
  const command = templateMode ? "src/build.ts" : "scripts/build-all.ts";
  const build = Bun.spawn(["bun", command], {
    stdout: "inherit",
    stderr: "inherit",
  });
  return (await build.exited) === 0;
}

function reloadPages(): void {
  for (const page of pages) {
    page.enqueue(encoder.encode("data: reload\n\n"));
  }
}

if (!(await buildAsync())) {
  console.error(
    `The first build failed: fix the ${templateMode ? "template deck" : "bootcamp decks"}, then run bun run dev again.`,
  );
  process.exit(1);
}

Bun.serve({
  port,
  idleTimeout: 0, // the reload stream stays open as long as the page does
  async fetch(request) {
    if (new URL(request.url).pathname === "/__reload") {
      let page: ReadableStreamDefaultController<Uint8Array> | null = null;
      const stream = new ReadableStream<Uint8Array>({
        start(controller) {
          page = controller;
          pages.add(controller);
        },
        cancel() {
          if (page) {
            pages.delete(page);
          }
        },
      });
      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
        },
      });
    }
    const pathname = decodeURIComponent(new URL(request.url).pathname);
    const requestedPath = resolve(distDir, `.${pathname}`);
    if (requestedPath !== distDir && !requestedPath.startsWith(`${distDir}${sep}`)) {
      return new Response("Forbidden", { status: 403 });
    }

    let filePath = requestedPath;
    if (existsSync(filePath) && statSync(filePath).isDirectory()) {
      filePath = resolve(filePath, "index.html");
    }
    if (!existsSync(filePath) || !statSync(filePath).isFile()) {
      return new Response("Not found", { status: 404 });
    }

    const file = Bun.file(filePath);
    if (filePath.endsWith(".html")) {
      const html = await file.text();
      return new Response(html.replace("</body>", `${reloadScript}</body>`), {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }
    return new Response(file);
  },
});

// Several saves arrive as several events: wait until they stop, then build once.
let pending: ReturnType<typeof setTimeout> | null = null;
function onChange(): void {
  if (pending) {
    clearTimeout(pending);
  }
  pending = setTimeout(async () => {
    pending = null;
    if (sourcesModifiedMs() === builtFromMs) {
      return;
    }
    builtFromMs = sourcesModifiedMs();
    if (await buildAsync()) {
      reloadPages();
    } else {
      console.error(
        "Build failed: the page keeps the last good version until you fix it.",
      );
    }
  }, 150);
}
for (const path of SOURCES) {
  if (existsSync(path)) {
    watch(path, { recursive: true }, onChange);
  }
}

const url = `http://localhost:${port}`;
console.log(
  `Serving ${url} and watching ${SOURCES.join(", ")}. Ctrl-C stops it.`,
);
// --no-open serves without opening a browser (for a check from a script).
if (!process.argv.includes("--no-open")) {
  Bun.spawn(["bun", "src/open.ts", url], {
    stdout: "inherit",
    stderr: "inherit",
  });
}

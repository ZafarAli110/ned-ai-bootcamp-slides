#!/usr/bin/env bun
// Authenticate every request. Never embed an admin key in a deck or the repo.
import { execFileSync } from "node:child_process";

const DEFAULT_TUTOR_URL = "https://ned-ai-slides-tutor.zafarali110.workers.dev";

interface ParsedArgs {
  url: string;
  mode: "mint" | "list" | "prune";
  ttlHours: number;
  count: number;
  oneTime: boolean;
  label: string | null;
  pin: string | null;
}

function parseArgs(argv: string[]): ParsedArgs {
  let url = DEFAULT_TUTOR_URL;
  let mode: "mint" | "list" | "prune" = "mint";
  let ttlHours = 12;
  let count = 1;
  let oneTime = false;
  let label: string | null = null;
  let pin: string | null = null;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i] ?? "";
    if (arg === "--list") {
      mode = "list";
    } else if (arg === "--prune") {
      mode = "prune";
    } else if (arg === "--one-time") {
      oneTime = true;
    } else if (arg === "--url" && argv[i + 1]) {
      url = argv[i + 1]!.replace(/\/+$/, "");
      i += 1;
    } else if (arg === "--hours" && argv[i + 1]) {
      ttlHours = Number(argv[i + 1]);
      i += 1;
    } else if (arg === "--count" && argv[i + 1]) {
      count = Number(argv[i + 1]);
      i += 1;
    } else if (arg === "--label" && argv[i + 1]) {
      label = argv[i + 1]!.trim() || null;
      i += 1;
    } else if (arg === "--pin" && argv[i + 1]) {
      pin = argv[i + 1]!.trim() || null;
      i += 1;
    } else if (arg === "--help" || arg === "-h") {
      printUsageAndExit(0);
    }
  }

  if (!Number.isInteger(ttlHours) || ttlHours < 1 || ttlHours > 12) {
    console.error("Error: --hours must be a number between 1 and 12.");
    process.exit(1);
  }
  if (!Number.isFinite(count) || count < 1 || count > 60) {
    console.error("Error: --count must be a number between 1 and 60.");
    process.exit(1);
  }

  return {
    url,
    mode,
    ttlHours: Math.floor(ttlHours),
    count: Math.floor(count),
    oneTime,
    label,
    pin,
  };
}

function printUsageAndExit(code: number): never {
  console.log(
    [
      "Usage: bun run guest-pin [options]",
      "Options:",
      "  --hours <1..12>   Expiry duration in hours (default: 12)",
      "  --one-time         Bind each PIN to a single browser device",
      "  --count <1..60>    Number of PINs to generate (default: 1)",
      "  --label <text>     Optional label shown in --list output",
      "  --pin <code>       Optional custom PIN value (forces count=1)",
      "  --url <workerUrl>  Override Worker base URL",
      "  --list             List active and expired PIN hashes",
      "  --prune            Delete expired PINs (requires full administrator)",
    ].join("\n"),
  );
  process.exit(code);
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  let adminToken = process.env.ADMIN_TOKEN?.trim() || "";
  if (args.url === DEFAULT_TUTOR_URL && args.mode !== "prune") {
    adminToken = process.env.PIN_ADMIN_TOKEN?.trim() || adminToken;
    if (!adminToken && process.platform === "darwin") {
      try {
        adminToken = execFileSync(
          "/usr/bin/security",
          [
            "find-generic-password",
            "-s",
            "ned-ai-slides.guest-pin",
            "-a",
            "issuer",
            "-w",
          ],
          { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
        ).trim();
      } catch {
        /* No local credential, or Keychain access denied. */
      }
    }
  }
  if (!adminToken) {
    console.error(
      "No administrator credential. Use the instructor Mac or set a private PIN_ADMIN_TOKEN for the production issuer.",
    );
    process.exit(1);
  }
  const headers: Record<string, string> = {
    "X-Admin-Token": adminToken,
  };

  if (args.mode === "list") {
    const res = await fetch(`${args.url}/admin/pins`, {
      method: "GET",
      redirect: "error",
      headers,
    });
    const body = await res.text();
    if (!res.ok) {
      console.error(`HTTP ${res.status}: ${body}`);
      process.exit(1);
    }
    console.log(body);
    return;
  }

  if (args.mode === "prune") {
    const res = await fetch(`${args.url}/admin/pins`, {
      method: "DELETE",
      redirect: "error",
      headers,
    });
    const body = await res.text();
    if (!res.ok) {
      console.error(`HTTP ${res.status}: ${body}`);
      process.exit(1);
    }
    console.log(body);
    return;
  }

  const payload = {
    ttlHours: args.ttlHours,
    oneTime: args.oneTime,
    count: args.pin ? 1 : args.count,
    label: args.label,
    pin: args.pin,
  };
  const res = await fetch(`${args.url}/admin/pin`, {
    method: "POST",
    redirect: "error",
    headers: {
      ...headers,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const body = (await res.json()) as {
    ok?: boolean;
    pins?: string[];
    label?: string;
    oneTime?: boolean;
    expiresAtIso?: string;
    detail?: string;
    error?: string;
  };
  if (!res.ok || !body.pins) {
    console.error(
      `HTTP ${res.status}: ${body.detail ?? body.error ?? JSON.stringify(body)}`,
    );
    process.exit(1);
  }

  console.log(
    `Minted ${body.pins.length} PIN(s) | ${body.oneTime ? "one-time (single device)" : "shared"} | label: ${body.label ?? ""} | expires: ${body.expiresAtIso ? new Date(body.expiresAtIso).toLocaleString("en-PK", { timeZone: "Asia/Karachi" }) + " PKT" : ""}`,
  );
  for (const code of body.pins) {
    console.log(`  ${code}`);
  }
}

void main();

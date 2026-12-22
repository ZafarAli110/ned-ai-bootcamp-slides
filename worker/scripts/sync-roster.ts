#!/usr/bin/env bun
/**
 * Local-only CLI to sync LMS Trainee IDs (TRN-YYYY-NNNNNN) into TutorGate
 * without uploading or printing any raw student PII.
 *
 * Usage:
 *   bun run worker/scripts/sync-roster.ts <file.csv|xlsx|txt> --cohort PSEB-AI-KHI-03 \
 *     [--mode upsert|replace_cohort] [--column "Trainee ID"] [--dry-run]
 */
import { readFileSync } from "node:fs";
import { extname } from "node:path";
import {
  isValidTraineeIdFormat,
  normalizeTraineeId,
} from "#business-logic/security/trainee-id.rules";
import { WebCryptoService } from "#service/security/web-crypto.service";

const DEFAULT_TUTOR_URL = "https://ned-ai-slides-tutor.zafarali110.workers.dev";
const TRN_REGEX = /TRN-\d{4}-\d{4,8}/gi;
const HEADER_MATCH_REGEX = /trainee|reg|roll|student.?id/i;

function decodeXmlEntities(raw: string): string {
  return raw
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex) =>
      String.fromCharCode(parseInt(hex, 16)),
    );
}

function parseDelimitedRow(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]!;
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function extractFromRows(rows: string[][], explicitColumn?: string): string[] {
  const found = new Set<string>();
  if (rows.length === 0) return [];

  const headerRow = rows[0] ?? [];
  let targetCol = -1;
  if (explicitColumn) {
    const wanted = explicitColumn.trim().toLowerCase();
    targetCol = headerRow.findIndex((h) => h.trim().toLowerCase() === wanted);
    if (targetCol < 0) {
      targetCol = headerRow.findIndex((h) =>
        h.trim().toLowerCase().includes(wanted),
      );
    }
  } else {
    targetCol = headerRow.findIndex((h) => HEADER_MATCH_REGEX.test(h.trim()));
  }

  if (targetCol >= 0) {
    for (let r = 1; r < rows.length; r += 1) {
      const cell = rows[r]?.[targetCol] ?? "";
      const norm = normalizeTraineeId(cell);
      if (isValidTraineeIdFormat(norm)) {
        found.add(norm);
      }
    }
  }

  if (found.size === 0 && !explicitColumn) {
    for (const row of rows) {
      for (const cell of row) {
        const matches = cell.match(TRN_REGEX);
        if (!matches) continue;
        for (const m of matches) {
          const norm = normalizeTraineeId(m);
          if (isValidTraineeIdFormat(norm)) found.add(norm);
        }
      }
    }
  }

  return [...found];
}

export function extractTraineeIdsFromText(text: string): string[] {
  const found = new Set<string>();
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const norm = normalizeTraineeId(line);
    if (isValidTraineeIdFormat(norm)) {
      found.add(norm);
      continue;
    }
    const matches = line.match(TRN_REGEX);
    if (matches) {
      for (const m of matches) {
        const matchedNorm = normalizeTraineeId(m);
        if (isValidTraineeIdFormat(matchedNorm)) found.add(matchedNorm);
      }
    }
  }
  return [...found];
}

export function extractTraineeIdsFromCsv(
  text: string,
  options?: { delimiter?: string; column?: string },
): string[] {
  const clean = text.replace(/^\uFEFF/, "");
  const lines = clean.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return [];
  const delimiter =
    options?.delimiter ??
    (lines[0]!.includes("\t") && !lines[0]!.includes(",") ? "\t" : ",");
  const rows = lines.map((line) => parseDelimitedRow(line, delimiter));
  return extractFromRows(rows, options?.column);
}

function parseSharedStrings(xml: string): string[] {
  const items: string[] = [];
  const siMatches = xml.matchAll(/<si[^>]*>([\s\S]*?)<\/si>/g);
  for (const match of siMatches) {
    const inner = match[1] ?? "";
    const parts = [...inner.matchAll(/<t(?:\s+[^>]*)?>([\s\S]*?)<\/t>/g)].map(
      (t) => decodeXmlEntities(t[1] ?? ""),
    );
    items.push(parts.join(""));
  }
  return items;
}

function parseWorksheetRows(xml: string, sharedStrings: string[]): string[][] {
  const rows: string[][] = [];
  for (const rowMatch of xml.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)) {
    const rowInner = rowMatch[1] ?? "";
    const rowValues: string[] = [];
    for (const cellMatch of rowInner.matchAll(/<c([^>]*)>([\s\S]*?)<\/c>/g)) {
      const attrs = cellMatch[1] ?? "";
      const body = cellMatch[2] ?? "";
      const typeMatch = attrs.match(/\bt="([^"]+)"/);
      const cellType = typeMatch?.[1] ?? "";
      if (cellType === "inlineStr") {
        const parts = [
          ...body.matchAll(/<t(?:\s+[^>]*)?>([\s\S]*?)<\/t>/g),
        ].map((t) => decodeXmlEntities(t[1] ?? ""));
        rowValues.push(parts.join("").trim());
      } else {
        const vMatch = body.match(/<v[^>]*>([\s\S]*?)<\/v>/);
        const rawVal = vMatch ? decodeXmlEntities(vMatch[1] ?? "").trim() : "";
        if (cellType === "s") {
          const idx = Number(rawVal);
          rowValues.push(
            Number.isFinite(idx) ? (sharedStrings[idx] ?? "").trim() : "",
          );
        } else {
          rowValues.push(rawVal);
        }
      }
    }
    if (rowValues.some((v) => v.length > 0)) {
      rows.push(rowValues);
    }
  }
  return rows;
}

export function extractTraineeIdsFromXlsx(
  filePath: string,
  column?: string,
): string[] {
  const listRes = Bun.spawnSync(["unzip", "-Z1", filePath]);
  if (listRes.exitCode !== 0) {
    throw new Error(
      "Could not read .xlsx archive. Make sure unzip is installed and the file is valid.",
    );
  }
  const entries = new TextDecoder()
    .decode(listRes.stdout)
    .split(/\r?\n/)
    .filter(Boolean);
  let sharedStrings: string[] = [];
  if (entries.includes("xl/sharedStrings.xml")) {
    const ssRes = Bun.spawnSync([
      "unzip",
      "-p",
      filePath,
      "xl/sharedStrings.xml",
    ]);
    if (ssRes.exitCode === 0) {
      sharedStrings = parseSharedStrings(
        new TextDecoder().decode(ssRes.stdout),
      );
    }
  }

  const sheetFiles = entries.filter((e) =>
    /^xl\/worksheets\/sheet\d+\.xml$/i.test(e),
  );
  const found = new Set<string>();
  for (const sheet of sheetFiles) {
    const sheetRes = Bun.spawnSync(["unzip", "-p", filePath, sheet]);
    if (sheetRes.exitCode !== 0) continue;
    const rows = parseWorksheetRows(
      new TextDecoder().decode(sheetRes.stdout),
      sharedStrings,
    );
    for (const id of extractFromRows(rows, column)) {
      found.add(id);
    }
  }
  return [...found];
}

export async function hashTraineeIds(ids: string[]): Promise<string[]> {
  const crypto = new WebCryptoService();
  const unique = new Set<string>();
  for (const raw of ids) {
    const norm = normalizeTraineeId(raw);
    if (!isValidTraineeIdFormat(norm)) {
      continue;
    }
    unique.add(await crypto.sha256HexAsync(norm));
  }
  return [...unique];
}

interface CliOptions {
  filePath: string;
  cohort: string;
  mode: "upsert" | "replace_cohort";
  column?: string;
  dryRun: boolean;
}

function parseCliArgs(argv: string[]): CliOptions {
  let filePath = "";
  let cohort = "";
  let mode: "upsert" | "replace_cohort" = "upsert";
  let column: string | undefined;
  let dryRun = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]!;
    if (arg === "--cohort" && argv[i + 1]) {
      cohort = argv[i + 1]!;
      i += 1;
    } else if (arg === "--mode" && argv[i + 1]) {
      const m = argv[i + 1]!;
      if (m !== "upsert" && m !== "replace_cohort") {
        throw new Error("--mode must be 'upsert' or 'replace_cohort'.");
      }
      mode = m;
      i += 1;
    } else if (arg === "--column" && argv[i + 1]) {
      column = argv[i + 1]!;
      i += 1;
    } else if (arg === "--dry-run") {
      dryRun = true;
    } else if (!arg.startsWith("-")) {
      filePath = arg;
    }
  }

  if (!filePath || !cohort.trim()) {
    throw new Error(
      'Usage: bun run worker/scripts/sync-roster.ts <file.csv|xlsx|txt> --cohort <cohort> [--mode upsert|replace_cohort] [--column "Trainee ID"] [--dry-run]',
    );
  }
  return { filePath, cohort: cohort.trim(), mode, column, dryRun };
}

async function main(): Promise<void> {
  const opts = parseCliArgs(process.argv.slice(2));
  const ext = extname(opts.filePath).toLowerCase();

  let ids: string[];
  if (ext === ".xlsx") {
    ids = extractTraineeIdsFromXlsx(opts.filePath, opts.column);
  } else if (ext === ".csv" || ext === ".tsv") {
    const text = readFileSync(opts.filePath, "utf-8");
    ids = extractTraineeIdsFromCsv(text, {
      delimiter: ext === ".tsv" ? "\t" : undefined,
      column: opts.column,
    });
  } else {
    const text = readFileSync(opts.filePath, "utf-8");
    ids = extractTraineeIdsFromText(text);
  }

  if (ids.length === 0) {
    console.error(
      "No Trainee IDs (TRN-YYYY-NNNNNN) were found in this file.\n" +
        "Note: LMS Attendance/Performance CSV exports currently include Name and CNIC only.\n" +
        "Export a file containing the Trainee ID column (or pass --column / a .txt list of TRN IDs) and try again.",
    );
    process.exit(1);
  }

  const idHashes = await hashTraineeIds(ids);
  if (opts.dryRun) {
    console.log(
      JSON.stringify(
        {
          dryRun: true,
          cohort: opts.cohort,
          mode: opts.mode,
          count: idHashes.length,
          sampleHashPrefixes: idHashes.slice(0, 3).map((h) => h.slice(0, 10)),
        },
        null,
        2,
      ),
    );
    return;
  }

  const adminToken = (process.env.ADMIN_TOKEN ?? "").trim();
  if (!adminToken) {
    console.error(
      "ADMIN_TOKEN environment variable is required when not using --dry-run.",
    );
    process.exit(1);
  }
  const tutorUrl = (process.env.TUTOR_URL ?? DEFAULT_TUTOR_URL)
    .trim()
    .replace(/\/+$/, "");

  const res = await fetch(`${tutorUrl}/admin/roster`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Admin-Token": adminToken,
    },
    body: JSON.stringify({
      cohort: opts.cohort,
      mode: opts.mode,
      idHashes,
    }),
  });
  const body = await res.text();
  if (!res.ok) {
    console.error(`Sync failed (${res.status}): ${body}`);
    process.exit(1);
  }
  console.log(body);
}

if (import.meta.main) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}

// Generates 12 ChatterboxTTS-voiced visual explainer MP3s and exact beat timestamps.
// Uses the local Apple Silicon MPS-safe ChatterboxTTS venv (~/.local/share/chatterbox-tts/.venv/bin/python).
// Run: bun scripts/build-audio.ts [--only neural-networks,gradient-descent]

import {
  existsSync,
  mkdirSync,
  readdirSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { resolve } from "node:path";
import { homedir } from "node:os";
import { audioBriefings } from "../src/guide/audio-briefings.ts";

const root = resolve(import.meta.dir, "..");
const outDir = resolve(root, "assets", "audio");
const tmpDir = resolve(root, ".tmp", "chatterbox");
const wavDir = resolve(tmpDir, "wavs");
const linesFile = resolve(tmpDir, "lines.json");
const timelineFile = resolve(root, "src", "guide", "audio-timelines.json");
const python = resolve(
  homedir(),
  ".local/share/chatterbox-tts/.venv/bin/python",
);
const ttsScript = resolve(root, "scripts", "tts_cb.py");

mkdirSync(outDir, { recursive: true });
mkdirSync(wavDir, { recursive: true });

if (!existsSync(python)) {
  throw new Error(`ChatterboxTTS Python venv not found at ${python}`);
}

const onlyIdx = process.argv.indexOf("--only");
const onlySet =
  onlyIdx !== -1 && process.argv[onlyIdx + 1]
    ? new Set(process.argv[onlyIdx + 1]!.split(","))
    : null;

const selected = onlySet
  ? audioBriefings.filter((t) => onlySet.has(t.id))
  : audioBriefings;

const allLines = selected.flatMap((topic) =>
  topic.beats.map((b) => ({ id: b.id, say: b.say })),
);
writeFileSync(linesFile, JSON.stringify(allLines, null, 2), "utf-8");

const missingCount = () =>
  allLines.filter((l) => !existsSync(resolve(wavDir, `${l.id}.wav`))).length;

let batch = 0;
while (missingCount() > 0) {
  batch++;
  console.log(
    `[batch ${batch}] voicing up to 3 of ${missingCount()} remaining beats via ChatterboxTTS...`,
  );
  const before = missingCount();
  const proc = Bun.spawnSync(
    [python, ttsScript, linesFile, wavDir, "0.45", "0.5"],
    {
      env: { ...process.env, TTS_MAX_NEW: "3" },
      stdout: "pipe",
      stderr: "inherit",
    },
  );
  if (proc.exitCode !== 0) {
    throw new Error(`tts_cb.py failed (exit ${proc.exitCode})`);
  }
  const after = missingCount();
  if (after === before) {
    throw new Error(`tts_cb.py made no progress (${after} beats still missing)`);
  }
}

function getWavDuration(path: string): number {
  const proc = Bun.spawnSync([
    "ffprobe",
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "default=noprint_wrappers=1:nokey=1",
    path,
  ]);
  const val = Number(proc.stdout.toString().trim());
  if (!Number.isFinite(val) || val <= 0) {
    throw new Error(`Invalid duration for ${path}`);
  }
  return val;
}

function formatDuration(sec: number): string {
  const total = Math.round(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

const GAP_SEC = 0.35;
const LEAD_SEC = 0.15;
const TAIL_SEC = 0.4;

let existingTimelines: Record<
  string,
  { duration: string; totalSec: number; beats: Array<{ id: string; start: number; end: number }> }
> = {};
if (existsSync(timelineFile)) {
  try {
    existingTimelines = JSON.parse(await Bun.file(timelineFile).text());
  } catch {
    existingTimelines = {};
  }
}

let totalBytes = 0;
for (const topic of selected) {
  const wavPaths = topic.beats.map((b) => resolve(wavDir, `${b.id}.wav`));
  const durations = wavPaths.map(getWavDuration);

  let cursor = LEAD_SEC;
  const beatsTimeline: Array<{ id: string; start: number; end: number }> = [];
  const filterParts: string[] = [];
  const inputs: string[] = [];

  wavPaths.forEach((wavPath, i) => {
    inputs.push("-i", wavPath);
    const delayMs = Math.round(cursor * 1000);
    filterParts.push(`[${i}:a]adelay=${delayMs}|${delayMs}[a${i}]`);
    const start = Number(cursor.toFixed(3));
    const end = Number((cursor + durations[i]!).toFixed(3));
    beatsTimeline.push({ id: topic.beats[i]!.id, start, end });
    cursor += durations[i]! + (i < wavPaths.length - 1 ? GAP_SEC : 0);
  });

  const totalSec = Number((cursor + TAIL_SEC).toFixed(3));
  const mixInputs = wavPaths.map((_, i) => `[a${i}]`).join("");
  const filter = `${filterParts.join(";")};${mixInputs}amix=inputs=${wavPaths.length}:normalize=0,apad=whole_dur=${totalSec},loudnorm=I=-16:TP=-1.5:LRA=9[out]`;

  const mp3Path = resolve(outDir, `${topic.id}.mp3`);
  const ff = Bun.spawnSync(
    [
      "ffmpeg",
      "-y",
      "-loglevel",
      "error",
      ...inputs,
      "-filter_complex",
      filter,
      "-map",
      "[out]",
      "-ac",
      "1",
      "-ar",
      "24000",
      "-b:a",
      "40k",
      mp3Path,
    ],
    { stdout: "inherit", stderr: "inherit" },
  );
  if (ff.exitCode !== 0) {
    throw new Error(`ffmpeg failed for ${topic.id} (exit ${ff.exitCode})`);
  }

  const size = statSync(mp3Path).size;
  totalBytes += size;
  existingTimelines[topic.id] = {
    duration: formatDuration(totalSec),
    totalSec,
    beats: beatsTimeline,
  };
  console.log(
    `Built ${topic.id}.mp3 (${formatDuration(totalSec)}, ${(size / 1024).toFixed(1)} KB)`,
  );
}

if (!onlySet) {
  const validFiles = new Set(audioBriefings.map((t) => `${t.id}.mp3`));
  for (const name of readdirSync(outDir)) {
    if (name.endsWith(".mp3") && !validFiles.has(name)) {
      unlinkSync(resolve(outDir, name));
      console.log(`Removed stale audio file: ${name}`);
    }
  }
}

writeFileSync(
  timelineFile,
  JSON.stringify(existingTimelines, null, 2) + "\n",
  "utf-8",
);
console.log(
  `Done: ${selected.length} topic(s), ${(totalBytes / 1024 / 1024).toFixed(2)} MB total.`,
);

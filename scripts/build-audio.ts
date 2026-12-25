// Generates compact static MP3 audio briefings offline using macOS `say` + `ffmpeg`.
// Run: bun scripts/build-audio.ts
// Commit the resulting assets/audio/*.mp3 files so GitHub Pages serves them at $0/play.

import { mkdirSync, unlinkSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { audioBriefings } from "../src/guide/audio-briefings.ts";

const root = resolve(import.meta.dir, "..");
const outDir = resolve(root, "assets", "audio");
const tmpDir = resolve(root, ".tmp", "audio");
mkdirSync(outDir, { recursive: true });
mkdirSync(tmpDir, { recursive: true });

const voice = process.env.TTS_VOICE ?? "Samantha";
const rate = process.env.TTS_RATE ?? "172";

let totalBytes = 0;
for (const item of audioBriefings) {
  const aiff = resolve(tmpDir, `${item.id}.aiff`);
  const mp3 = resolve(outDir, `${item.id}.mp3`);

  const sayProc = Bun.spawnSync(
    ["say", "-v", voice, "-r", rate, "-o", aiff, item.transcript],
    { stdout: "inherit", stderr: "inherit" },
  );
  if (sayProc.exitCode !== 0) {
    throw new Error(`say failed for ${item.id} (exit ${sayProc.exitCode})`);
  }

  const ffProc = Bun.spawnSync(
    [
      "ffmpeg",
      "-y",
      "-loglevel",
      "error",
      "-i",
      aiff,
      "-ac",
      "1",
      "-ar",
      "22050",
      "-b:a",
      "32k",
      mp3,
    ],
    { stdout: "inherit", stderr: "inherit" },
  );
  unlinkSync(aiff);
  if (ffProc.exitCode !== 0) {
    throw new Error(`ffmpeg failed for ${item.id} (exit ${ffProc.exitCode})`);
  }

  const size = statSync(mp3).size;
  totalBytes += size;
  console.log(`Generated ${item.id}.mp3 (${(size / 1024).toFixed(1)} KB)`);
}

console.log(
  `Done: ${audioBriefings.length} briefings, ${(totalBytes / 1024 / 1024).toFixed(2)} MB total.`,
);

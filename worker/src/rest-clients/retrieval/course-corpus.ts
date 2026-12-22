import { miniEntries } from "../../mini-index";
import { projects } from "../../project-index";
import { concepts, labEntries } from "../../../../src/guide/knowledge";
import { REPO_INDEX, type RepoEntry } from "../../repo-index";
import { SLIDES_INDEX } from "../../slides-index";

export const embeddingModel = "@cf/baai/bge-small-en-v1.5";
export const dimensions = 384;
const guide = [...concepts, ...labEntries]
  .filter(({ title }) => title !== "Who teaches the bootcamp?")
  .map(({ title, answer }) => ({
    title,
    path: "guide/" + title,
    snippet: answer,
  }));

// The vector database stores numbers and IDs only. The bundled course is the
// sole source of passages, so a stale database cannot supply arbitrary text.
export const courseEntries = [
  ...Object.values(projects),
  ...miniEntries,
  ...guide,
  ...SLIDES_INDEX,
  ...REPO_INDEX,
].filter(
  (e) =>
    !e.path.includes("instructor-solutions") &&
    !/\bTRN-\d{4}-\d+|[\w.+-]+@[\w.-]+\.[a-z]+/i.test(e.snippet),
);
export function passageText(entry: RepoEntry) {
  return (entry.title + "\n" + entry.snippet).slice(0, 1400);
}
// Include the content in each identifier to discard outdated vector matches.
export function passageId(entry: RepoEntry) {
  const value = entry.path + "\n" + passageText(entry);
  let a = 2166136261,
    b = 5381;
  for (let i = 0; i < value.length; i++) {
    a = Math.imul(a ^ value.charCodeAt(i), 16777619);
    b = Math.imul(b, 33) ^ value.charCodeAt(i);
  }
  return "ned-" + (a >>> 0).toString(36) + "-" + (b >>> 0).toString(36);
}
export function validVector(row: unknown): row is number[] {
  return (
    Array.isArray(row) &&
    row.length === dimensions &&
    row.every(Number.isFinite) &&
    row.some((x) => x !== 0)
  );
}

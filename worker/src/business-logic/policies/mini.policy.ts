import { miniProjects } from "../../../../src/mini-projects";
import { miniEntries } from "../../mini-index";
import type { RepoMatch } from "#business-logic-abstractions/rest-clients/repo-retriever.interface";
const plain = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
export function miniName(text: string) {
  const normalized = " " + plain(text) + " ";
  return miniProjects.find(([title, path, alias]) => {
    const file = path.split("/").at(-1)!;
    const names: string[] = [title, alias, path];
    if (file !== "app.py")
      names.push(file, file.replace(/^\d+_mini_/, "").replace(/\.py$/, ""));
    return names.some((name) => normalized.includes(" " + plain(name) + " "));
  })?.[0];
}

// Keep the entry point alongside the requested step or function. Never mix
// similarly named functions from two different projects.
export function miniPassages(
  name: string,
  question: string,
  retrieved: RepoMatch[],
) {
  const chunks = miniEntries.filter((m) => m.title === name);
  const first = chunks[0];
  if (!first) return [];
  const terms = question.toLowerCase().match(/[a-z][a-z0-9_]{3,}/g) ?? [];
  const line = Number(question.match(/\bline\s+(\d+)/i)?.[1]);
  const ranked = chunks
    .map((chunk, i) => {
      const [start, end] = chunk.path.split("#L")[1]!.split("-L").map(Number);
      const words = new Set(
        chunk.snippet.toLowerCase().match(/[a-z][a-z0-9_]+/g),
      );
      const found = retrieved.findIndex((m) => m.path === chunk.path);
      let score = found < 0 ? 0 : 5 - found;
      for (const term of terms)
        if (words.has(term)) score += term.includes("_") ? 10 : 1;
      if (line >= start! && line <= end!) score += 100;
      if (i === 1) score += 0.5;
      return { ...chunk, score };
    })
    .toSorted((a, b) => b.score - a.score);
  return [
    { ...first, score: null },
    ...ranked.filter((m) => m.path !== first.path),
  ].slice(0, 4);
}

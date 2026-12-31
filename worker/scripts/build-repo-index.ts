// Builds a compact, searchable code/docs index of `ned-ai-bootcamp` for the Slide AI Tutor Worker.
// Run: bun worker/scripts/build-repo-index.ts

import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";

export interface RepoEntry {
  path: string;
  title: string;
  snippet: string;
}

const BOOTCAMP_ROOT = resolve(import.meta.dir, "../../../ned-ai-bootcamp");
const OUT_FILE = resolve(import.meta.dir, "../src/repo-index.ts");
const SKIP_DIRS = new Set([
  ".venv",
  "artifacts",
  "__pycache__",
  "node_modules",
  ".git",
  ".pytest_cache",
  "instructor-solutions",
  "models",
]);
const INCLUDE_ROOTS = [
  "week1",
  "week2",
  "week3",
  "week4",
  "week5",
  "playground/dl",
  "playground/llm",
  "playground/ml",
  "playground/nn-explorer",
  "playground/transformer-explorer",
  "playground/vectors",
];
const MAX_SNIPPET = 220;
const MAX_DOC_CHARS = 90;

const API_SIGNATURES: Array<{ label: string; pattern: RegExp }> = [
  { label: "zero_grad", pattern: /\.zero_grad\s*\(/ },
  { label: "backward", pattern: /\.backward\s*\(/ },
  { label: "optimizer.step", pattern: /optimizer\.step\s*\(/ },
  { label: "nn.Module", pattern: /\bnn\.Module\b/ },
  { label: "DataLoader", pattern: /\bDataLoader\b/ },
  { label: "nn.Conv2d", pattern: /\bnn\.Conv2d\b/ },
  { label: "nn.Linear", pattern: /\bnn\.Linear\b/ },
  { label: "ReLU", pattern: /\bReLU\b|\brelu\b/ },
  { label: "BatchNorm", pattern: /\bBatchNorm\w*\b/ },
  { label: "Dropout", pattern: /\bDropout\b/ },
  { label: "AdamW", pattern: /\bAdamW\b/ },
  { label: "SGD", pattern: /\bSGD\b/ },
  { label: "CrossEntropyLoss", pattern: /\bCrossEntropyLoss\b/ },
  { label: "MSELoss", pattern: /\bMSELoss\b/ },
  { label: "EarlyStopping", pattern: /early_stop|EarlyStopping/i },
  { label: "state_dict", pattern: /\bstate_dict\b/ },
  { label: "torch.no_grad", pattern: /torch\.no_grad\s*\(/ },
  { label: "attention", pattern: /\battention\b/i },
  { label: "softmax", pattern: /\bsoftmax\b/i },
  { label: "ColumnTransformer", pattern: /\bColumnTransformer\b/ },
  { label: "Pipeline", pattern: /\bPipeline\s*\(/ },
  { label: "GridSearchCV", pattern: /\bGridSearchCV\b/ },
  { label: "LogisticRegression", pattern: /\bLogisticRegression\b/ },
  { label: "RandomForest", pattern: /\bRandomForest\w*\b/ },
  { label: "KMeans", pattern: /\bKMeans\b/ },
  { label: "DummyClassifier", pattern: /\bDummyClassifier\b/ },
  { label: "DummyRegressor", pattern: /\bDummyRegressor\b/ },
  { label: "joblib", pattern: /\bjoblib\b/ },
  { label: "FastAPI", pattern: /\bFastAPI\b/ },
  { label: "Pydantic", pattern: /\bBaseModel\b|\bpydantic\b/i },
  { label: "Streamlit", pattern: /\bstreamlit\b|\bst\./ },
  { label: "sqlite3", pattern: /\bsqlite3\b/ },
  { label: "cosine_similarity", pattern: /\bcosine_similarity\b/ },
  { label: "OpenAI", pattern: /\bOpenAI\b/ },
  { label: "ChatOpenAI", pattern: /\bChatOpenAI\b/ },
  { label: "ChatPromptTemplate", pattern: /\bChatPromptTemplate\b/ },
  { label: "with_structured_output", pattern: /\.with_structured_output\s*\(/ },
];

function detectApis(content: string): string[] {
  const hits: string[] = [];
  for (const sig of API_SIGNATURES) {
    if (sig.pattern.test(content)) {
      hits.push(sig.label);
      if (hits.length >= 5) break;
    }
  }
  return hits;
}

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) {
      walk(full, out);
    } else if (
      name.endsWith(".py") &&
      name !== "__init__.py" &&
      !name.startsWith("test_")
    ) {
      out.push(full);
    } else if (name === "README.md") {
      out.push(full);
    }
  }
  return out;
}

function cleanText(raw: string): string {
  return raw
    .replace(/\r/g, "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#*=|`>]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractEntry(absPath: string): RepoEntry | null {
  const relPath = relative(BOOTCAMP_ROOT, absPath).replaceAll("\\", "/");
  // Keep playground concise (READMEs only).
  if (relPath.startsWith("playground/") && !relPath.endsWith("README.md"))
    return null;

  const content = readFileSync(absPath, "utf-8");
  if (!content.trim()) return null;

  let title = relPath.split("/").pop() ?? relPath;
  let snippet = "";

  if (relPath.endsWith(".md")) {
    const heading = content.match(/^#\s+(.+)$/m);
    if (heading?.[1]) title = heading[1].trim().slice(0, 90);
    const withoutHeading = content.replace(/^#\s+.+$/m, "").trim();
    snippet = cleanText(withoutHeading || content).slice(0, MAX_SNIPPET);
  } else {
    const docMatch = content.match(/^(?:r|f)?["']{3}([\s\S]*?)["']{3}/);
    const defs = [...content.matchAll(/^(?:def|class)\s+([A-Za-z_]\w*)/gm)]
      .map((m) => m[1])
      .filter(
        (n): n is string =>
          typeof n === "string" && n.length > 0 && !n.startsWith("_"),
      )
      .slice(0, 5);
    const apis = detectApis(content);

    let docSummary = "";
    if (docMatch?.[1]) {
      const lines = docMatch[1]
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l && !/^[=-]+$/.test(l));
      const firstMeaningful = lines[0];
      if (firstMeaningful) title = firstMeaningful.slice(0, 90);
      const bodyLines = lines
        .slice(1)
        .filter((l) => !/^(?:run\b|usage\b|python\s+|uncomment\b)/i.test(l));
      docSummary = cleanText(bodyLines.join(" "))
        .slice(0, MAX_DOC_CHARS)
        .trim();
    } else {
      docSummary = cleanText(content.slice(0, 500))
        .slice(0, MAX_DOC_CHARS)
        .trim();
    }

    const parts: string[] = [];
    if (apis.length) parts.push(`APIs: ${apis.join(", ")}`);
    if (defs.length) parts.push(`Symbols: ${defs.slice(0, 4).join(", ")}`);
    if (docSummary) parts.push(docSummary);
    snippet = parts.join(" | ").slice(0, MAX_SNIPPET);
  }

  return { path: relPath, title, snippet };
}

const files: string[] = [];
for (const root of INCLUDE_ROOTS) {
  const full = join(BOOTCAMP_ROOT, root);
  try {
    if (statSync(full).isDirectory()) walk(full, files);
  } catch {
    // Skip missing folder.
  }
}

files.sort();
const entries = files
  .map(extractEntry)
  .filter((e): e is RepoEntry => e !== null);
const output = `// Auto-generated by worker/scripts/build-repo-index.ts - do not edit by hand.
export interface RepoEntry {
  path: string;
  title: string;
  snippet: string;
}

export const REPO_INDEX: RepoEntry[] = ${JSON.stringify(entries)};
`;

writeFileSync(OUT_FILE, output, "utf-8");
console.log(
  `Indexed ${entries.length} files (${Math.round(output.length / 1024)} KB) -> ${OUT_FILE}`,
);

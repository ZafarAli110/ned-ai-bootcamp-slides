import katex from "katex";

export function escapeAiHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function formatInlineAi(escaped: string): string {
  const codeSpans: string[] = [];
  const withPlaceholders = escaped.replace(
    /`([^`]+)`/g,
    (_match, code: string) => {
      const token = `\u0000CODE${codeSpans.length}\u0000`;
      codeSpans.push(`<code>${code}</code>`);
      return token;
    },
  );
  return withPlaceholders
    .replace(
      /\[([^\]]+)\]\((https:\/\/[^\s)<>"']+)\)/g,
      '<a class="ai-inline-link" href="$2" target="_blank" rel="noopener noreferrer">$1</a>',
    )
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(?<!\*)\*(?!\s)([^*]+?)(?<!\s)\*(?!\*)/g, "<em>$1</em>")
    .replace(
      /\u0000CODE(\d+)\u0000/g,
      (_match, idx: string) => codeSpans[Number(idx)] ?? "",
    );
}

// Protect code and math before Markdown splits paragraphs and interprets stars.
// Only the math parser owns this markup. Text and invalid formulas stay escaped.
const formulaOrCode =
  /`[^`\n]+`|\\\$|\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([^\n]+?\\\)|(?<!\$)\$(?![\s$])[^$`\n]+?(?<![\s\\])\$(?![\d$])/g;

function renderMarkdownBlock(segment: string): string {
  const equations: string[] = [];
  const lines = segment
    .replaceAll("\u0000", "")
    .replace(formulaOrCode, (token) => {
      if (token.startsWith("`")) return token;
      if (token === "\\$") return "$";
      const block = token.startsWith("$$") || token.startsWith("\\[");
      const delimiter = token.startsWith("$") && !block ? 1 : 2;
      const tex = token.slice(delimiter, -delimiter).trim();
      const key =
        "\u0000" + (block ? "DISPLAY" : "MATH") + equations.length + "\u0000";
      try {
        if (tex.length > 2048) throw new Error("Equation too long");
        const math = katex.renderToString(tex, {
          output: "mathml",
          displayMode: block,
          throwOnError: true,
          trust: false,
          strict: "error",
          maxExpand: 200,
          maxSize: 12,
        });
        equations.push(
          `<span class="ai-equation${block ? " ai-display" : ""}">${math}</span>`,
        );
      } catch {
        equations.push(`<code>${escapeAiHtml(token)}</code>`);
      }
      return key;
    })
    .split("\n");
  const out: string[] = [];
  let para: string[] = [];
  let listType: "ul" | "ol" | null = null;
  let listStart = 1;
  let listItems: string[] = [];

  const flushPara = () => {
    if (!para.length) return;
    out.push(
      `<p class="ai-md-p">${para.map((line) => formatInlineAi(escapeAiHtml(line))).join("<br>")}</p>`,
    );
    para = [];
  };
  const flushList = () => {
    if (!listType || !listItems.length) return;
    const start =
      listType === "ol" && listStart !== 1 ? ` start="${listStart}"` : "";
    out.push(
      `<${listType}${start} class="ai-md-list">${listItems.map((item) => `<li>${formatInlineAi(escapeAiHtml(item))}</li>`).join("")}</${listType}>`,
    );
    listType = null;
    listItems = [];
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushPara();
      // A blank line can separate items in the same list.
      continue;
    }
    if (listItems.length && /^\u0000DISPLAY\d+\u0000$/.test(trimmed)) {
      listItems[listItems.length - 1] += trimmed;
      continue;
    }
    const headingMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch?.[1]) {
      flushPara();
      flushList();
      out.push(
        `<h4 class="ai-md-h">${formatInlineAi(escapeAiHtml(headingMatch[1]))}</h4>`,
      );
      continue;
    }
    const ulMatch = trimmed.match(/^[-*•]\s+(.+)$/);
    if (ulMatch?.[1]) {
      flushPara();
      if (listType !== "ul") {
        flushList();
        listType = "ul";
      }
      listItems.push(ulMatch[1]);
      continue;
    }
    const olMatch = trimmed.match(/^(\d{1,9})[.)]\s+(.+)$/);
    if (olMatch?.[2]) {
      flushPara();
      if (listType !== "ol") {
        flushList();
        listType = "ol";
        listStart = Number(olMatch[1]);
      }
      listItems.push(olMatch[2]);
      continue;
    }
    flushList();
    para.push(rawLine);
  }
  flushPara();
  flushList();
  return out
    .join("")
    .replace(
      /\u0000(?:DISPLAY|MATH)(\d+)\u0000/g,
      (_, index: string) => equations[Number(index)] ?? "",
    );
}

function renderCodeBlock(lang: string, code: string): string {
  const safeLang = escapeAiHtml(lang.trim().toLowerCase() || "code");
  const safeCode = escapeAiHtml(code.replace(/^\n+|\n+$/g, ""));
  return `<div class="ai-code-block"><div class="ai-code-head"><span>${safeLang}</span><button type="button" class="ai-code-copy">Copy</button></div><pre><code>${safeCode}</code></pre></div>`;
}

export function formatAiReply(raw: string): string {
  const normalized = raw.replace(/\r\n/g, "\n");
  const out: string[] = [];
  const fenceRe = /```([A-Za-z0-9_+-]*)[ \t]*\n?([\s\S]*?)```/g;
  let cursor = 0;
  let match: RegExpExecArray | null;
  while ((match = fenceRe.exec(normalized)) !== null) {
    if (match.index > cursor) {
      out.push(renderMarkdownBlock(normalized.slice(cursor, match.index)));
    }
    out.push(renderCodeBlock(match[1] ?? "", match[2] ?? ""));
    cursor = fenceRe.lastIndex;
  }
  const rest = normalized.slice(cursor);
  const openIdx = rest.indexOf("```");
  if (openIdx !== -1) {
    if (openIdx > 0) out.push(renderMarkdownBlock(rest.slice(0, openIdx)));
    const tail = rest.slice(openIdx + 3);
    const nl = tail.indexOf("\n");
    const lang = nl === -1 ? "" : tail.slice(0, nl);
    const code = nl === -1 ? tail : tail.slice(nl + 1);
    out.push(renderCodeBlock(lang, code));
  } else if (rest) {
    out.push(renderMarkdownBlock(rest));
  }
  return out.join("");
}

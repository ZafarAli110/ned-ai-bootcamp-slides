// Generates assets/ai-engineering-curriculum-outline.pdf using Playwright Chromium.
// Run: bun scripts/build-outline-pdf.ts

import { resolve } from "node:path";
import { chromium } from "playwright";

const root = resolve(import.meta.dir, "..");
const outPdf = resolve(root, "assets", "ai-engineering-curriculum-outline.pdf");

const modules: Array<[string, string, string]> = [
  ["1", "Python & Software Engineering Foundations", "Python, OOP, data structures, Git/GitHub, APIs, SQL, testing and debugging"],
  ["2", "Data Analysis & Engineering", "NumPy, Pandas, data cleaning, exploratory data analysis, feature engineering and data pipelines"],
  ["3", "Machine Learning", "Supervised and unsupervised learning, regression, classification, clustering, feature selection, model evaluation, cross-validation and hyperparameter tuning"],
  ["4", "Deep Learning", "Neural networks, backpropagation concepts, PyTorch, CNNs, transformers and pretrained models"],
  ["5", "Microsoft Azure AI (AI-103) Certification Preparation", "AI concepts and workloads, responsible AI, Python-based AI development, Microsoft Foundry, AI models and services, Content Understanding, exam practice and mock assessments"],
  ["6", "Generative AI & LLM Engineering", "LLM fundamentals, prompting, structured outputs, model APIs, open-source models, embeddings and inference"],
  ["7", "RAG & Information Retrieval", "Document processing, chunking, vector databases, semantic search, hybrid retrieval, reranking, citations and RAG evaluation"],
  ["8", "Agentic AI Engineering", "AI agents, tool/function calling, ReAct, LangGraph, state management, MCP, human-in-the-loop and multi-agent fundamentals"],
  ["9", "AI Backend Development", "FastAPI, Pydantic, REST APIs, databases, authentication and asynchronous processing"],
  ["10", "MLOps & LLMOps", "Experiment tracking, model versioning, model serving, evaluation pipelines, monitoring, CI/CD and performance optimization"],
  ["11", "Azure Cloud & AI Deployment", "Azure AI services, Microsoft Foundry, Azure Machine Learning concepts, Docker, cloud deployment, security and monitoring"],
  ["12", "Industry Capstone Project", "End-to-end AI application integrating ML or LLMs, backend development, evaluation and deployment"],
  ["13", "Career & Job Readiness", "GitHub portfolio, technical documentation, code reviews, technical interviews, resume preparation and project presentations"],
];

const rowsHtml = modules
  .map(
    ([num, title, topics]) => `
      <tr>
        <td class="col-num">${num}</td>
        <td class="col-mod">${title}</td>
        <td class="col-top">${topics}</td>
      </tr>`,
  )
  .join("\n");

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>AI Engineering: Curriculum Outline</title>
  <style>
    @page {
      size: A4;
      margin: 18mm 16mm 18mm 16mm;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #0f172a;
      font-size: 11pt;
      line-height: 1.45;
    }
    header {
      border-bottom: 2.5px solid #0f2b38;
      padding-bottom: 10px;
      margin-bottom: 14px;
    }
    .eyebrow {
      font-size: 9pt;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #0b6e82;
      margin: 0 0 4px;
    }
    h1 {
      margin: 0 0 6px;
      font-size: 21pt;
      line-height: 1.15;
      color: #0f172a;
    }
    .meta {
      margin: 4px 0;
      font-size: 10.5pt;
      color: #1e293b;
    }
    .team-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin: 14px 0 16px;
    }
    .team-card {
      border: 1px solid #cbd5e1;
      border-left: 4px solid #0b6e82;
      background: #f8fafc;
      padding: 10px 12px;
      border-radius: 3px;
    }
    .team-card.assistant {
      border-left-color: #b84414;
    }
    .role {
      font-size: 8.5pt;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #0b6e82;
      margin: 0 0 3px;
    }
    .team-card.assistant .role {
      color: #b84414;
    }
    .name {
      font-size: 12pt;
      font-weight: 700;
      color: #0f172a;
      margin: 0 0 5px;
    }
    .contact {
      margin: 2px 0;
      font-size: 9.5pt;
      color: #334155;
    }
    .contact a {
      color: #0b5e73;
      text-decoration: none;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 10pt;
    }
    thead {
      display: table-header-group;
    }
    tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    th {
      background: #0f2b38;
      color: #ffffff;
      text-align: left;
      font-weight: 700;
      padding: 8px 10px;
      border: 1px solid #0f2b38;
      font-size: 9.5pt;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    td {
      border: 1px solid #cbd5e1;
      padding: 8px 10px;
      vertical-align: top;
    }
    tbody tr:nth-child(even) {
      background: #f8fafc;
    }
    .col-num {
      width: 34px;
      text-align: center;
      font-weight: 700;
      color: #0b5e73;
    }
    .col-mod {
      width: 32%;
      font-weight: 600;
      color: #0f172a;
    }
    .col-top {
      color: #1e293b;
    }
  </style>
</head>
<body>
  <header>
    <p class="eyebrow">PSEB / NED University · Weekend AI Engineering Bootcamp</p>
    <h1>AI Engineering Curriculum Outline</h1>
    <p class="meta"><strong>Duration:</strong> 250 Hours &nbsp;|&nbsp; <strong>Target Certification:</strong> Microsoft Certified: Azure AI Apps and Agents Developer Associate (AI-103)</p>
    <p class="meta"><strong>Goal:</strong> Prepare students for AI Engineering roles through practical software engineering, machine learning, Generative AI, deployment, and industry projects.</p>
  </header>

  <section class="team-grid" aria-label="Teaching Team">
    <div class="team-card">
      <p class="role">Lead-Trainer</p>
      <p class="name">Zafar Ali</p>
      <p class="contact">Email: <a href="mailto:zafaralipro110@gmail.com">zafaralipro110@gmail.com</a></p>
      <p class="contact">GitHub: <a href="https://github.com/ZafarAli110">github.com/ZafarAli110</a></p>
      <p class="contact">LinkedIn: <a href="https://www.linkedin.com/in/zafar-ali-14070a173/">linkedin.com/in/zafar-ali-14070a173</a></p>
    </div>
    <div class="team-card assistant">
      <p class="role">Trainer Assistant</p>
      <p class="name">Mehdi Abbas</p>
      <p class="contact">Email: <a href="mailto:mehdiabbas799@gmail.com">mehdiabbas799@gmail.com</a></p>
      <p class="contact">GitHub: <a href="https://github.com/Mehdi-Abbas">github.com/Mehdi-Abbas</a></p>
      <p class="contact">LinkedIn: <a href="https://www.linkedin.com/in/mehdiabbas799/">linkedin.com/in/mehdiabbas799</a></p>
    </div>
  </section>

  <table>
    <thead>
      <tr>
        <th style="width:34px;text-align:center">#</th>
        <th style="width:32%">Module</th>
        <th>Key Topics</th>
      </tr>
    </thead>
    <tbody>
${rowsHtml}
    </tbody>
  </table>
</body>
</html>`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html, { waitUntil: "networkidle" });
await page.pdf({
  path: outPdf,
  format: "A4",
  printBackground: true,
  preferCSSPageSize: true,
});
await browser.close();
console.log(`Generated ${outPdf}`);

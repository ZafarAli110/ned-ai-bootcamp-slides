import type { Slide } from "../src/types.ts";

/**
 * Shared Bootcamp Agenda / Curriculum Outline slides sourced from
 * "AI Engineering — Curriculum Outline" (250 Hours, 13 Modules).
 * Attached to every deck and reachable via the HUD "Outline" button or the `A` key.
 */
export const bootcampOutlineSlides: Slide[] = [
  {
    id: "bootcamp-outline",
    partLabel: "Agenda · 1/2",
    layout: "table",
    eyebrow: "Bootcamp Agenda · 250 Hours",
    title: "AI Engineering Curriculum Outline (Modules 1 to 6)",
    definition: "Prepare students for AI Engineering roles through practical software engineering, ML, GenAI, deployment, and industry projects.",
    columns: ["#", "Module", "Key Topics"],
    rows: [
      ["**1**", "**Python & Software Engineering Foundations**", "Python, OOP, data structures, Git/GitHub, APIs, SQL, testing and debugging"],
      ["**2**", "**Data Analysis & Engineering**", "NumPy, Pandas, data cleaning, EDA, feature engineering and data pipelines"],
      ["**3**", "**Machine Learning**", "Supervised/unsupervised learning, regression, classification, clustering, CV and tuning"],
      ["**4**", "**Deep Learning**", "Neural networks, backpropagation concepts, PyTorch, CNNs, transformers and pretrained models"],
      ["**5**", "**Microsoft Azure AI Fundamentals (AI-901)**", "AI workloads, responsible AI, Microsoft Foundry, Content Understanding, exam practice"],
      ["**6**", "**Generative AI & LLM Engineering**", "LLM fundamentals, prompting, structured outputs, model APIs, open-source models, embeddings"],
    ],
    takeaway: "Press `A` anytime to jump back to this bootcamp agenda; next slide covers Modules 7 to 13.",
    notes: [
      "**Say:** This is our full 250-hour bootcamp roadmap. Every module builds directly on the previous one, starting with Python and software engineering foundations.",
      "**Next:** Advance one slide to show Modules 7 through 13 (RAG, Agents, AI Backend, MLOps, Azure, Capstone, and Career Readiness).",
    ].join("\n"),
  },
  {
    id: "bootcamp-outline-2",
    partLabel: "Agenda · 2/2",
    layout: "table",
    eyebrow: "Bootcamp Agenda · 250 Hours",
    title: "AI Engineering Curriculum Outline (Modules 7 to 13)",
    definition: "From retrieval and agents to production APIs, MLOps, Azure deployment, capstone, and career readiness.",
    columns: ["#", "Module", "Key Topics"],
    rows: [
      ["**7**", "**RAG & Retrieval**", "Chunking, vector DBs, semantic & hybrid search, reranking, citations, RAG eval"],
      ["**8**", "**Agentic AI Engineering**", "Tool calling, ReAct, LangGraph, state, MCP, human-in-the-loop, multi-agent"],
      ["**9**", "**AI Backend Development**", "FastAPI, Pydantic, REST APIs, databases, auth, async processing"],
      ["**10**", "**MLOps & LLMOps**", "Experiment tracking, versioning, serving, eval pipelines, monitoring, CI/CD"],
      ["**11**", "**Azure Cloud & Deployment**", "Azure AI, Microsoft Foundry, Azure ML, Docker, cloud security & monitoring"],
      ["**12**", "**Industry Capstone Project**", "End-to-end ML/LLM app with backend, evaluation, and deployment"],
      ["**13**", "**Career & Job Readiness**", "GitHub portfolio, docs, code reviews, technical interviews, resume, demos"],
    ],
    takeaway: "Module 1 builds the Python, Git, FastAPI, SQL, and testing base used across Modules 6 to 12.",
    notes: [
      "**Say:** Point out how Module 1 connects directly to Module 9 (AI Backend) and Module 12 (Capstone): FastAPI, Pydantic, SQL, Git, and tests are recurring tools all bootcamp.",
      "**Next:** Continue into today's session overview.",
    ].join("\n"),
  },
];

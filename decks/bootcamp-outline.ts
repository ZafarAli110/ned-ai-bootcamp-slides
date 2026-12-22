import type { Slide } from "../src/types.ts";
import { course } from "../src/guide/course.ts";

export const bootcampOutlineSlides: Slide[] = [
  course.slice(0, 6),
  course.slice(6),
].map((modules, index) => ({
  id: index ? "bootcamp-outline-2" : "bootcamp-outline",
  layout: "table",
  partLabel: "Outline · " + (index + 1) + "/2",
  eyebrow: "PSEB / NED University · AI Engineering",
  title: index
    ? "Modules 7 to 13 · Build and deploy"
    : "Modules 1 to 6 · From Python to AI",
  definition: index
    ? "Connect an assistant to tools, deploy it and prepare for Azure AI-103."
    : "Learn to write code, work with data and build an assistant that cites its sources.",
  columns: ["#", "Module", "What you will do"],
  rows: modules.map((m) => [String(m.n), "**" + m.title + "**", m.summary]),
  takeaway: index
    ? "Use Guide to check your skills before the Module 12 mock assessment."
    : "Open Guide for class activities, practice questions and links to Microsoft Learn.",
  notes: index
    ? "Ask which project could demonstrate an Azure skill. Module 11 is the capstone. Module 12 revisits AI-103 before the final portfolio review."
    : "Ask how students might verify an answer. Module 5 introduces model outputs. Module 6 connects answers to documents. Advance to the next slide for the remaining modules.",
}));

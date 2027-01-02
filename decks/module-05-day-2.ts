import type {Deck,Slide} from "../src/types.ts";
import {bootcampOutlineSlides} from "./bootcamp-outline.ts";
import {chapters} from "./module-05/sunday.ts";
import "./module-05/similarity.ts";
import "./module-05/chains.ts";
import "./module-05/serving.ts";
import "./module-05/sprint.ts";

export const deck:Deck={
  title:"Module 5 · Day 2 · Build and test SupportIQ",
  brand:"NED AI Bootcamp",
  footer:"Module 5 · Sunday · Generative AI & LLM Engineering",
  parts:chapters.map(([id,title])=>({id,title})),
  overview:"sun-map",outline:"bootcamp-outline",
  interactions:"module-05-day-2-interactions.ts",fonts:"data:text/css,"
};
export const slides:Slide[]=[
  {id:"sun-cover",layout:"cover",part:"sun-start",eyebrow:"PSEB / NED University · AI Engineering Bootcamp",
   title:"Can we trust this ticket?",subtitle:"Build SupportIQ, a Python application that helps support staff check what a customer actually said.",
   kicker:"Module 5 · Generative AI & LLM Engineering · Day 2",
   motto:"Search → Extract → Verify → Serve",notes:"9:00 AM. Recall Saturday's form and one failure. All Day 2 labs run on Local Qwen only; provider replacement is conceptual in Chapter 03 slides."},
  ...chapters.flatMap(([, , lessons])=>lessons),
  ...bootcampOutlineSlides
];

import type { Deck, Slide } from "../src/types.ts";
import { bootcampOutlineSlides } from "./bootcamp-outline.ts";
import { chapters } from "./module-05/chapters.ts";

export const deck: Deck = {
  title: "Module 5 · Day 1 · Generative AI & LLM Engineering",
  brand: "NED AI Bootcamp",
  footer: "Module 5 · Saturday · Generative AI & LLM Engineering",
  parts: [...chapters.map(([id,title])=>({id,title}))],
  overview: "map",
  outline: "bootcamp-outline",
  interactions: "module-05-day-1-interactions.ts",
  fonts: "data:text/css,",
};

export const slides: Slide[] = [
  {id:"cover",layout:"cover",part:"start",eyebrow:"PSEB / NED University · AI Engineering Bootcamp",
   title:"From a complaint to a support ticket",
   subtitle:"How can a Python program turn a customer’s words into a record that a support clerk can check?",
   kicker:"Module 5 · Generative AI & LLM Engineering · Day 1",
   motto:"Read → Generate → Check",
   notes:"9:00 AM. Ask who has requested a refund by chat. Take one example without personal details. Keep the completed ticket hidden."},
  ...chapters.flatMap(([, , lessons])=>lessons),
  ...bootcampOutlineSlides,
];

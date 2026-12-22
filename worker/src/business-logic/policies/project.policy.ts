import { wantsSubmission } from "./mini-coach.policy";
import { miniName, miniPassages } from "./mini.policy";
import { projects as p } from "../../project-index";
import type { RepoMatch } from "#business-logic-abstractions/rest-clients/repo-retriever.interface";

export function projectName(text: string) {
  const mini = miniName(text);
  if (mini) return mini;
  if (
    /\b(next[ -]?watch|run_etl|test_nextwatch|movies_raw|ratings_raw|get_ranked_movies|get_unwatched_movies)\b/i.test(
      text,
    )
  )
    return "NextWatch";
  if (/\b(ticket tracker|update_ticket|test_tickets)\b/i.test(text))
    return "Ticket Tracker";
  if (/\bweek 3 assignment\b/i.test(text)) return "Week 3 assignment";
  if (/\b(delivery[ -]?iq|test_deliveryiq)\b/i.test(text)) return "DeliveryIQ";
  if (/\bmini[ -]?projects?\b/i.test(text)) return undefined;
  if (/\b(assignment|project|starter|sprint)\b/i.test(text)) {
    const week = text.match(/\b(?:week|module)\s*0?([123])\b/i)?.[1];
    if (week === "1") return "Ticket Tracker";
    if (week === "2") return "NextWatch";
    if (week === "3") return "Week 3 assignment";
  }
  return undefined;
}

export function projectContext(question: string, anchor: string, deck: string) {
  const explicit = projectName(question);
  if (explicit) return explicit;
  if (
    /\b(?:week|module)\s*\d+|\b(neural networks?|deep learning|gradient descent|backpropagation)\b/i.test(
      question,
    )
  )
    return;
  const prior = projectName(anchor);
  if (
    prior &&
    miniName(prior) &&
    (wantsSubmission(question) ||
      /\b(saved|stuck|check|compare|line|function|output|column|explain more|change|result|code|example|data|fit|filter|similarity|normalize|median|predict|break|input|cutoff|walk|demo)\b|\w+_\w+/i.test(
        question,
      ))
  )
    return prior;
  if (/\bmini[ -]?projects?\b/i.test(question)) return;
  if (
    prior &&
    /\b(next|then|continue|years?|invalid|duplicates?|why|explain more|checklist|NotImplementedError|files|setup|submission|requirements|graded|grading|recommendations|cosine|having|joins?|unwatched|rankings?|it|that|this|those|file|command|step|first|second|third|last|start|done|finished|completed|now|run|tests?|pytest|fails?|error|grading|rubric|marks|track|submit|TODO|SQL|votes?|ratings?|genre|movies?|cleaning|charts?|recommend\w*|dashboard|ETL|model card|deliverables?|assignment|project)\b|\.py\b/i.test(
      question,
    )
  )
    return prior;
  if (/\b(assignment|starter|project|sprint)\b/i.test(question))
    return projectName(deck + " project");
  return undefined;
}

function select(...entries: (typeof p)[keyof typeof p][]) {
  return entries.map((entry) => ({ ...entry, score: null }));
}
// Keep the published specification ahead of semantically similar examples.
// Never derive filenames or grading rules from the student's message.
export function projectPassages(
  name: string,
  q: string,
  retrieved: RepoMatch[] = [],
): RepoMatch[] {
  const mini = miniPassages(name, q, retrieved);
  if (mini.length) return mini;
  const grading = /\b(grade|graded|grading|marks?|points?|rubric)\b/i.test(q);
  if (name === "Ticket Tracker" && grading)
    return select(p.ticketGrades, p.tickets);
  const checks = /\b(test\w*|pytest|fail\w*|assert\w*)\b/i.test(q);
  const run = /\b(run|commands?|setup|install|launch|pytest)\b/i.test(q);
  if (name === "Ticket Tracker")
    return run
      ? select(p.ticketRun, p.tickets)
      : select(p.tickets, p.ticketRun);
  if (name === "NextWatch") {
    if (grading) return select(p.movieGrades, p.movieDeliver, p.movieClean);
    if (
      /\b(submit|demo|submission|requirements?|deliverables?|stretch)\b/i.test(
        q,
      )
    )
      return select(p.movieDeliver, p.movieClean, p.movieGrades);

    if (
      /\b(having|left join|unwatched|sql|votes?|queries|step 2|second step)\b/i.test(
        q,
      )
    )
      return select(p.sql, p.sqlTest, p.run, p.next);
    if (/\b(recommend\w*|cosine|similarity|step 3|third step)\b/i.test(q))
      return select(p.recommend, p.recTest, p.next);
    if (/\b(charts?|dashboard|app.py|streamlit|findings|step 4)\b/i.test(q))
      return select(p.charts, p.run, p.next);
    if (/\b(done|finished|completed)\b.*\b(etl|clean\w*)\b/i.test(q))
      return select(p.next, p.sql, p.etlTest);
    if (
      /\b(etl|duplicates?|ratings?|genres?|clean\w*|step 1|first step)\b/i.test(
        q,
      )
    )
      return select(p.etl, p.etlTest, p.next);
    if (run || checks) return select(p.run, p.etlTest, p.next);
    return select(p.next, p.inputs, p.etl, p.run);
  }
  if (/\b(rubric|grad\w*|marks?|points?|weight\w*)\b/i.test(q))
    return select(p.rubric, p.tracks, p.deliver);
  if (/\b(baseline|models?|metrics?|evaluation|split|pipeline)\b/i.test(q))
    return select(p.models, p.deliver, p.delivery);
  if (
    /\b(submit|submission|deliverables?|requirements?|documentation)\b/i.test(q)
  )
    return select(p.tracks, p.deliver, p.models, p.rubric);
  if (run || checks) return select(p.deliveryRun, p.delivery);
  if (name === "DeliveryIQ" && !/track b/i.test(q))
    return select(p.delivery, p.tracks, p.deliveryRun);
  return select(p.tracks, p.models, p.deliver, p.rubric);
}

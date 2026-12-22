import { expect, test } from "bun:test";
import { projectContext, projectPassages } from "../project.policy";
test("project walkthroughs select published instructions, test expectations and grading", () => {
  for (const [question, expected] of [
    ["How is the Week 3 assignment graded?", "Grading Rubric"],
    ["Explain the Week 3 assignment and DeliveryIQ", "Track B"],
    ["How do I run DeliveryIQ?", "train.py"],
    ["What is the Ticket Tracker project?", "update_ticket"],
    ["NextWatch SQL tests", "get_unwatched_movies"],
    ["NextWatch recommender tests", "target_title"],
    ["NextWatch cleaning tests", "rated_at"],
    ["NextWatch charts", "findings"],
  ] as const) {
    const name = projectContext(question, "", "Module 1");
    expect(name).toBeDefined();
    const matches = projectPassages(name!, question);
    expect(matches[0]?.snippet).toContain(expected);
    expect(matches.every((m) => /^week[123]\/.*#L\d+-L\d+$/.test(m.path))).toBe(
      true,
    );
  }
});

import { miniProjects } from "../../../../../src/mini-projects";
test("each published mini-project resolves by name, path and a follow-up on another slide", () => {
  for (const [name, path] of miniProjects) {
    expect(
      projectContext(
        "Walk me through the " + name + " mini-project",
        "",
        "Module 1",
      ),
    ).toBe(name);
    expect(projectContext(path, "", "Module 2")).toBe(name);
    expect(
      projectContext("Which file should I run next?", name, "Module 3"),
    ).toBe(name);
    const matches = projectPassages(name, "Where do I start?");
    expect(matches.length).toBeGreaterThan(0);
    expect(matches.every((m) => m.path.startsWith(path + "#L"))).toBe(true);
  }
});
test("a specific function or line selects the source chunk inside the phone finder", () => {
  const name = projectContext(
    "Explain 03_mini_phone_finder.py",
    "",
    "Module 3",
  )!;
  expect(
    projectPassages(name, "How does normalize_matrix work?").some((m) =>
      m.snippet.includes("def normalize_matrix"),
    ),
  ).toBe(true);
  expect(
    projectPassages(name, "Explain line 68").some((m) =>
      m.snippet.includes("def find_similar_phones"),
    ),
  ).toBe(true);
});

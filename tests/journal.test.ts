import { it, expect } from "vitest";
import { initialState } from "../src/store/seed";
import { execute, applyResult } from "../src/core/commands";
import { seededRng } from "../src/core/random";
import { studyGuides } from "../src/data/study-guides";
import { wordExamples } from "../src/data/word-examples";
import { topicLabel } from "../src/ui/topic-label";
import { vocabularyCollection } from "../src/core/learning-calendar";

it("every daily term has a concrete explanation in addition to the formal definition", () => {
  for (const { term, meaning } of vocabularyCollection(studyGuides)) {
    expect(wordExamples[term], term).toBeTruthy();
    expect(wordExamples[term]).not.toBe(meaning);
  }
});
it("deck labels are human readable without changing a student's own topic", () => {
  expect(topicLabel("life.cells")).toBe("Life Science · Cells");
  expect(topicLabel("life.unknown")).toBe("Life Science");
  expect(topicLabel("Activity 2.1")).toBe("Activity 2.1");
});
it("a second tab keeping the same review note cannot duplicate the first save", () => {
  const state = initialState("hash", "salt", 0);
  const ctx = {
    clock: { now: () => 1 },
    rng: seededRng(2),
    rules: state.rules,
  };
  const save = {
    type: "SaveNote" as const,
    fromReview: true,
    title: "A-ha: Cells",
    topic: "life.cells",
    text: "The nucleus contains DNA.",
  };
  const saved = applyResult(
    state,
    "guest",
    save,
    execute(state, "guest", save, ctx),
    ctx,
  );
  expect(() => execute(saved, "guest", save, ctx)).toThrow(
    /already in your notebook/,
  );
  expect(() =>
    execute(saved, "guest", { ...save, fromReview: false }, ctx),
  ).not.toThrow();
});

import { describe, it, expect } from "vitest";
import { recentRecall } from "../src/core/recall";
import type { Run } from "../src/core/types";
const round = (id: string, correct = true, revision = 0): Run => ({
  id,
  userId: "a",
  deckId: "life.cells",
  level: "easy",
  created: 3,
  ids: ["membrane"],
  mode: "practice",
  completed: true,
  answers: [
    {
      questionId: "membrane",
      value: "membrane",
      correct,
      merits: 3,
      xp: 1,
      questionVersion: revision,
    },
  ],
});
const count = (...runs: Run[]) => recentRecall(runs, "a", "life.cells");
describe("recent recall", () => {
  it("one correct answer and duplicate events don't establish repeat recall", () => {
    const first = round("a");
    expect(
      count({ ...first, answers: first.answers.concat(first.answers) }, first),
    ).toEqual({ practiced: 1, repeated: 0 });
  });
  it("requires different rounds by this student on the same topic and revision", () => {
    expect(
      count(
        round("a"),
        { ...round("b"), userId: "b" },
        { ...round("c"), deckId: "life.body" },
        round("d", true, 1),
      ),
    ).toEqual({ practiced: 1, repeated: 0 });
    expect(count(round("a"), { ...round("b"), mode: "review" })).toEqual({
      practiced: 1,
      repeated: 1,
    });
  });
  it("a subsequent miss resets the evidence without erasing practice", () => {
    expect(
      count(round("a"), round("b"), round("c", false), round("d")),
    ).toEqual({ practiced: 1, repeated: 0 });
  });
});

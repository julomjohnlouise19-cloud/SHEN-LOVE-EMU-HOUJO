import type { Run } from "./types";

// Evidence from the retained rounds on this device. A repeated card in the
// same round, an edited question and a different student never supply proof.
export function recentRecall(
  runs: readonly Run[],
  owner: string,
  deck: string,
) {
  const cards = new Map<string, { version: number; streak: number }>();
  const seen = new Set<string>();
  for (const run of runs) {
    if (run.userId !== owner || run.deckId !== deck || seen.has(run.id))
      continue;
    seen.add(run.id);
    const answers = new Map(run.answers.map((a) => [a.questionId, a]));
    for (const [id, answer] of answers) {
      const prev = cards.get(id);
      const version = answer.questionVersion ?? 0;
      const streak = prev?.version === version ? prev.streak : 0;
      cards.set(id, { version, streak: answer.correct ? streak + 1 : 0 });
    }
  }
  return {
    practiced: cards.size,
    repeated: [...cards.values()].filter((c) => c.streak >= 2).length,
  };
}

import { branchById, branches, deckById } from "../data/catalog";

// Review pages retain the original deck key for export and editing. Freeform
// topic labels on personal pages remain exactly as the learner wrote them.
export function topicLabel(topic: string) {
  const deck = deckById(topic);
  if (deck) return branchById(deck.branch)!.name + " · " + deck.name;
  const branch = branches.find((b) => topic.startsWith(b.id + "."));
  return branch ? branch.name : topic;
}

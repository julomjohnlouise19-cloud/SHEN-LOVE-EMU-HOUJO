// Preview only the reviewed easy cards shared across the four starter decks.
export function sampleIds(deck: string) {
  return ["002", "003", "006"].map((n) => deck + ".e." + n);
}

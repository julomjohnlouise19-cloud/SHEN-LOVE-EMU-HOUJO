import { studyGuides } from "../data/study-guides";
import { hashSeed, seededRng, shuffle } from "./random";
import { object } from "./schema";

export const games = { terms: "Definition duel", letters: "Science scramble" };
export type Game = keyof typeof games;
export type RoomEvent =
  | { type: "hello" | "ready" | "leave" | "ping" }
  | { type: "chat"; text: string }
  | { type: "play"; game: Game; match: string }
  | { type: "score"; match: string; score: number; answered: number };
export type Packet = { from: string; sequence: number; message: RoomEvent };
const validId = (value: unknown) =>
  typeof value === "string" && /^[0-9a-f-]{36}$/.test(value);
export function isPacket(data: unknown): data is Packet {
  if (
    !object(data) ||
    !validId(data.from) ||
    !Number.isSafeInteger(data.sequence) ||
    Number(data.sequence) < 1 ||
    !object(data.message)
  )
    return false;
  const m = data.message;
  switch (m.type) {
    case "hello":
    case "ready":
    case "leave":
    case "ping":
      return true;
    case "chat":
      return (
        typeof m.text === "string" &&
        m.text.trim().length > 0 &&
        m.text.length <= 500
      );
    case "play":
      return validId(m.match) && (m.game === "terms" || m.game === "letters");
    case "score":
      return (
        validId(m.match) &&
        Number.isSafeInteger(m.score) &&
        Number.isSafeInteger(m.answered) &&
        Number(m.answered) <= 5 &&
        Number(m.score) >= 0 &&
        Number(m.answered) >= Number(m.score)
      );
    default:
      return false;
  }
}

export function gameRounds(match: string, game: Game) {
  const rng = seededRng(hashSeed(match + game));
  const bank = studyGuides.flatMap((g) => g.terms);
  const deck = shuffle(
    bank.filter(([name]) => game === "terms" || /^[a-z]{4,13}$/i.test(name)),
    rng,
  );
  return deck.slice(0, 5).map(([answer, clue]) => {
    const options = shuffle(
      [
        answer,
        ...shuffle(
          [
            ...new Set(
              bank.map(([term]) => term).filter((term) => term !== answer),
            ),
          ],
          rng,
        ).slice(0, 3),
      ],
      rng,
    );
    let puzzle = shuffle([...answer.toUpperCase()], rng).join("");
    if (puzzle === answer.toUpperCase()) puzzle = puzzle.slice(1) + puzzle[0];
    return { answer, clue, puzzle, options };
  });
}

export const postcards = {
  cells: {
    name: "Cells",
    deck: "life.cells",
    branch: "life",
    area: "Life Science",
    title: "Can you name this cell part?",
    icon: "microscope",
  },
  atoms: {
    name: "Atoms",
    deck: "chemistry.atoms",
    branch: "chemistry",
    area: "Chemistry",
    title: "What’s inside an atom?",
    icon: "flask",
  },
  forces: {
    name: "Forces",
    deck: "physics.forces",
    branch: "physics",
    area: "Physics",
    title: "What makes motion change?",
    icon: "magnet",
  },
  solar: {
    name: "Solar System",
    deck: "earth.solar",
    branch: "earth",
    area: "Earth & Space",
    title: "How well do you know our solar system?",
    icon: "saturn",
  },
} as const;
export type Postcard = keyof typeof postcards;
export const reactions = {
  heart: "Heart",
  haha: "Haha",
  like: "Like",
  wow: "Wow",
  bulb: "Great idea",
  seedling: "Growing",
  star: "Amazing",
} as const;
export type Reaction = keyof typeof reactions;
export type Content = {
  text: string | null;
  kind?: "text" | "photo" | Postcard;
};
export type Reference = Content & { id: number; sender: string; sent: number };
export type Message = Reference & {
  request: string;
  replyId?: number | null;
  reply?: Reference | null;
  mine?: Reaction | null;
  theirs?: Reaction | null;
};
export type Change = Pick<Message, "id" | "mine" | "theirs"> & {
  removed: boolean;
  revision: number;
};
export function postcardKey(msg: Content): Postcard {
  return msg.kind && Object.hasOwn(postcards, msg.kind)
    ? (msg.kind as Postcard)
    : "cells";
}
export function previewLine(item: Content) {
  if (item.kind === "photo") return "Photo";
  if (item.text == null)
    return "Discovery Postcard · " + postcards[postcardKey(item)].name;
  return respectful(item.text) ? item.text : "Message hidden by filter";
}
// The database independently validates text. Also mask older messages and previews.
const flagged =
  /(^|[^a-z])(n+[ ._*-]*[i!]+[ ._*-]*g+[ ._*-]*g+[ ._*-]*(a+|e+[ ._*-]*r+)s?|f+[ ._*-]*u+[ ._*-]*c+[ ._*-]*k+(ing|er|ed|ers|s)?|s+[ ._*-]*h+[ ._*-]*[i!]+[ ._*-]*t+(ty)?|b+[i!]+t+c+h+|asshole|motherfucker|bullshit|faggot|g+[ ._*-]*a+[ ._*-]*g+[ ._*-]*[oa]+|ta+nga+|ta+ra+nta+do+|u+lo+l+|bo+bo+|pu+ta+(ng[ ._*-]*i+na+(mo)?)?|pu[ ._*-]*ta|pakyu|pota|hinayupak|punyeta|leche|peste[ ._*-]*ka|kupal|buang|tang[ ._*-]*ina(mo)?)([^a-z]|$)/;
export function respectful(text: string) {
  const cleaned = text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u200b-\u200d\u2060\ufeff]/g, "")
    .replace(/[013457@$]/g, (c) => "oieastas"["013457@$".indexOf(c)]);
  return !flagged.test(cleaned);
}
export function updateLetters(
  rows: Message[],
  changes: Change[],
  cutoff: number,
) {
  const byId = new Map(changes.map((c) => [c.id, c]));
  return rows
    .filter((m) => m.sent > cutoff && !byId.get(m.id)?.removed)
    .map((m) => {
      const diff = byId.get(m.id);
      const reply =
        m.reply && (m.reply.sent <= cutoff || byId.get(m.reply.id)?.removed)
          ? null
          : m.reply;
      return diff || reply !== m.reply
        ? {
            ...m,
            reply,
            ...(diff ? { mine: diff.mine, theirs: diff.theirs } : {}),
          }
        : m;
    });
}

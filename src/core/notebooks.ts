import type { User } from "./types";
import { object } from "./schema";

export interface Notebook {
  id: string;
  name: string;
}
export type PageOp = {
  insert: string | { image: string };
  attributes?: Record<string, string | boolean>;
};
export type ScienceNote = User["notes"][number];
export const notebooks = (user: Pick<User, "notebooks">): Notebook[] =>
  user.notebooks ?? [{ id: "general", name: "Science notes" }];
export const sizes = [
  "12px",
  "14px",
  "16px",
  "18px",
  "20px",
  "24px",
  "28px",
  "32px",
  "40px",
  "48px",
];
export const ink = {
  Forest: "#22553c",
  Ocean: "#155887",
  Berry: "#913558",
  Clay: "#8b411f",
  Indigo: "#493990",
};
export const highlights = {
  Lemon: "#ffed9b",
  Mint: "#b9efd0",
  Sky: "#bddfff",
  Peach: "#ffd0b7",
  Rose: "#ffd2e6",
};
const choices: Record<string, (string | boolean)[]> = {
  alt: ["Science notebook illustration"],
  bold: [true],
  italic: [true],
  underline: [true],
  font: ["serif", "monospace", "fredoka"],
  align: ["center", "right", "justify"],
  list: ["ordered", "bullet"],
  size: sizes,
  color: Object.values(ink),
  background: Object.values(highlights),
};
export function validNotebooks(value: unknown): value is Notebook[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.length <= 60 &&
    value[0]?.id === "general" &&
    value.every(
      (b) =>
        object(b) &&
        typeof b.name === "string" &&
        !!b.name.trim() &&
        b.name.length <= 60 &&
        typeof b.id === "string" &&
        /^(general|book-\d+)$/.test(b.id),
    ) &&
    new Set(value.map((b) => b.id)).size === value.length
  );
}
// Accept only the data produced by the editor. HTML, external image URLs,
// arbitrary styles and operation commands are never replayed from storage.
export function validPage(value: unknown): value is PageOp[] {
  if (!Array.isArray(value) || !value.length || value.length > 6000)
    return false;
  let images = 0,
    chars = 0;
  for (const op of value) {
    if (
      !object(op) ||
      !Object.hasOwn(op, "insert") ||
      Object.keys(op).some((k) => k !== "insert" && k !== "attributes")
    )
      return false;
    if (typeof op.insert === "string") chars += op.insert.length;
    else if (
      !object(op.insert) ||
      Object.keys(op.insert).length !== 1 ||
      typeof op.insert.image !== "string" ||
      op.insert.image.length > 160000 ||
      !/^data:image\/webp;base64,UklGR[A-Za-z0-9+/]+={0,2}$/.test(
        op.insert.image,
      ) ||
      ++images > 6
    )
      return false;
    if (
      op.attributes !== undefined &&
      (!object(op.attributes) ||
        !Object.entries(op.attributes).every(
          ([key, v]) =>
            Object.hasOwn(choices, key) && choices[key].includes(v as string),
        ))
    )
      return false;
  }
  return (
    chars <= 20001 &&
    typeof value.at(-1).insert === "string" &&
    value.at(-1).insert.endsWith("\n")
  );
}

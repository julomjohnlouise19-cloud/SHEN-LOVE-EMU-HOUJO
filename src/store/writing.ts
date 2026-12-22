import { validPage, type PageOp } from "../core/notebooks";
import { currentUser, dispatch } from ".";
export interface Draft {
  createId?: string;
  pendingKeep?: boolean;
  id?: string;
  title: string;
  topic: string;
  notebookId: string;
  content: PageOp[];
  expectedRevision: number;
}
// One recovery slot per editor. The unsuffixed slot belongs to the previous
// release. Never consume it when saving or discarding an unrelated page.
const key = (owner: string, slot: string) =>
  "csl:writing:" + owner + (slot ? ":" + slot : "");
export function saveDraft(owner: string, slot: string, draft?: Draft) {
  if (currentUser()?.id !== owner) return;
  try {
    if (draft) sessionStorage.setItem(key(owner, slot), JSON.stringify(draft));
    else sessionStorage.removeItem(key(owner, slot));
  } catch {
    /* The main transaction still reports errors and supports export. */
  }
}
export function readDraft(owner: string, slot: string): Draft | undefined {
  if (currentUser()?.id !== owner) return;
  try {
    const d = JSON.parse(sessionStorage.getItem(key(owner, slot)) ?? "null");
    if (
      d &&
      validPage(d.content) &&
      [d.title, d.topic, d.notebookId].every((v) => typeof v === "string") &&
      Number.isSafeInteger(d.expectedRevision) &&
      (d.id === undefined || (typeof d.id === "string" && !!d.id)) &&
      (d.createId === undefined ||
        (!d.id &&
          typeof d.createId === "string" &&
          /^note-[a-f0-9-]{36}$/.test(d.createId)))
    )
      return d;
  } catch {
    /* An invalid draft must never replace a saved page. */
  }
}

export function unfinishedPages(owner: string) {
  const pages: (Pick<Draft, "title" | "notebookId" | "id"> & {
    slot: string;
  })[] = [];
  if (currentUser()?.id !== owner) return pages;
  const legacy = key(owner, "");
  try {
    for (let i = 0; i < sessionStorage.length; i++) {
      const name = sessionStorage.key(i);
      if (!name || (name !== legacy && !name.startsWith(legacy + ":")))
        continue;
      const slot = name.slice(legacy.length + 1);
      if (name !== legacy && !/^[a-f0-9-]{36}$/.test(slot)) continue;
      const draft = readDraft(owner, slot);
      if (draft)
        pages.push({
          slot,
          title: draft.title,
          notebookId: draft.notebookId,
          id: draft.id,
        });
    }
  } catch {
    // The main notebook can still be read when a browser blocks tab storage.
  }
  return pages;
}

// A refresh can interrupt Keep while the browser waits for another tab's
// transaction. Only resume explicit requests. Ordinary drafts stay manual.
const resuming = new Map<string, Promise<void>>();
export function resumeKeptPages(owner: string) {
  const active = resuming.get(owner);
  if (active) return active;
  const work = finishInterrupted(owner).finally(() => resuming.delete(owner));
  resuming.set(owner, work);
  return work;
}
async function finishInterrupted(owner: string) {
  for (const { slot } of unfinishedPages(owner)) {
    const d = readDraft(owner, slot);
    if (d?.pendingKeep !== true || (!d.id && !d.createId)) continue;
    const {
      id,
      createId,
      title,
      topic,
      notebookId,
      expectedRevision,
      content,
    } = d;
    const saved = currentUser()?.notes.find((n) => n.id === (id ?? createId));
    try {
      // The write may already have committed before the tab was replaced.
      if (
        !saved ||
        saved.title !== title ||
        saved.topic !== topic ||
        saved.notebookId !== notebookId ||
        JSON.stringify(saved.content) !== JSON.stringify(content)
      )
        await dispatch({
          type: "SaveNote",
          id,
          createId,
          title,
          topic,
          notebookId,
          expectedRevision,
          content,
          text: "",
        });
      saveDraft(owner, slot);
    } catch {
      // Quota errors and revision conflicts still require a user's decision.
      saveDraft(owner, slot, { ...d, pendingKeep: false });
    }
  }
}

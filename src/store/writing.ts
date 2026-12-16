import { validPage, type PageOp } from "../core/notebooks";
import { currentUser } from ".";
export interface Draft {
  id?: string;
  title: string;
  topic: string;
  notebookId: string;
  content: PageOp[];
  expectedRevision: number;
}
const key = (owner: string) => "csl:writing:" + owner;
// A per-tab safety copy covers reloads before the autosave transaction commits.
export function saveDraft(owner: string, draft?: Draft) {
  if (currentUser()?.id !== owner) return;
  try {
    if (draft) sessionStorage.setItem(key(owner), JSON.stringify(draft));
    else sessionStorage.removeItem(key(owner));
  } catch {
    /* The main transaction still reports errors and supports export. */
  }
}
export function readDraft(owner: string): Draft | undefined {
  if (currentUser()?.id !== owner) return;
  try {
    const d = JSON.parse(sessionStorage.getItem(key(owner)) ?? "null");
    if (
      d &&
      validPage(d.content) &&
      [d.title, d.topic, d.notebookId].every((v) => typeof v === "string") &&
      Number.isSafeInteger(d.expectedRevision) &&
      (d.id === undefined || typeof d.id === "string")
    )
      return d;
  } catch {
    /* An invalid draft must never replace a saved page. */
  }
}

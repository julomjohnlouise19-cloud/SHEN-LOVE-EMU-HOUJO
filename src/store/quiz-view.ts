// Only a cursor lives here. Scores and the submitted answer always come from
// the committed round. One tab acknowledging feedback cannot advance another.
const key = (owner: string) => "csl:quiz-feedback:" + owner;
const cursors = new Map<string, string | null>();
export function viewingFeedback(owner: string, run: string, count: number) {
  if (!count) return false;
  const name = key(owner);
  if (!cursors.has(name)) {
    try {
      cursors.set(name, sessionStorage.getItem(name));
    } catch {
      return false;
    }
  }
  return cursors.get(name) === run + ":" + count;
}
export function setFeedback(owner: string, run: string, count: number) {
  const name = key(owner);
  const cursor = count ? run + ":" + count : null;
  cursors.set(name, cursor);
  try {
    if (cursor) sessionStorage.setItem(name, cursor);
    else sessionStorage.removeItem(name);
  } catch {
    // Keep the explanation available in memory if session storage is full.
  }
}

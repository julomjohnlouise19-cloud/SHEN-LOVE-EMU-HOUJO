import { LocalStorageAdapter, type Tx } from "./adapter";

type Leaf = { version: 1; run: string; stamp: boolean; bloom: boolean };
export const leafKey = (owner: string) => "csl:cells-leaf:" + owner;
let storage: LocalStorageAdapter | undefined;

// A cosmetic keepsake, independent of XP and the daily flower counter.
// Called in the completion transaction, or alongside an upload receipt.
export function stageLeaf(
  tx: Tx,
  owner: string,
  run: string,
  deck: string,
  mode: string,
) {
  if (owner === "guest" || deck !== "life.cells" || mode !== "practice") return;
  const key = leafKey(owner);
  if (!tx.get(key))
    tx.set<Leaf>(key, { version: 1, run, stamp: false, bloom: false });
}

export function watchLeaf(
  owner: string,
  run: string | undefined,
  visible: () => boolean,
  show: (animate: boolean) => void,
) {
  const store = (storage ??= new LocalStorageAdapter());
  const key = leafKey(owner),
    step = run ? "stamp" : "bloom";
  let busy = false;
  const refresh = async () => {
    if (busy || !visible()) return;
    busy = true;
    try {
      const animate = await store.transaction([key], (tx) => {
        const leaf = tx.get<Leaf>(key);
        if (
          leaf?.version !== 1 ||
          !leaf.run ||
          (run && leaf.run !== run) ||
          !visible()
        )
          return;
        if (leaf[step] || document.hidden) return false;
        tx.set(key, { ...leaf, [step]: true });
        return true;
      });
      if (animate !== undefined && visible()) show(animate);
    } catch {
      // An unavailable receipt must never imply that a discovery saved.
    } finally {
      busy = false;
    }
  };
  const stop = store.subscribe(key, refresh);
  void refresh();
  return stop;
}

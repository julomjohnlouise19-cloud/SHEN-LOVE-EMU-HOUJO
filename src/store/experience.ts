import { currentUser } from ".";
import { LocalStorageAdapter } from "./adapter";
import { defaultSoundVolume, isSoundVolume } from "../core/sound-cues";

export type MotionStyle = "system" | "reduce";
const adapter = new LocalStorageAdapter();
const key = (id: string) => `csl:motion:${id}`;
const motion = new Map<string, MotionStyle>();
const sounds = new Map<string, boolean>();
const volumes = new Map<string, number>();
const volumeRevision = new Map<string, number>();
const volumeKey = (id: string) => `csl:sound-volume:${id}`;
export const soundVolume = (id: string) =>
  volumes.get(id) ?? defaultSoundVolume;
const watched = new Set<string>();
const media = matchMedia("(prefers-reduced-motion: reduce)");
export const getMotionStyle = (id: string): MotionStyle =>
  motion.get(id) ?? "system";
export const soundEnabled = (id: string) => sounds.get(id) ?? false;
export const reducedMotion = () =>
  media.matches || getMotionStyle(currentUser()?.id ?? "") === "reduce";
export function applyExperience() {
  document.documentElement.dataset.motion = reducedMotion() ? "reduce" : "full";
  window.dispatchEvent(
    new CustomEvent("csl:experience", { detail: currentUser()?.id }),
  );
}
media.addEventListener("change", applyExperience);

// Reading saved sound settings requires the discovery passport validator,
// which also imports the science term banks. Keep it off the Welcome path.
async function readSound(id: string) {
  const { loadActivities } = await import("./activities");
  if (currentUser()?.id !== id) return;
  const progress = await loadActivities(id);
  if (currentUser()?.id !== id) return;
  sounds.set(id, progress.sound);
  applyExperience();
}

export async function loadExperience(id: string) {
  if (currentUser()?.id !== id) return;
  if (!watched.has(id)) {
    watched.add(id);
    adapter.subscribe(key(id), (raw) => {
      motion.set(id, raw === "reduce" ? "reduce" : "system");
      if (currentUser()?.id === id) applyExperience();
    });
    adapter.subscribe(volumeKey(id), (raw) => {
      volumes.set(id, isSoundVolume(raw) ? raw : defaultSoundVolume);
      volumeRevision.set(id, (volumeRevision.get(id) ?? 0) + 1);
      if (currentUser()?.id === id) applyExperience();
    });
  }
  const revision = volumeRevision.get(id) ?? 0;
  const [raw, volume] = await Promise.all([
    adapter.get<unknown>(key(id)),
    adapter.get<unknown>(volumeKey(id)),
  ]);
  if (currentUser()?.id !== id) return;
  if (raw !== undefined && raw !== "reduce" && raw !== "system")
    adapter.quarantine(raw);
  motion.set(id, raw === "reduce" ? "reduce" : "system");
  if (volume !== undefined && !isSoundVolume(volume))
    adapter.quarantine(volume);
  if ((volumeRevision.get(id) ?? 0) === revision)
    volumes.set(id, isSoundVolume(volume) ? volume : defaultSoundVolume);
  applyExperience();
  await readSound(id);
}
window.addEventListener("csl:activities", (event) => {
  const id = (event as CustomEvent<string>).detail;
  if (currentUser()?.id !== id) return;
  void readSound(id).catch(() => undefined);
});
export async function saveSound(id: string, enabled: boolean) {
  if (currentUser()?.id !== id)
    throw new Error("Open your own sound settings again.");
  const { activityAction } = await import("./activities");
  if (currentUser()?.id !== id) throw new Error("Reopen your sound settings.");
  await activityAction({ type: "Sound", enabled });
  if (currentUser()?.id !== id) return;
  sounds.set(id, enabled);
  applyExperience();
}
export async function saveMotion(id: string, style: MotionStyle) {
  if (currentUser()?.id !== id || !["system", "reduce"].includes(style))
    throw new Error("Open your own animation settings again.");
  await adapter.transaction([key(id)], (tx) => {
    if (currentUser()?.id !== id)
      throw new Error("Your account changed. Open your own settings again.");
    tx.set(key(id), style);
  });
  motion.set(id, style);
  if (currentUser()?.id === id) applyExperience();
}
export async function saveSoundVolume(id: string, volume: number) {
  if (!isSoundVolume(volume))
    throw new Error("Choose a sound volume from 10 to 100 percent.");
  await adapter.transaction([volumeKey(id)], (tx) => {
    if (currentUser()?.id !== id)
      throw new Error(
        "Your account changed. Open your own sound settings again.",
      );
    tx.set(volumeKey(id), volume);
  });
  if (currentUser()?.id === id) {
    volumes.set(id, volume);
    applyExperience();
  }
}

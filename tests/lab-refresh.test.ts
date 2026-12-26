import { afterEach, beforeEach, expect, test, vi } from "vitest";
const state = vi.hoisted(() => ({ uid: "first", rpc: vi.fn() }));
vi.mock("../src/store/cloud-client", () => ({ client: { rpc: state.rpc } }));
vi.mock("../src/store/cloud", () => ({
  cloudUserId: () => state.uid,
  platformVersion: () => 3,
}));
beforeEach(() => {
  vi.resetModules();
  state.uid = "first";
  state.rpc.mockReset();
  vi.stubGlobal("window", new EventTarget());
});
afterEach(() => vi.unstubAllGlobals());
const saved = (credits: number) => ({ data: { credits }, error: null });
function heldRead() {
  let resolve!: (response: ReturnType<typeof saved>) => void;
  const promise = new Promise<ReturnType<typeof saved>>((r) => {
    resolve = r;
  });
  return { resolve, promise };
}
test("quiz receipts during a lab read share one fresh balance fetch", async () => {
  const { refreshLab, classCredits } = await import("../src/store/platform");
  const first = heldRead();
  state.rpc.mockReturnValueOnce(first.promise).mockResolvedValueOnce(saved(37));
  const screens = [refreshLab(), refreshLab(true)];
  window.dispatchEvent(new Event("csl:quiz-saved"));
  window.dispatchEvent(new Event("csl:quiz-saved"));
  first.resolve(saved(24));
  const balances = await Promise.all(screens);
  expect(balances.map((v) => v.credits)).toEqual([37, 37]);
  expect(classCredits()).toBe(37);
  expect(state.rpc).toHaveBeenCalledTimes(2);
});
test("a new account never inherits a previous wallet during a pending read", async () => {
  const { refreshLab, getLabSnapshot } = await import("../src/store/platform");
  state.rpc.mockResolvedValueOnce(saved(42)).mockResolvedValueOnce(saved(23));
  await refreshLab();
  state.uid = "second";
  const next = refreshLab();
  expect(getLabSnapshot()).toBeUndefined();
  await next;
  expect(getLabSnapshot()?.credits).toBe(23);
});
test("clearing a session discards its held response even on same-account login", async () => {
  const { refreshLab, clearLab, classCredits } =
    await import("../src/store/platform");
  const first = heldRead();
  state.rpc.mockReturnValueOnce(first.promise).mockResolvedValueOnce(saved(51));
  const old = refreshLab();
  clearLab();
  await refreshLab();
  first.resolve(saved(36));
  await expect(old).rejects.toThrow();
  expect(classCredits()).toBe(51);
});

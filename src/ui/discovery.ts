import { currentUser } from "../store";
import { watchLeaf } from "../store/discovery";
import { h } from "./dom";

let stopWatching: (() => void) | undefined;
export function mountDiscovery(page: HTMLElement) {
  stopWatching?.();
  stopWatching = undefined;
  const owner = currentUser();
  const host = page.querySelector<HTMLElement>("[data-discovery]");
  if (!host || !owner || owner.id === "guest" || owner.role !== "student")
    return;
  const run = host.dataset.discovery;
  stopWatching = watchLeaf(
    owner.id,
    run,
    () => host.isConnected && currentUser()?.id === owner.id,
    (animate) => {
      if (host.childElementCount) return;
      host.append(
        h(
          "span",
          {
            class: "cells-leaf" + (animate ? " fresh" : ""),
            title: "First completed Cells practice on this device",
          },
          h("i", { "aria-hidden": true }),
          run ? "Cells leaf saved to your garden" : "Cells leaf",
        ),
      );
    },
  );
}

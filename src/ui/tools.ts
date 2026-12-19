import { currentUser } from "../store";
import { testInboxAvailable } from "../store/community";
import { getColorMode, saveColorMode } from "../store/color-mode";
import { soundEnabled, saveSound } from "../store/experience";
import { activitySound } from "./activity-audio";
import { h, button } from "./dom";
import { icon, jerry } from "./svg";

export function studyTools(close?: () => void) {
  const owner = currentUser()!.id;
  const room = button(
    h(
      "span",
      null,
      icon("classmates", 20),
      testInboxAvailable() ? "Partner games" : "Chat & games",
    ),
    async () => {
      const { studyRoom } = await import("./study-room");
      if (currentUser()?.id !== owner) return;
      close?.();
      studyRoom();
    },
    "tool-trigger",
    { "aria-haspopup": "dialog" },
  );
  return h("div", { class: "study-tools" }, room);
}

export function quickPreferences() {
  const owner = currentUser()!.id;
  const option = (
    label: string,
    graphic: string,
    active: () => boolean,
    save: (value: boolean) => Promise<void>,
  ) => {
    const b = button(
      h("span", null, icon(graphic, 18), label),
      async () => {
        await save(!active());
        b.setAttribute("aria-pressed", String(active()));
        if (active()) void activitySound("flip");
      },
      "tool-trigger",
      { "aria-pressed": active() },
    );
    return b;
  };
  return h(
    "div",
    { class: "quick-preferences" },
    option(
      "Dark mode",
      "moonlight",
      () => getColorMode(owner) === "dark",
      (value) => saveColorMode(owner, value ? "dark" : "light"),
    ),
    option(
      "Sound effects",
      "volume",
      () => soundEnabled(owner),
      (value) => saveSound(owner, value),
    ),
  );
}

export function jerryLauncher() {
  const launcher = button(
    h(
      "span",
      null,
      jerry(),
      h("strong", null, h("span", null, "Ask "), "JERRY"),
    ),
    async () => {
      const { assistant } = await import("./assistant");
      if (!document.querySelector("dialog[open]")) assistant();
    },
    "jerry-launcher",
    {
      "aria-label": "Ask JERRY",
      "aria-haspopup": "dialog",
      title: "Ask JERRY about the lab or a science lesson",
    },
  );
  // On the welcome screen the floating mascot can move out of the way.
  // Inside the lab it has its own space in the phone toolbar.
  let drag: { id: number; y: number; top: number } | undefined;
  let moved = false;
  const mobile = matchMedia("(max-width:760px)");
  launcher.addEventListener("pointerdown", (e) => {
    moved = false;
    if (!mobile.matches || currentUser() || e.button !== 0 || !e.isPrimary)
      return;
    drag = {
      id: e.pointerId,
      y: e.clientY,
      top: launcher.getBoundingClientRect().top,
    };
    launcher.setPointerCapture(e.pointerId);
  });
  launcher.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (Math.abs(e.clientY - drag.y) < 6 && !moved) return;
    moved = true;
    const bottom =
      innerHeight - launcher.offsetHeight - (drag.top + e.clientY - drag.y);
    launcher.style.bottom =
      Math.max(8, Math.min(innerHeight - launcher.offsetHeight - 72, bottom)) +
      "px";
  });
  launcher.addEventListener("lostpointercapture", () => {
    drag = undefined;
  });
  launcher.addEventListener(
    "click",
    (e) => {
      if (moved && e.detail > 0) {
        e.stopImmediatePropagation();
        moved = false;
      }
    },
    true,
  );
  window.addEventListener("resize", () => {
    if (!drag) launcher.style.removeProperty("bottom");
  });
  return launcher;
}

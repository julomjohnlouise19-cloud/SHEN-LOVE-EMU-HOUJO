import { scientistCard, loadSharedPhotos } from "../store/community";
import type { ScientistCard } from "../core/community";
import { withProfileBanner } from "./profile-banner";
import {
  previewLine,
  reactions,
  type Reaction,
  type Message,
} from "../core/messages";

import { h, button, closeViaHistory, modal } from "./dom";
import { icon } from "./svg";
import { openPostcard } from "./quick-practice";
import { postcards, type Postcard } from "../core/messages";
import { imageInputAccept, prepareImage } from "../store/image-file";

export function postcard(
  key: Postcard,
  open?: (
    trigger: HTMLButtonElement,
    id: Parameters<typeof openPostcard>[0],
  ) => void,
) {
  const card = postcards[key];
  const action = button(
    h("span", null, "Try it", icon("arrow", 16)),
    () => open?.(action, card.deck),
    "letter-main",
  );
  return h(
    "article",
    { class: "letter-postcard" },
    h("div", {
      class: key === "cells" ? "slide-paper" : "subject-art",
      "data-subject": card.branch,
      "aria-hidden": true,
    }),
    h(
      "div",
      null,
      h("small", null, icon(card.icon, 18), "Discovery Postcard"),
      h("h3", null, card.title),
      h(
        "div",
        { class: "letter-top" },
        h("span", null, card.name + " · " + card.area),
        open ? action : null,
      ),
    ),
  );
}
export function postcardPicker(
  upgraded: boolean,
  send: (key: Postcard) => void,
) {
  let selected: Postcard = "cells";
  const preview = h(
    "div",
    { class: "stamp-preview", "aria-live": "polite" },
    postcard(selected),
  );
  const tabs = h("div", {
    class: "stamp-picks",
    role: "group",
    "aria-label": "Choose a postcard",
  });
  const submit = button(
    "Send Cells postcard",
    () => {
      close();
      send(selected);
    },
    "letter-main",
  );
  for (const key of Object.keys(postcards) as Postcard[]) {
    const card = postcards[key];
    const pick = button(
      h("span", null, icon(card.icon, 20), card.name),
      () => {
        selected = key;
        for (const b of tabs.querySelectorAll("button"))
          b.setAttribute("aria-pressed", String(b === pick));
        preview.replaceChildren(postcard(key));
        submit.textContent = "Send " + card.name + " postcard";
      },
      "stamp-choice",
      { "aria-pressed": key === selected },
    );
    tabs.append(pick);
  }
  const { dialog, close } = modal("Add postcard", [
    upgraded ? tabs : null,
    preview,
    h(
      "p",
      null,
      "Only the activity is shared. Your answers and score stay private.",
    ),
    submit,
  ]);
  dialog.classList.add("letter-dialog", "letter-picker");
}
export function photoPicker(friend: string, send: (bytes: string) => void) {
  let bytes = "",
    work: AbortController | undefined;
  const status = h("p", { role: "status" }),
    preview = h("div", { class: "letter-photo-preview" });
  const submit = button(
    "Send photo",
    () => {
      if (bytes) {
        close();
        send(bytes);
      }
    },
    "letter-main",
    { disabled: true },
  );
  const input = h("input", {
    type: "file",
    accept: imageInputAccept,
    "aria-label": "Choose a photo",
    hidden: true,
  });
  const choose = button(
    h("span", null, icon("picture", 20), "Choose a photo"),
    () => input.click(),
    "button outline",
  );
  const { close, dialog } = modal("Send a photo", [
    h("p", null, "To " + friend),
    input,
    choose,
    preview,
    status,
    h(
      "small",
      null,
      "Share schoolwork you have permission to send. Leave out names, faces and personal details. The recipient can save a copy.",
    ),
    submit,
  ]);
  dialog.classList.add("letter-dialog", "letter-picker");
  dialog.addEventListener("close", () => {
    work?.abort();
    bytes = "";
    preview.replaceChildren();
  });
  input.addEventListener("change", async () => {
    const file = input.files?.[0];
    if (!file) return;
    input.value = "";
    work?.abort();
    work = new AbortController();
    const { signal } = work;
    bytes = "";
    submit.disabled = true;
    preview.replaceChildren();
    status.textContent = "Preparing preview…";
    try {
      const prepared = await prepareImage(file, "message", signal);
      if (signal.aborted || !dialog.open) return;
      bytes = prepared.preview.split(",")[1];
      preview.replaceChildren(
        h("img", { src: prepared.preview, alt: "Photo to send" }),
      );
      status.textContent = "";
      submit.disabled = false;
    } catch (e) {
      if (!signal.aborted && dialog.open)
        status.textContent =
          e instanceof Error ? e.message : "Choose another photo.";
    }
  });
  choose.focus();
}

export function friendProfile(
  id: string,
  allowed: () => boolean,
  update: (
    card: ScientistCard | null,
  ) => { avatar: HTMLElement; settings?: HTMLElement } | undefined,
) {
  const body = h("div", { class: "friend-sheet-body" });
  const { dialog, close } = modal(
    "Science friend",
    [body],
    false,
    undefined,
    closeViaHistory(
      () =>
        history.state?.friendProfile === id &&
        location.hash === "#/messages" &&
        allowed(),
    ),
  );
  dialog.classList.add("letter-dialog", "friend-sheet");
  async function load() {
    body.replaceChildren(h("p", { role: "status" }, "Opening profile…"));
    try {
      const card = await scientistCard(id);
      if (!dialog.open || !allowed()) return;
      if (!card || card.user_id !== id || card.relationship !== "friends") {
        update(null);
        body.replaceChildren(
          h("p", { role: "status" }, "This profile is no longer shared."),
        );
        return;
      }
      void loadSharedPhotos([card], true);
      const details = update(card);
      if (!details) return;
      const name = h("h3", null, card.display_name);
      const banner = withProfileBanner(
        h("div", { class: "friend-print profile-cover", "aria-hidden": true }),
        id,
      );
      const identity = h(
        "div",
        { class: "friend-name" },
        details.avatar,
        name,
        card.grade ? h("small", null, "Grade " + card.grade) : null,
      );
      body.replaceChildren(
        banner,
        identity,
        ...(card.bio
          ? [h("p", { class: "friend-bio" }, previewLine({ text: card.bio }))]
          : []),
        details.settings ??
          h(
            "small",
            { class: "friend-sharing" },
            icon("lock", 16),
            "Only shared profile details appear here.",
          ),
        button(
          "Back to Messages",
          close,
          details.settings ? "button outline" : "letter-main",
        ),
      );
    } catch {
      if (dialog.open && allowed())
        body.replaceChildren(
          h(
            "p",
            { role: "alert" },
            "Couldn’t open this profile. Check your connection.",
          ),
          button("Retry", load, "letter-main"),
        );
    }
  }
  void load();
  return dialog;
}
type MessageControls = {
  reply: () => void;
  update: (
    action: "unsend" | "react" | "report",
    stamp?: Reaction | null,
  ) => Promise<void>;
};
export function letterMenu(
  row: Message,
  own: boolean,
  { reply, update }: MessageControls,
  modernReactions: boolean,
) {
  const error = h("p", { role: "status" });
  const body = h("div", { class: "letter-actions" });
  const { dialog, close } = modal("Message options", [body, error]);
  dialog.classList.add("letter-dialog", "stamp-menu");
  dialog.dataset.messageId = String(row.id);
  let pending = false;
  const run = async (
    action: "unsend" | "react" | "report",
    stamp?: Reaction | null,
  ) => {
    if (pending) return;
    pending = true;
    error.textContent = action === "unsend" ? "Removing…" : "Saving…";
    try {
      await update(action, stamp);
      if (!dialog.open) return;
      if (action === "report") {
        body.replaceChildren(
          h(
            "p",
            null,
            "Report recorded. If you need help now, speak to a trusted adult.",
          ),
          button("Done", close, "letter-main"),
        );
        error.textContent = "";
      } else close();
    } catch {
      error.textContent =
        "Couldn’t confirm that change. Check your connection and try again.";
    } finally {
      pending = false;
    }
  };
  const confirm = (action: "unsend" | "report") => {
    if (pending) return;
    error.textContent = "";
    const proceed = button(
      action === "report" ? "Confirm report" : "Unsend for everyone",
      () => run(action),
      "letter-main",
    );
    body.replaceChildren(
      h(
        "p",
        null,
        action === "report"
          ? "Send this message to the project owner for review?"
          : "Remove this message from both sides? Copies already seen, saved or reported may remain.",
      ),
      proceed,
      button("Cancel", close, "button outline"),
    );
    proceed.focus();
  };
  body.append(
    h("p", { class: "action-preview" }, previewLine(row)),
    h(
      "div",
      {
        class: "reaction-options",
        role: "group",
        "aria-label": "Choose a reaction",
      },
      ...Object.entries(reactions)
        .filter(([shape]) =>
          modernReactions
            ? ["haha", "heart", "like", "wow"].includes(shape)
            : ["heart", "bulb", "star", "seedling"].includes(shape),
        )
        .map(([shape, label]) =>
          button(
            h("span", null, icon(shape, 24), label),
            () => run("react", row.mine === shape ? null : (shape as Reaction)),
            "stamp-choice",
            {
              "aria-pressed": row.mine === shape,
              "data-stamp": shape,
              "aria-label":
                (row.mine === shape ? "Remove " : "React with ") + label,
            },
          ),
        ),
    ),
    ...(modernReactions &&
    row.mine &&
    ["star", "bulb", "seedling"].includes(row.mine)
      ? [
          button(
            "Remove previous reaction",
            () => run("react", null),
            "button outline",
          ),
        ]
      : []),
    button(
      h("span", null, icon("undo", 18), "Reply"),
      () => {
        if (!pending) {
          close();
          reply();
        }
      },
      "letter-main",
    ),
    own
      ? button("Unsend", () => confirm("unsend"), "button outline")
      : button("Report message", () => confirm("report"), "button outline"),
  );
  body.querySelector("button")?.focus();
}
export function photoViewer(row: Message, fetchPhoto: () => Promise<string>) {
  const box = h("div", { class: "letter-photo-preview" });
  const { dialog } = modal("Shared photo", [box]);
  dialog.classList.add("letter-dialog", "letter-picker");
  dialog.dataset.messageId = String(row.id);
  const unavailable = () =>
    box.replaceChildren(
      h("p", { role: "alert" }, "Photo unavailable."),
      button("Retry", load, "button outline"),
    );
  async function load() {
    box.replaceChildren(h("p", { role: "status" }, "Loading photo…"));
    try {
      const bytes = await fetchPhoto();
      if (!dialog.open) return;
      if (!bytes || bytes.length > 146668 || !/^[A-Za-z0-9+/]+=*$/.test(bytes))
        throw Error();
      box.replaceChildren(
        h("img", {
          src: "data:image/webp;base64," + bytes,
          alt: "Shared photo",
          onError: unavailable,
        }),
      );
    } catch {
      if (dialog.open) unavailable();
    }
  }
  void load();
}

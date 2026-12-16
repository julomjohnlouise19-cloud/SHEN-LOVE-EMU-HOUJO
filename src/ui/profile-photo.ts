import type { User } from "../core/types";
import { currentUser } from "../store";
import { cloudEnabled } from "../store/cloud";
import { imageInputAccept } from "../store/image-file";
import { photoUrl, removePhoto, uploadPhoto } from "../store/photos";
import { avatar } from "./avatar";
import { button, h, modal, setButtonDisabled } from "./dom";
import { icon } from "./svg";

export function gardenPortrait(user: User) {
  const portrait = button(
    h(
      "span",
      { class: "portrait-frame", "aria-hidden": true },
      avatar(user.id, user.name, user.avatar),
      h("span", { class: "portrait-orbit" }, icon("sparkles", 20)),
      h("span", { class: "portrait-camera" }, icon("camera", 18)),
    ),
    () => editProfilePhoto(user, portrait),
    "garden-portrait",
    {
      "aria-label": "Edit profile photo",
      "aria-haspopup": "dialog",
      title: "Edit profile photo",
    },
  );
  return portrait;
}

export function editProfilePhoto(user: User, trigger?: HTMLElement) {
  const learner = currentUser();
  if (learner?.id !== user.id) return;
  const { dialog } = modal(
    "Your profile photo",
    [photoEditor(learner)],
    false,
    trigger,
  );
  dialog.classList.add("photo-dialog");
}
export function photoEditor(user: User) {
  const picker = h("input", {
    type: "file",
    accept: imageInputAccept,
    "aria-label": "Choose profile photo",
  });
  const error = h("p", { class: "form-error", role: "alert" });
  const imageStatus = h("p", {
    class: "fine-print photo-upload-status",
    role: "status",
  });
  let imageBusy = false;
  const remove = button(
    "Remove photo",
    async () => {
      if (imageBusy) return;
      imageBusy = true;
      picker.disabled = true;
      error.textContent = "";
      imageStatus.textContent = "Removing your profile photo…";
      try {
        await removePhoto(user.id);
        if (!picker.isConnected || currentUser()?.id !== user.id) return;
        setButtonDisabled(remove, true);
        imageStatus.textContent = "Your illustrated avatar is ready.";
      } catch (value) {
        error.textContent =
          value instanceof Error ? value.message : "Please try again.";
        imageStatus.textContent =
          "Your photo could not be removed. Please try again.";
      } finally {
        imageBusy = false;
        picker.disabled = false;
        setButtonDisabled(remove, !photoUrl(user.id));
      }
    },
    "text-button",
    { disabled: !photoUrl(user.id) },
  );
  picker.addEventListener("change", async () => {
    const file = picker.files?.[0];
    if (!file || imageBusy) return;
    imageBusy = true;
    error.textContent = "";
    picker.disabled = true;
    setButtonDisabled(remove, true);
    imageStatus.textContent = "Preparing and saving your photo…";
    try {
      await uploadPhoto(user.id, file);
      if (!picker.isConnected || currentUser()?.id !== user.id) return;
      setButtonDisabled(remove, false);
      imageStatus.textContent = "Your photo is saved.";
    } catch (value) {
      error.textContent =
        value instanceof Error
          ? value.message
          : "This photo could not be uploaded.";
      imageStatus.textContent =
        "Choose another image or try again. Your previous photo remains available.";
    } finally {
      imageBusy = false;
      picker.disabled = false;
      picker.value = "";
      setButtonDisabled(remove, !photoUrl(user.id));
    }
  });
  const chooseText = h("span", null, "Choose profile photo");
  const choose = h(
    "label",
    { class: "button primary photo-picker" },
    icon("camera", 18),
    chooseText,
    picker,
  );
  const editor = h(
    "section",
    { class: "profile-photo-editor", "aria-label": "Profile photo" },
    h(
      "div",
      { class: "photo-preview" },
      avatar(user.id, user.name, user.avatar),
    ),
    h(
      "div",
      { class: "photo-controls" },
      h("div", { class: "photo-actions" }, choose, remove),
      h(
        "p",
        { class: "fine-print" },
        "JPG, PNG, WebP, GIF or AVIF up to 20 MB. Your photo is cropped to a square and saved automatically.",
      ),
      h(
        "p",
        { class: "fine-print photo-privacy" },
        icon("lock", 16),
        cloudEnabled && user.id !== "guest"
          ? "Visible to you and authorized teachers. You control sharing with classmates."
          : "Saved in this browser on this device.",
      ),
      imageStatus,
      error,
    ),
  );
  // A signed photo can arrive after the learner opens the editor.
  const sync = () => {
    const saved = !!photoUrl(user.id);
    if (!imageBusy) setButtonDisabled(remove, !saved);
    editor.classList.toggle("has-photo", saved);
  };
  sync();
  queueMicrotask(() => {
    const dialog = editor.closest("dialog");
    if (!dialog?.open) return;
    window.addEventListener("csl:photo", sync);
    dialog.addEventListener(
      "close",
      () => window.removeEventListener("csl:photo", sync),
      { once: true },
    );
  });
  return editor;
}

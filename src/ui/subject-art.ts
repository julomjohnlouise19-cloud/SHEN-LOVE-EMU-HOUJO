import type { BranchId } from "../core/types";
import { h } from "./dom";
import { icon } from "./svg";

export const fieldAssets = import.meta.env.BASE_URL + "field-notes/";
export const subjectPhotos = {
  life: "butterfly",
  chemistry: "fluorite",
  physics: "balloons",
  earth: "jupiter",
} as const;

// Labels live on the quiz and map buttons. The field guide describes each photo.
export function subjectArt(subject: BranchId | "tabby") {
  return h(
    "span",
    {
      class: "subject-art",
      "data-subject": subject,
      "aria-hidden": true,
    },
    subject === "skills" ? icon("microscope", 44) : null,
  );
}

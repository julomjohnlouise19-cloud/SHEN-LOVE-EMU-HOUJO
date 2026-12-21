import type { BranchId } from "../core/types";
import { h } from "./dom";
import { icon } from "./svg";

const symbols: Record<BranchId, string> = {
  life: "seedling",
  chemistry: "solution",
  physics: "magnet",
  earth: "saturn",
  skills: "microscope",
};

export function subjectArt(subject: BranchId) {
  return h(
    "span",
    {
      class: "subject-art",
      "data-subject": subject,
      "aria-hidden": true,
    },
    icon(symbols[subject], 24),
  );
}

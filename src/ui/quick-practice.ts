import { sampleIds } from "../core/sample-cards";
import { seededRng, shuffle } from "../core/random";
import { isCorrect } from "../core/rules";
import type { Question } from "../core/types";
import { branchById, deckById } from "../data/catalog";
import { button, h, modal, progress } from "./dom";
import { icon } from "./svg";

// Signed-out previews read only published cards. Never read classroom edits,
// start a session, or submit answers to the learner's notebook.
// Vite extracts only these reviewed preview cards from the canonical bank.
// A cold first tap does not need a second network trip to start the quiz.
declare const __CELLS_SAMPLE__: Question[];
const samples = {
  "life.cells": async () => ({ default: __CELLS_SAMPLE__ }),
  "chemistry.atoms": () => import("../data/questions/chemistry/atoms.json"),
  "physics.forces": () => import("../data/questions/physics/forces.json"),
  "earth.solar": () => import("../data/questions/earth/solar.json"),
};
type Sample = keyof typeof samples;

function preview(
  id: Sample,
  trigger: HTMLElement,
  backLabel = "Back to subjects",
  postcard?: () => Promise<boolean>,
) {
  const deck = deckById(id)!;
  const body = h("div", { class: "sample-body" });
  const { dialog, close } = modal(deck.name, [body], false, trigger, postcard);
  dialog.classList.add("sample-dialog");
  dialog.dataset.branch = deck.branch;
  const brand = dialog.querySelector<HTMLElement>(".modal-brand-name")!;
  const counter = h("p", { class: "sample-count", id: "sample-count" });
  if (postcard) {
    const back = dialog.querySelector<HTMLButtonElement>(".dialog-close")!;
    back.className = "text-button postcard-back";
    back.replaceChildren(icon("returnArrow", 18), "Messages");
    back.setAttribute("aria-label", "Back to conversation");
  }

  function summary(cards: Question[], missed: Question[]) {
    counter.replaceWith(brand);
    const score = cards.length - missed.length;
    const title = h(
      "h3",
      { tabIndex: -1 },
      score + " of " + cards.length + " correct",
    );
    body.replaceChildren(
      title,
      progress((score / cards.length) * 100, "Quiz score"),
    );
    if (missed.length) {
      body.append(
        button(
          "Retry missed questions",
          () => show(missed, 0, []),
          "button primary full",
        ),
      );
    } else {
      body.append(
        h(
          "p",
          null,
          cards.length === 3
            ? "You got all three right."
            : "You got it on the retry.",
        ),
      );
    }
    body.append(
      button(
        backLabel,
        close,
        missed.length ? "button outline full" : "button primary full",
      ),
      h("small", null, "Practice only. Your score isn’t saved."),
    );
    if (missed.length)
      body.append(
        h(
          "div",
          { class: "sample-review" },
          h("strong", null, "What to review"),
          h(
            "ul",
            null,
            missed.map((card) => h("li", null, card.prompt)),
          ),
        ),
      );
    body.append(h("small", { class: "sample-source" }, deck.sourceNote));
    body.scrollTop = 0;
    dialog.scrollTop = 0;
    title.focus({ preventScroll: true });
  }

  function show(cards: Question[], index: number, missed: Question[]) {
    const card = cards[index];
    counter.textContent = `Practice · Question ${index + 1} of ${cards.length}`;
    if (!counter.isConnected) brand.replaceWith(counter);
    const title = h(
      "h3",
      { tabIndex: -1, "aria-describedby": counter.id },
      card.prompt,
    );
    const feedback = h("div", { role: "status", class: "sample-feedback" });
    const last = index === cards.length - 1;
    const next = button(
      last ? "See my score" : "Next question",
      () => (last ? summary(cards, missed) : show(cards, index + 1, missed)),
      "button primary full",
      { hidden: true },
    );
    const choices = h("div", { class: "sample-options" });
    const options = card.options!;
    const answer = options.find((o) => isCorrect(card, o.id))!;
    function choose(choice: string) {
      if (!next.hidden) return;
      const correct = isCorrect(card, choice);
      if (!correct) missed.push(card);
      for (const el of choices.querySelectorAll("button")) {
        el.setAttribute("aria-disabled", "true");
        el.tabIndex = -1;
        if (el.value === answer.id || el.value === choice) {
          const right = el.value === answer.id;
          el.classList.add(right ? "right" : "miss");
          el.append(icon(right ? "check" : "close", 20));
        }
      }
      feedback.append(
        h("strong", null, correct ? "That’s right!" : "Answer: " + answer.text),
        h("p", null, card.explanation),
      );
      next.hidden = false;
      next.focus({ preventScroll: true });
      feedback.scrollIntoView({ block: "nearest", behavior: "instant" });
      next.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
    const rng = seededRng(crypto.getRandomValues(new Uint32Array(1))[0]);
    for (const option of shuffle(options, rng)) {
      choices.append(
        button(option.text, () => choose(option.id), "button outline", {
          value: option.id,
        }),
      );
    }
    const reader = h(
      "div",
      { class: "sample-reader" },
      title,
      choices,
      feedback,
      h("small", null, "Practice only. Your answers aren’t saved."),
    );
    body.replaceChildren(reader, next);
    body.scrollTop = 0;
    dialog.scrollTop = 0;
    title.focus({ preventScroll: true });
  }

  async function load() {
    body.replaceChildren(
      h("p", { class: "sample-loading", role: "status" }, "Loading questions…"),
    );
    try {
      const questions = (await samples[id]()).default as Question[];
      if (!dialog.open) return;
      // These three reviewed items per deck cover different concepts.
      const previewIds = sampleIds(id);
      const cards = questions.filter(
        (q) =>
          q.reviewed &&
          q.type === "mcq" &&
          q.level === "easy" &&
          q.options?.some((o) => isCorrect(q, o.id)) &&
          previewIds.includes(q.id),
      );
      if (cards.length !== 3) throw new Error("No preview available");
      if (postcard) cards.unshift(...cards.splice(1, 1));
      show(cards, 0, []);
    } catch {
      if (dialog.open)
        body.replaceChildren(
          h(
            "p",
            { role: "alert" },
            "Couldn’t open these questions. Check your connection and try again.",
          ),
          button("Try again", load, "button outline"),
        );
    }
  }
  void load();
  return dialog;
}
export const openPostcard = (
  id: Sample,
  trigger: HTMLElement,
  returnToThread: () => Promise<boolean>,
) => preview(id, trigger, "Return to messages", returnToThread);

export function cellsPreviewButton() {
  const start = button(
    h("span", null, "Try a 3-question quiz", icon("arrow", 18)),
    () => preview("life.cells", start, "Back to welcome"),
    "button primary welcome-try",
    { "aria-haspopup": "dialog" },
  );
  return start;
}

// Tilt the artwork inside a stationary hit target.
function practiceButton(id: Sample) {
  const deck = deckById(id)!;
  const branch = branchById(deck.branch)!;
  const tile = h(
    "span",
    { class: "sample-tile" },
    h("span", {
      class: "subject-art",
      "data-subject": branch.id,
      "aria-hidden": true,
    }),
    h("span", { class: "sample-label" }, branch.name, icon("arrow", 20)),
  );
  const tilt = matchMedia(
    "(hover: hover) and (prefers-reduced-motion: no-preference)",
  );
  const trigger = button(tile, () => preview(id, trigger), "sample-trigger", {
    "aria-label": "Try " + branch.name + " questions",
    "aria-haspopup": "dialog",
    "data-branch": branch.id,
  });
  trigger.addEventListener("pointermove", (event) => {
    if (
      event.pointerType !== "mouse" ||
      document.documentElement.dataset.motion === "reduce" ||
      !tilt.matches
    )
      return;
    const rect = trigger.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width,
      y = (event.clientY - rect.top) / rect.height;
    tile.style.setProperty("--rx", (0.5 - y) * 9 + "deg");
    tile.style.setProperty("--ry", (x - 0.5) * 9 + "deg");
    tile.style.setProperty("--shine", x * 100 + "% " + y * 100 + "%");
  });
  return trigger;
}

export function practiceShelf() {
  return h(
    "section",
    { class: "practice-shelf", "aria-labelledby": "practice-title" },
    h(
      "div",
      { class: "practice-heading" },
      h("h2", { id: "practice-title" }, "Choose a quiz by subject"),
      h("p", null, "3 questions each · No sign-in needed"),
    ),
    h(
      "div",
      { class: "sample-grid" },
      ...(Object.keys(samples) as Sample[]).map(practiceButton),
    ),
  );
}

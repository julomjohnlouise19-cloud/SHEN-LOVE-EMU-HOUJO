import {
  vocabularyCollection,
  vocabularyForDay,
} from "../core/learning-calendar";
import { studyGuides } from "../data/study-guides";
import { deckById } from "../data/catalog";
import { currentUser } from "../store";
import { soundEnabled } from "../store/experience";
import { learningToday, watchLearningDay } from "./learning-day";
import { h, button } from "./dom";
import { subjectArt } from "./subject-art";
import { wordExamples } from "../data/word-examples";
import { studyGuideModal } from "./study-library";
import { activitySound } from "./activity-audio";
import { openDeck } from "./learn";

const words = vocabularyCollection(studyGuides);
export function vocabularyCard() {
  const root = h("section", {
    class: "daily-vocabulary",
    "aria-label": "Vocabulary of the day",
  });
  const owner = currentUser()!.id;
  function render() {
    const today = learningToday();
    const word = vocabularyForDay(words, today)!;
    const deck = deckById(word.deckId)!;
    const meaning = h(
      "div",
      { class: "vocabulary-meaning", id: "daily-word-meaning", hidden: true },
      h("p", null, wordExamples[word.term]),
      h("p", null, h("strong", null, "Scientific meaning · "), word.meaning),
    );
    const reveal = button(
      "Reveal the meaning",
      () => {
        meaning.hidden = !meaning.hidden;
        reveal.replaceChildren(
          h(
            "span",
            { class: "swap-label" },
            meaning.hidden ? "Reveal the meaning" : "Hide the meaning",
          ),
        );
        reveal.setAttribute("aria-expanded", String(!meaning.hidden));
        if (
          !meaning.hidden &&
          currentUser()?.id === owner &&
          soundEnabled(owner)
        )
          void activitySound("flip");
      },
      "button outline",
      { "aria-expanded": false, "aria-controls": "daily-word-meaning" },
    );
    root.replaceChildren(
      h(
        "div",
        { class: "vocabulary-heading" },
        h(
          "span",
          { class: "vocabulary-icon", "aria-hidden": true },
          subjectArt(deck.branch),
        ),
        h("div", null, h("h2", null, "Vocabulary of the day")),
      ),
      h("p", { class: "vocabulary-topic" }, deck.name),
      h("h3", { class: "vocabulary-word" }, word.term),
      h(
        "p",
        { class: "vocabulary-prompt" },
        "What do you think it means? Say it in your own words, then take a peek.",
      ),
      reveal,
      meaning,
      h(
        "div",
        { class: "vocabulary-actions" },
        button(
          "Read its notes & sources",
          () => studyGuideModal(word.deckId, word.term),
          "button outline",
        ),
        button("Try this topic", () => openDeck(word.deckId), "button outline"),
      ),
      h(
        "small",
        { class: "vocabulary-date" },
        "A new word each classroom day · ",
        h("time", { dateTime: today }, today),
      ),
    );
  }
  render();
  watchLearningDay(root, render);
  return root;
}

import { dueReview } from "../core/rules";
import { studyTools } from "./tools";
import { decks, deckById } from "../data/catalog";
import { currentUser, getState } from "../store";
import { LEARNING_DAY_GOAL } from "../core/learning-calendar";
import { learningToday, watchLearningDay } from "./learning-day";
import { gardenPortrait } from "./profile-photo";
import { learningGrowth, activeLearningStreak } from "../core/growth";
import { button, h, progress } from "./dom";
import { icon, gardenRack } from "./svg";
import { go } from "./actions";
import { openDeck, openTopicFinder } from "./learn";
import { APP_NAME } from "./branding";
import { diarySticker } from "./diary-art";
import { learningWeekCard } from "./learning-calendar";
import { vocabularyCard } from "./daily-vocabulary";

export function dashboard() {
  const user = currentUser()!,
    state = getState();
  const growth = learningGrowth(user, state.rules);
  const unfinished = [...state.runs]
    .reverse()
    .find((run) => run.userId === user.id && !run.completed);
  const unfinishedDeck = unfinished ? deckById(unfinished.deckId) : undefined;
  const gradeDecks = decks.filter(
    (deck) => deck.branch !== "skills" && deck.grades.includes(user.grade),
  );
  const recommended =
    gradeDecks.find((deck) => !user.mastery[deck.id]?.completed) ??
    [...gradeDecks].sort(
      (a, b) =>
        (user.mastery[a.id]?.attempts ?? 0) -
        (user.mastery[b.id]?.attempts ?? 0),
    )[0] ??
    decks[0];
  const resume = unfinished && unfinishedDeck ? unfinished : undefined;
  const review = button("", () => go("/review"), "button outline review-due");
  const next = button(
    h(
      "span",
      null,
      resume
        ? `Resume ${unfinishedDeck!.name} · ${resume.answers.length} of ${resume.ids.length}`
        : `Start ${recommended.name} quiz · 5\u00a0min`,
      icon("arrow", 17),
    ),
    () => (resume ? go("/play/" + resume.id) : openDeck(recommended.id)),
    "button primary",
  );
  const choices = h("div", { class: "discovery-actions" });
  const garden = h("div", { class: "lab-garden", role: "img" });
  const gardenNote = h("p", { class: "garden-note" });
  const goal = h("dd");
  const learningStreak = h("dd");
  function updateGarden() {
    const today = learningToday();
    const learner = currentUser();
    if (!learner || learner.id !== user.id) return;
    const count = dueReview(learner, today).length;
    review.replaceChildren(
      h(
        "span",
        null,
        icon("box", 18),
        `Review ${count} missed ${count === 1 ? "question" : "questions"}`,
      ),
    );
    // A skipped review must never silently replace an unfinished round.
    const reviewFirst = count > 0 && !resume;
    review.className =
      "button review-due " + (reviewFirst ? "primary" : "outline");
    next.className = reviewFirst ? "button outline" : "button primary";
    choices.replaceChildren(
      ...(reviewFirst ? [review, next] : count ? [next, review] : [next]),
    );
    const answers = Math.min(
      learner.daily[today]?.answers ?? 0,
      LEARNING_DAY_GOAL,
    );
    const streak = activeLearningStreak(learner, today);
    garden.setAttribute(
      "aria-label",
      `Your garden. ${answers} of ${LEARNING_DAY_GOAL} flowers in bloom today.`,
    );
    garden.replaceChildren(gardenRack(answers));
    gardenNote.textContent =
      answers === LEARNING_DAY_GOAL
        ? "All eight flowers are in bloom today!"
        : "Each answer grows a flower in today’s garden.";
    goal.replaceChildren(
      answers + " / " + LEARNING_DAY_GOAL + " answers",
      progress(
        (answers / LEARNING_DAY_GOAL) * 100,
        "Today’s eight-answer learning goal",
      ),
    );
    learningStreak.replaceChildren(
      streak + (streak === 1 ? " day" : " days"),
      h(
        "small",
        null,
        streak ? "Keep it going tomorrow." : "Start with one answer.",
      ),
    );
  }
  updateGarden();
  watchLearningDay(garden, updateGarden);
  return h(
    "div",
    { class: "dashboard my-lab page-enter" },
    h(
      "div",
      { class: "lab-dock" },
      button(
        h(
          "span",
          null,
          icon("search", 19),
          h("span", null, "Search lessons and notes"),
          h("kbd", null, "Ctrl K"),
        ),
        openTopicFinder,
        "lab-finder",
        {
          "aria-label": "Find a topic · Search lessons and notes",
          "aria-haspopup": "dialog",
          "aria-keyshortcuts": "Control+k Meta+k",
        },
      ),
      studyTools(),
    ),
    h(
      "section",
      { class: "my-lab-welcome", "aria-label": "Welcome to " + APP_NAME },
      h(
        "div",
        { class: "my-lab-welcome-top" },
        h(
          "div",
          null,
          h(
            "h1",
            null,
            user.id === "guest"
              ? "Hey, curious mind!"
              : "Hey, " + user.name.split(" ")[0] + "!",
          ),
        ),
        h(
          "div",
          { class: "lab-garden-copy" },
          h(
            "p",
            { class: "my-lab-introduction" },
            "Explore science at your own pace.",
          ),
          gardenNote,
          h("div", { "data-discovery": "", role: "status" }),
        ),
        h("div", { class: "lab-illustration" }, garden, gardenPortrait(user)),
      ),
      h(
        "section",
        {
          class: "my-lab-next-step",
          "aria-label": resume
            ? "Continue your science session"
            : "Your next discovery",
        },
        h(
          "div",
          null,
          h(
            "h2",
            null,
            icon("cards", 22),
            resume ? unfinishedDeck!.name : recommended.name,
          ),
          h(
            "p",
            null,
            resume
              ? resume.answers.length +
                  " of " +
                  resume.ids.length +
                  " cards answered"
              : "8 cards · Grade " + user.grade,
          ),
          resume
            ? progress(
                (resume.answers.length / resume.ids.length) * 100,
                "Session progress",
              )
            : null,
        ),
        choices,
      ),
    ),
    h(
      "dl",
      { class: "my-lab-details", "aria-label": "Your learning at a glance" },
      h(
        "div",
        null,
        h(
          "dt",
          null,
          h(
            "span",
            { class: "my-lab-art", "aria-hidden": true },
            diarySticker(0),
          ),
          "Your scientist",
        ),
        h(
          "dd",
          null,
          growth.title.name,
          h("small", null, "Level " + growth.level),
        ),
      ),
      h(
        "div",
        null,
        h("dt", null, icon("dailyGoal", 22), "Today’s goal"),
        goal,
      ),
      h(
        "div",
        null,
        h("dt", null, icon("streak", 22), "Learning streak"),
        learningStreak,
      ),
    ),
    vocabularyCard(),
    learningWeekCard(),
  );
}

import type { Answer } from "../core/types";
import { currentUser, dispatch, getState, loadDeck } from "../store";
import { answerLabel, levelOf } from "../core/rules";
import { seededRng, shuffle, hashSeed } from "../core/random";
import { deckById, branchById } from "../data/catalog";
import { h, button, field, input, progress, toast, modal } from "./dom";
import { icon, diagram, mascot } from "./svg";
import { act, go, refresh } from "./actions";
import { empty } from "./shell";
import { startDeck } from "./learn";
import { growthCelebration } from "./growth-card";
import { learningGrowth } from "../core/growth";
import { learningToday } from "./learning-day";
import { soundEnabled } from "../store/experience";
import {
  soundButton,
  celebrateLevelUp,
  celebrateCorrectAnswer,
  clearCelebration,
} from "./experience-controls";
import { activitySound } from "./activity-audio";
import { announceAchievements } from "./achievement-updates";
import { setFeedback, viewingFeedback } from "../store/quiz-view";
import { sourceButton } from "./sources";
import {
  incorrectChoiceRationale,
  questionDiagram,
} from "../core/learning-support";
import { reasoningCheck } from "./reasoning-check";
const hints = new Set<string>();
const selectedAnswers = new Map<string, Answer>();
export async function playPage(runId: string) {
  const run = getState().runs.find(
    (r) => r.id === runId && r.userId === currentUser()?.id,
  );
  if (!run)
    return empty(
      "cat",
      "Let’s open a fresh deck.",
      "That session is no longer here. A new discovery is waiting.",
      button("Explore science", () => go("/island"), "button primary"),
    );
  const bank = await loadDeck(run.deckId),
    deck = deckById(run.deckId)!;
  const revealing = viewingFeedback(run.userId, runId, run.answers.length);
  if (run.completed && !revealing) return resultPage(runId);
  const index = revealing ? run.answers.length - 1 : run.answers.length,
    q = bank.find((q) => q.id === run.ids[index]);
  if (!q)
    return empty(
      "cat",
      "This card was changed.",
      "An admin updated the question bank. Your earlier answers are safe; start a fresh deck.",
      button(
        "Open another deck",
        () => go(`/branch/${deck.branch}`),
        "button primary",
      ),
    );
  const result = revealing ? run.answers[index] : undefined;
  const cardKey = `${run.userId}:${runId}:${index}`;
  let value: Answer = result?.value ?? selectedAnswers.get(cardKey) ?? "";
  const answerArea = h("div", { class: "answer-area" });
  const submit = button("Check my answer", () => undefined, "button primary", {
    type: "submit",
    disabled: !value || revealing,
  });
  const update = (answer: Answer) => {
    value = answer;
    selectedAnswers.set(cardKey, answer);
    submit.disabled =
      revealing || !answer || (Array.isArray(answer) && answer.length === 0);
  };
  if (q.type === "order") {
    const order =
      Array.isArray(value) && value.length
        ? value
        : shuffle(
            q.options!.map((o) => o.id),
            seededRng(hashSeed(q.id)),
          );
    if (!revealing) update(order);
    const moveStep = (index: number, direction: -1 | 1) => {
      const target = index + direction;
      [order[index], order[target]] = [order[target], order[index]];
      update(order);
      renderOrder();
      // Follow the moved label, switching direction at the ends of the list.
      const row = answerArea.querySelectorAll(".order-row")[target];
      const controls = row.querySelectorAll("button");
      const next = controls[direction === -1 ? 0 : 1];
      (next.disabled
        ? row.querySelector<HTMLButtonElement>("button:enabled")
        : next
      )?.focus();
    };
    const renderOrder = () =>
      answerArea.replaceChildren(
        h(
          "p",
          { class: "answer-instruction" },
          icon("island", 16),
          "Move the steps into the right order.",
        ),
        ...order.map((id, i) =>
          h(
            "div",
            { class: "order-row" },
            h("span", { class: "option-letter" }, i + 1),
            h("span", null, q.options!.find((o) => o.id === id)!.text),
            button(
              icon("arrow", 18),
              () => moveStep(i, -1),
              "icon-button move-up",
              {
                disabled: revealing || i === 0,
                "aria-label": `Move step ${i + 1} up`,
              },
            ),
            button(
              icon("arrow", 18),
              () => moveStep(i, 1),
              "icon-button move-down",
              {
                disabled: revealing || i === order.length - 1,
                "aria-label": `Move step ${i + 1} down`,
              },
            ),
          ),
        ),
      );
    renderOrder();
  } else if (
    q.type === "match" &&
    typeof q.answer === "object" &&
    !Array.isArray(q.answer)
  ) {
    const pairs = Object.entries(q.answer),
      values = shuffle(
        pairs.map(([, v]) => v),
        seededRng(hashSeed(q.id)),
      );
    const answers: Record<string, string> =
      typeof value === "object" && !Array.isArray(value) ? { ...value } : {};
    submit.disabled = revealing || pairs.some(([k]) => !answers[k]);
    for (const [key] of pairs) {
      const select = h(
        "select",
        { "aria-label": `Match ${key}`, disabled: revealing },
        h("option", { value: "" }, "Choose its partner…"),
        ...values.map((v) =>
          h("option", { value: v, selected: answers[key] === v }, v),
        ),
      );
      select.addEventListener("change", () => {
        answers[key] = select.value;
        update(answers);
        submit.disabled = pairs.some(([k]) => !answers[k]);
      });
      answerArea.append(
        h(
          "div",
          { class: "match-row" },
          h("strong", null, key),
          icon("arrow", 17),
          select,
        ),
      );
    }
  } else if (q.options) {
    const excluded = hints.has(cardKey)
      ? q.options.find((option) => option.id !== q.answer)
      : undefined;
    for (const [i, option] of q.options.entries()) {
      if (option === excluded) continue;
      const right = revealing && option.id === q.answer;
      const wrong = revealing && value === option.id && !result?.correct;
      const control = button(
        h(
          "span",
          null,
          h("span", { class: "option-letter" }, String.fromCharCode(65 + i)),
          h("span", null, option.text),
          right
            ? icon("check", 18)
            : wrong
              ? icon("close", 18)
              : h("span", { class: "option-mark", "aria-hidden": true }),
        ),
        () => {
          update(option.id);
          // Keep the focused answer in the document when changing selection.
          for (const item of answerArea.querySelectorAll(".answer-option")) {
            item.classList.toggle("selected", item === control);
            item.setAttribute("aria-pressed", String(item === control));
          }
        },
        `answer-option ${value === option.id ? "selected" : ""} ${right ? "correct" : wrong ? "incorrect" : ""}`,
        { disabled: revealing, "aria-pressed": value === option.id },
      );
      answerArea.append(control);
    }
  } else {
    const answer = input(
      "answer",
      q.type === "calc" ? "Your number goes here…" : "Your idea goes here…",
      String(revealing ? (result?.value ?? "") : value),
      q.type === "calc" ? "number" : "text",
    );
    answer.disabled = revealing;
    if (q.type === "calc") answer.step = "any";
    answer.addEventListener("input", () => update(answer.value));
    answerArea.append(
      field(q.unit ? `Answer in ${q.unit}` : "Your answer", answer),
    );
  }
  const form = h(
    "form",
    {
      onSubmit: async (e: SubmitEvent) => {
        e.preventDefault();
        if (revealing || submit.disabled) return;
        clearCelebration();
        submit.disabled = true;
        try {
          const owner = currentUser()?.id;
          const events = await dispatch({
            type: "SubmitAnswer",
            runId,
            question: q,
            value,
          });
          if (owner && currentUser()?.id === owner) {
            setFeedback(owner, runId, index + 1);
            selectedAnswers.delete(cardKey);
            if (soundEnabled(owner))
              void activitySound(
                events.some((event) => event.type === "LevelUp")
                  ? "level"
                  : events.some((event) => event.type === "BadgeEarned")
                    ? "badge"
                    : events.some(
                          (event) =>
                            event.type === "AnswerSubmitted" &&
                            event.data?.correct,
                        )
                      ? "correct"
                      : "wrong",
              );
            if (
              events.some(
                (event) =>
                  event.type === "AnswerSubmitted" && event.data?.correct,
              )
            )
              celebrateCorrectAnswer();
            else if (events.some((event) => event.type === "LevelUp"))
              celebrateLevelUp();
            announceAchievements(events, owner);
          }
          refresh();
        } catch (e) {
          toast(e instanceof Error ? e.message : "Please try again.");
          submit.disabled = false;
        }
      },
    },
    answerArea,
    !revealing
      ? h(
          "div",
          { class: "answer-controls" },
          button(
            h(
              "span",
              null,
              icon("sparkles", 15),
              hints.has(cardKey) ? "You’ve got this" : "A little hint?",
            ),
            () => {
              hints.add(cardKey);
              if (q.type === "order" && Array.isArray(q.answer))
                toast(
                  `Start with: ${q.options?.find((o) => o.id === (q.answer as string[])[0])?.text}.`,
                );
              else if (
                q.type === "match" &&
                typeof q.answer === "object" &&
                !Array.isArray(q.answer)
              ) {
                const [key, partner] = Object.entries(q.answer)[0];
                toast(`One little connection: ${key} → ${partner}.`);
              } else if (q.type === "calc")
                toast(
                  `A little formula clue: ${q.explanation.split(" = ").slice(0, 2).join(" = ").split(". ")[0]}.`,
                );
              else if (!q.options)
                toast(
                  `Think about ${q.curriculumArea.toLowerCase()}. Try the science term or a short answer.`,
                );
              else {
                if (value === q.options.find((o) => o.id !== q.answer)?.id)
                  selectedAnswers.delete(cardKey);
                toast("One unlikely choice is tucked away. Take another look.");
              }
              refresh();
            },
            "text-button",
            { disabled: hints.has(cardKey) },
          ),
          submit,
        )
      : null,
  );
  return h(
    "div",
    {
      class: "play-page page-enter",
      "data-branch": deck.branch,
      "data-quiz-step": `${run.id}:${index}:${revealing ? "feedback" : "question"}`,
    },
    h(
      "div",
      { class: "play-topline" },
      soundButton(),
      button(
        "Save & leave",
        () => {
          modal("Take a little break?", [
            h(
              "p",
              { class: "muted" },
              run.completed
                ? "This round is complete. Choose See my discoveries to review your results."
                : "Checked answers are saved in this browser. Resume this round from My lab. Check your current answer first if you want it counted.",
            ),
            button(
              "Keep discovering",
              () => document.querySelector("dialog")?.close(),
              "button primary full",
            ),
            button(
              "Save & take a break",
              () => {
                document.querySelector("dialog")?.close();
                go(`/branch/${deck.branch}`);
              },
              "text-button full",
            ),
          ]);
        },
        "text-button",
      ),
    ),
    h(
      "div",
      { class: "play-context" },
      h("p", { class: "eyebrow" }, branchById(deck.branch)?.name),
      h(
        "span",
        { class: "pill" },
        run.mode === "review"
          ? "REVIEW BOX"
          : run.mode === "boss"
            ? "MISCONCEPTION BOSS"
            : run.mode === "daily"
              ? "DAILY CHALLENGE"
              : run.level.toUpperCase(),
      ),
    ),
    h(
      "div",
      { class: "play-header" },
      h("h1", null, deck.name),
      h(
        "span",
        { class: "play-counter" },
        "Question ",
        h("strong", null, index + 1),
        ` / ${run.ids.length}`,
      ),
    ),
    progress(
      ((index + (revealing ? 1 : 0)) / run.ids.length) * 100,
      "Deck progress",
    ),
    h(
      "div",
      { class: "play-columns" },
      h(
        "section",
        { class: "question-card paper", "aria-label": "Science question" },
        h(
          "div",
          { class: "question-type" },
          icon(q.type === "calc" ? "flask" : "sparkles", 16),
          (
            {
              order: "PUT IT IN ORDER",
              match: "MAKE THE CONNECTION",
              input: "A LITTLE RECALL",
              calc: "LET’S WORK IT OUT",
              data: "FOLLOW THE EVIDENCE",
              diagram: "LOOK A LITTLE CLOSER",
            } as Record<string, string>
          )[q.type] ?? "A MOMENT OF CURIOSITY",
          q.ph ? h("span", { class: "ph-tag" }, "IN OUR ISLANDS") : null,
        ),
        h("h2", { tabIndex: -1 }, q.prompt),
        q.diagram
          ? h(
              "div",
              { class: "question-diagram" },
              diagram(questionDiagram(q)!),
              h(
                "p",
                { class: "fine-print" },
                "A simplified model to explore; not drawn to scale.",
              ),
            )
          : null,
        q.data
          ? h(
              "div",
              { class: "table-wrap" },
              h(
                "table",
                null,
                h("caption", null, "Evidence for this question"),
                h(
                  "thead",
                  null,
                  h(
                    "tr",
                    null,
                    ...q.data.headers.map((v) => h("th", { scope: "col" }, v)),
                  ),
                ),
                h(
                  "tbody",
                  null,
                  ...q.data.rows.map((row) =>
                    h("tr", null, ...row.map((v) => h("td", null, v))),
                  ),
                ),
              ),
            )
          : null,
        form,
        revealing && result
          ? h(
              "div",
              {
                class: `answer-feedback ${result.correct ? "success" : "gentle"}`,
                role: "status",
                "aria-live": "polite",
              },
              h(
                "h3",
                { tabIndex: -1 },
                icon(result.correct ? "check" : "sprout", 21),
                result.correct ? "That’s right!" : "Answer: " + answerLabel(q),
              ),
              !result.correct && incorrectChoiceRationale(q, result.value)
                ? h(
                    "p",
                    { class: "choice-rationale" },
                    incorrectChoiceRationale(q, result.value)!,
                  )
                : null,
              h("p", null, q.explanation),
              sourceButton(q.deckId, q),
              button(
                "Suggest a card improvement",
                () =>
                  go(
                    `/suggestions?deck=${encodeURIComponent(q.deckId)}&question=${encodeURIComponent(q.id)}`,
                  ),
                "text-button",
              ),
              !result.correct
                ? h(
                    "small",
                    null,
                    icon("box", 14),
                    "In your Review Box for later practice.",
                  )
                : h(
                    "small",
                    null,
                    icon("coin", 15),
                    `+${result.merits} merits · +${result.xp} XP`,
                  ),
              growthCelebration(run.id, q.id),
              reasoningCheck(q),
            )
          : null,
        revealing
          ? h(
              "div",
              { class: "quiz-advance" },
              button(
                "Read feedback",
                () => {
                  const heading = document.querySelector<HTMLElement>(
                    ".answer-feedback > h3",
                  );
                  heading?.focus({ preventScroll: true });
                  heading?.scrollIntoView({
                    block: "start",
                    behavior: "instant",
                  });
                },
                "text-button feedback-jump",
                { hidden: true },
              ),
              button(
                h(
                  "span",
                  null,
                  run.completed ? "See my discoveries" : "Next question",
                  icon("arrow", 18),
                ),
                () => {
                  // The full achievement stays in the garden and notifications.
                  // Do not carry a badge popup over the next question or the result.
                  document
                    .querySelectorAll(
                      "#toasts .toast:has(.achievement-toast-copy)",
                    )
                    .forEach((node) => node.remove());
                  hints.delete(cardKey);
                  setFeedback(run.userId, runId, 0);
                  refresh();
                },
                "button primary",
              ),
            )
          : null,
      ),
      h(
        "aside",
        { class: "play-companion" },
        h(
          "div",
          {
            class: `companion-note ${revealing ? (result?.correct ? "mascot-cheer" : "mascot-think") : ""}`,
          },
          mascot(branchById(deck.branch)?.icon ?? "cat"),
          h(
            "p",
            null,
            revealing
              ? result?.correct
                ? "See? Your curiosity is paying off!"
                : "Even scientists change their minds. That’s how we grow."
              : "Take your time. Big ideas start with little questions.",
          ),
          h("small", null, `— ${branchById(deck.branch)?.mascot}`),
        ),
        h(
          "div",
          { class: "run-stats paper" },
          h(
            "span",
            null,
            icon("coin", 17),
            "Merits grown",
            h(
              "strong",
              null,
              run.answers.reduce((n, a) => n + a.merits, 0),
            ),
          ),
          h(
            "span",
            null,
            icon("star", 17),
            "XP collected",
            h(
              "strong",
              null,
              run.answers.reduce((n, a) => n + a.xp, 0),
            ),
          ),
          h(
            "small",
            { class: "muted" },
            "Steady effort beats grinding. Play merit rewards have a daily cap.",
          ),
        ),
      ),
    ),
  );
}
function resultPage(runId: string) {
  const s = getState(),
    run = s.runs.find((r) => r.id === runId)!,
    u = currentUser()!,
    d = deckById(run.deckId)!;
  const correct = run.answers.filter((a) => a.correct).length,
    merits = run.answers.reduce((n, a) => n + a.merits, 0),
    xp = run.answers.reduce((n, a) => n + a.xp, 0);
  const today = learningToday();
  const missed = run.answers.filter((answer) => !answer.correct);
  const due = missed
    .filter((answer) =>
      u.review.some(
        (card) =>
          card.questionId === answer.questionId &&
          card.due <= today &&
          card.lastReviewed !== today,
      ),
    )
    .map((answer) => answer.questionId);
  // Reuse the existing Review Box schedule, including its one-review-per-day limit.
  const retry = due.length
    ? button(
        due.length === missed.length
          ? "Retry missed questions"
          : `Review ${due.length} due now`,
        act(() => startDeck(d.id, "medium", "review", undefined, due)),
        "button primary",
      )
    : null;
  return h(
    "div",
    { class: "results-page page-enter", "data-quiz-step": run.id + ":results" },
    run.deckId === "life.cells" &&
      run.mode === "practice" &&
      u.id !== "guest" &&
      u.role === "student"
      ? h("div", { "data-discovery": run.id, role: "status" })
      : h(
          "div",
          { class: "result-stars" },
          "✧",
          mascot(correct >= 6 ? "sprout" : "cat"),
          "✧",
        ),
    h(
      "h1",
      { tabIndex: -1 },
      correct === run.ids.length
        ? "A perfect little discovery!"
        : "Look how much you’ve discovered.",
    ),
    h(
      "p",
      { class: "page-subtitle" },
      `${d.name} · ${run.mode === "review" ? "Review Box" : run.level} · ${correct} of ${run.ids.length} correct`,
    ),
    missed.length
      ? h(
          "p",
          { class: "result-note" },
          retry
            ? "Review the missed ideas without changing this score."
            : "Your missed questions will return when they’re due in Review Box.",
        )
      : null,
    h(
      "div",
      { class: "result-actions" },
      retry,
      button(
        "Another little discovery",
        act(() => startDeck(run.deckId, run.level)),
        retry ? "button outline" : "button primary",
      ),
      button("Visit my Review Box", () => go("/review"), "button outline"),
      button("Back to my lab", () => go("/"), "text-button"),
    ),
    h(
      "div",
      { class: "result-stats paper" },
      h(
        "div",
        null,
        icon("check", 25),
        h("strong", null, `${correct}/${run.ids.length}`),
        h("span", null, "Ideas that clicked"),
      ),
      h(
        "div",
        null,
        icon("coin", 25),
        h("strong", null, `+${merits}`),
        h("span", null, "Merits grown"),
      ),
      h(
        "div",
        null,
        icon("star", 25),
        h("strong", null, `+${xp}`),
        h("span", null, "XP collected"),
      ),
    ),
    h(
      "div",
      { class: "result-mastery paper" },
      h("span", null, `Your ${d.name.toLowerCase()} understanding`),
      h(
        "strong",
        null,
        `${Math.round((u.mastery[d.id].correct / u.mastery[d.id].attempts) * 100)}%`,
      ),
      progress(
        (u.mastery[d.id].correct / u.mastery[d.id].attempts) * 100,
        "Mastery",
      ),
      h(
        "small",
        { class: "muted" },
        `Level ${levelOf(u, s.rules)} · ${learningGrowth(u, s.rules).title.name} · Your understanding grows every time you try.`,
      ),
    ),
    growthCelebration(run.id),
    h(
      "p",
      { class: "fine-print" },
      `Play merits today are capped at ${s.rules.dailyCap}. Your learning can keep growing.`,
    ),
  );
}

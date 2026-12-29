import "../styles/island.css";
import { topicProgress } from "./topic-progress";
import { studyGuideModal } from "./study-library";
import { lessonIndex } from "../core/tutor";
import { studyTools, quickPreferences } from "./tools";
import { reducedMotion } from "../store/experience";
import { subjectArt } from "./subject-art";
import { diarySticker } from "./diary-art";
import { topicLabel } from "./topic-label";
import { branches, decks, deckById, branchById } from "../data/catalog";
import { currentUser, getState, dispatch, loadDeck, clock } from "../store";
import { dayKey } from "../core/time";
import { hashSeed, seededRng } from "../core/random";
import { levelOf, recommendDifficulty } from "../core/rules";
import type { Difficulty, Run } from "../core/types";
import { h, button, modal, toast, input, field } from "./dom";
import { icon, mascot, diagram } from "./svg";
import { act, go } from "./actions";
import { pageHeading } from "./shell";
import { sourceButton } from "./sources";
import { sessionQuestions } from "../core/learning-support";
const topicQueries = new Map<string, string>();

export function openTopicFinder() {
  if (document.querySelector(".topic-dialog[open]")) return;
  const picker = modal("Find a topic", [], true);
  const finder = topicFinder(picker.close);
  picker.dialog.classList.add("topic-dialog");
  picker.dialog.append(
    finder,
    h(
      "div",
      { class: "finder-tools" },
      studyTools(picker.close),
      quickPreferences(),
    ),
  );
  finder.querySelector("input")?.focus();
}

function topicFinder(beforeOpen?: () => void) {
  const user = currentUser()!,
    rules = getState().rules;
  const search = input(
    "topic-search",
    beforeOpen ? "Lessons and notes…" : "Try cells or atoms…",
    topicQueries.get(user.id) ?? "",
    "search",
  );
  search.required = false;
  const prefix = beforeOpen ? "picker-" : "topic-";
  search.id = prefix + "query";
  search.setAttribute("aria-controls", prefix + "results");
  search.setAttribute("aria-describedby", prefix + "status");
  const status = h("p", {
    id: prefix + "status",
    class: "topic-status",
    role: "status",
  });
  const results = h("div", { id: prefix + "results", class: "topic-results" });
  const suggestions = h(
    "div",
    { class: "topic-suggestions" },
    ...["Cells", "Atoms", "Forces", "Volcanoes"].map((topic) =>
      button(
        topic,
        () => {
          search.value = topic;
          render();
          search.focus();
        },
        "button outline",
      ),
    ),
  );
  const clearSearch = () => {
    const oldValue = search.value;
    search.parentElement?.querySelector(".query-ghost")?.remove();
    if (oldValue && !reducedMotion()) {
      // Keep focus and clear the real field immediately, even on rapid input.
      const copy = h(
        "span",
        { class: "query-ghost", "aria-hidden": true },
        oldValue,
      );
      search.after(copy);
      const fade = copy.animate(
        [{ opacity: 0.7 }, { opacity: 0, transform: "translateY(-4px)" }],
        { duration: 160 },
      );
      fade.onfinish = () => copy.remove();
    }
    search.value = "";
    render();
    search.focus();
  };
  const clear = button(
    "Clear search",
    clearSearch,
    "button outline topic-clear",
  );
  function render() {
    const query = search.value.trim().toLowerCase();
    topicQueries.set(user.id, search.value);
    clear.hidden = !search.value;
    suggestions.hidden = !!query;
    results.hidden = !query;
    if (!query) {
      results.replaceChildren();
      status.textContent = beforeOpen
        ? `${decks.length} science decks across five branches. Try a topic below.`
        : "";
      return;
    }
    const words = query.split(/\s+/);
    const matches = decks.filter((deck) => {
      const text =
        `${deck.name} ${deck.description} ${deck.sourceNote} ${branchById(deck.branch)?.name}`.toLowerCase();
      return words.every((word) => text.includes(word));
    });
    status.textContent = matches.length
      ? `${matches.length} ${matches.length === 1 ? "deck matches" : "decks match"} your search.`
      : "No matching decks yet. Try a shorter topic, or clear your search.";
    results.replaceChildren(
      ...matches.map((deck) => {
        const locked =
          deck.branch === "skills" && levelOf(user, rules) < rules.skillsLevel;
        const result = button(
          h(
            "span",
            { class: "topic-result-copy" },
            h("small", null, branchById(deck.branch)?.name),
            h("strong", null, deck.name),
            h(
              "span",
              null,
              locked
                ? `Opens at Level ${rules.skillsLevel}`
                : `Grades ${deck.grades.join(" & ")} · ${deck.description}`,
            ),
          ),
          () => {
            beforeOpen?.();
            openDeck(deck.id);
          },
          "topic-result",
          {
            disabled: locked,
            "aria-label": locked
              ? `${deck.name}, opens at Level ${rules.skillsLevel}`
              : `Open ${deck.name}`,
          },
        );
        if (!locked) result.append(icon("arrow", 20));
        return result;
      }),
    );
    if (beforeOpen) {
      const contains = (text: string) =>
        words.every((w) => text.toLowerCase().includes(w));
      const extra = (label: string, title: string, run: () => void) =>
        button(
          h(
            "span",
            { class: "topic-result-copy" },
            h("small", null, label),
            h("strong", null, title),
          ),
          run,
          "topic-result",
        );
      const notes = user.notes.filter((n) =>
        contains([n.title, n.text, topicLabel(n.topic)].join(" ")),
      );
      const guides = lessonIndex.filter((g) => contains(g.search));
      results.prepend(
        ...notes.map((note) =>
          extra("My notebook", note.title, async () => {
            const { openPage } = await import("./notebook");
            if (currentUser()?.id !== user.id) return;
            beforeOpen();
            await openPage(note);
          }),
        ),
      );
      results.append(
        ...guides.map((guide) =>
          extra("Study guide", guide.name, async () => {
            if (currentUser()?.id !== user.id) return;
            beforeOpen();
            studyGuideModal(guide.deckId);
          }),
        ),
      );
      status.textContent = results.childElementCount
        ? matches.length +
          " decks · " +
          guides.length +
          " guides · " +
          notes.length +
          " notes"
        : "No matches. Try another term.";
    }
    if (results.querySelector("button:enabled")) {
      status.append(
        h(
          "span",
          { class: "topic-keyboard-hint" },
          " Use the arrow keys to browse and Enter to open.",
        ),
      );
    }
  }
  search.addEventListener("input", () => {
    search.parentElement?.querySelector(".query-ghost")?.remove();
    render();
  });
  results.addEventListener("keydown", (event) => {
    const options = Array.from(
      results.querySelectorAll<HTMLButtonElement>("button:enabled"),
    );
    const current = options.indexOf(
      document.activeElement as HTMLButtonElement,
    );
    if (event.key === "Escape" || (event.key === "ArrowUp" && current === 0)) {
      event.preventDefault();
      search.focus();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      options[current + (event.key === "ArrowDown" ? 1 : -1)]?.focus();
    }
  });
  search.addEventListener("keydown", (event) => {
    if (event.isComposing) return;
    const first = results.querySelector<HTMLButtonElement>("button:enabled");
    if (first && (event.key === "ArrowDown" || event.key === "Enter")) {
      event.preventDefault();
      if (event.key === "Enter") first.click();
      else first.focus();
    }
    if (event.key === "Escape" && search.value) {
      event.preventDefault();
      clearSearch();
    }
  });
  render();
  return h(
    "section",
    beforeOpen
      ? { class: "topic-finder picker", "aria-label": "Topics" }
      : {
          class: "topic-finder",
          "aria-label": "Topics",
        },
    h(
      "label",
      { class: "topic-search-label", for: search.id },
      "Search all science decks",
    ),
    h(
      "div",
      { class: "topic-search-controls" },
      h(
        "div",
        { class: "search-field topic-search-field" },
        icon("search", 18),
        search,
      ),
      clear,
    ),
    status,
    suggestions,
    results,
  );
}
// One return target for the current tab. Never carry a stop across accounts.
let islandStop: { owner: string; branch: string; top: number } | undefined;

export function restoreIslandStop(page: HTMLElement) {
  const stop = islandStop;
  islandStop = undefined;
  if (!stop || stop.owner !== currentUser()?.id) return;
  const marker =
    stop.branch === "activities"
      ? page.querySelector<HTMLElement>(".island-activity-entry a")
      : page.querySelector<HTMLElement>(
          `.map-island[data-branch="${stop.branch}"]`,
        );
  if (!marker) return;
  window.scrollTo({ top: stop.top, behavior: "instant" });
  marker.focus({ preventScroll: true });
}

const landmarks = {
  life: "Greenhouse",
  chemistry: "Chemistry lab",
  physics: "Workshop",
  earth: "Observatory",
  skills: "Field station",
};

export function islandPage() {
  const u = currentUser()!,
    r = getState().rules;
  const island = h(
    "div",
    { class: "page-enter science-island" },
    h(
      "header",
      { class: "island-title" },
      h("h1", null, "Science Island"),
      h("p", null, "Choose a landmark or search for a topic."),
    ),
    topicFinder(),
    h(
      "section",
      { class: "island-map paper", "aria-label": "Science Island branch map" },
      h(
        "div",
        { class: "island-landscape" },
        h("img", {
          src: import.meta.env.BASE_URL + "illustrations/island-view.webp",
          width: 936,
          height: 624,
          decoding: "async",
          alt: "Illustrated island with a greenhouse, chemistry lab, waterwheel workshop, hilltop observatory and a central field station.",
        }),
      ),
      h(
        "div",
        { class: "landmark-index" },
        ...branches.map((b, i) => {
          const locked = b.id === "skills" && levelOf(u, r) < r.skillsLevel;
          const topics = decks.filter((d) => d.branch === b.id);
          const completed = topics.filter(
            (d) => u.mastery[d.id]?.completed,
          ).length;
          const underway = topics.some((d) => u.mastery[d.id]?.attempts);
          const state = locked
            ? `Opens at Level ${r.skillsLevel}`
            : completed === topics.length
              ? "All decks complete"
              : underway
                ? `In progress · ${completed} of ${topics.length} done`
                : `${topics.length} decks`;
          return button(
            h(
              "span",
              { class: "island-inner" },
              h("span", { class: "landmark-pin", "aria-hidden": true }, i + 1),
              subjectArt(b.id),
              h(
                "span",
                { class: "landmark-text" },
                h("strong", null, b.name),
                h("span", null, landmarks[b.id], " · ", state),
              ),
              icon(
                locked
                  ? "lock"
                  : completed === topics.length
                    ? "check"
                    : "arrow",
                20,
              ),
            ),
            () =>
              locked
                ? toast(
                    `The Science Skills Lab opens at Level ${r.skillsLevel}. You’re Level ${levelOf(u, r)}.`,
                  )
                : go(`/branch/${b.id}`),
            `map-island${locked ? " island-locked" : ""}`,
            { "data-branch": b.id },
          );
        }),
      ),
    ),
    h(
      "section",
      { class: "island-activity-entry", "aria-label": "Discovery Activities" },
      h(
        "div",
        { class: "activity-entry-mini-map", "aria-hidden": true },
        h("span", { class: "entry-islet entry-islet-match" }, diarySticker(6)),
        h("span", { class: "entry-islet entry-islet-words" }, diarySticker(7)),
        h("span", { class: "entry-islet entry-islet-cards" }, diarySticker(8)),
        h(
          "span",
          { class: "entry-islet entry-islet-planets" },
          diarySticker(4),
        ),
      ),
      h(
        "div",
        null,
        h("p", { class: "eyebrow" }, "LEARN THROUGH PLAY"),
        h("h2", null, "Discovery Activities"),
        h(
          "p",
          null,
          "Match ideas, find hidden words, test your memory or explore the planets.",
        ),
      ),
      h(
        "a",
        {
          href: "#/island/activities",
          class: "button primary",
          "aria-label": "Open Discovery Activities",
        },
        "Explore activities",
        icon("arrow", 17),
      ),
    ),
  );
  island.addEventListener(
    "click",
    (event) => {
      if (
        !(event.target instanceof Element) ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      )
        return;
      const marker = event.target.closest<HTMLElement>(
        ".map-island:not(.island-locked), .island-activity-entry a",
      );
      if (marker)
        islandStop = {
          owner: u.id,
          branch: marker.dataset.branch ?? "activities",
          top: window.scrollY,
        };
    },
    { capture: true },
  );
  return island;
}
export function branchPage(id: string, previous: HTMLElement | null) {
  const b = branchById(id);
  if (!b)
    return h(
      "div",
      null,
      "This branch hasn’t grown here.",
      button("Back to the island", () => go("/island")),
    );
  const u = currentUser()!,
    r = getState().rules;
  if (id === "skills" && levelOf(u, r) < r.skillsLevel)
    return h(
      "div",
      { class: "empty-state paper" },
      mascot("cat"),
      h("h1", null, "A little more growing to do"),
      h(
        "p",
        null,
        `The Science Skills Lab opens at Level ${r.skillsLevel}. You’re Level ${levelOf(u, r)}.`,
      ),
      button("Explore the island", () => go("/island"), "button primary"),
    );
  const search = input("search", "Find a little discovery…");
  search.required = false;
  search.id = "deck-search";
  search.setAttribute("aria-label", "Search decks");
  // Rebuild results from current progress, keeping only this view's controls.
  search.value =
    previous?.querySelector<HTMLInputElement>("#deck-search")?.value ?? "";
  const list = h("div", { class: "deck-grid" });
  const summary = h("span", { class: "deck-count", role: "status" });
  const topics = decks.filter((d) => d.branch === id);
  const filters = [
    { name: "All decks", accepts: () => true },
    {
      name: "My grade",
      accepts: (d: (typeof topics)[number]) => d.grades.includes(u.grade),
    },
    {
      name: "Unfinished",
      accepts: (d: (typeof topics)[number]) => !u.mastery[d.id]?.completed,
    },
  ];
  const prior = previous?.querySelector(
    '.deck-filters [aria-pressed="true"]',
  )?.textContent;
  let selected = filters.find((filter) => filter.name === prior) ?? filters[0];
  const choices = filters.map((filter) =>
    button(
      filter.name,
      () => {
        selected = filter;
        render();
      },
      "button outline",
    ),
  );
  const render = () => {
    choices.forEach((control, i) =>
      control.setAttribute("aria-pressed", String(filters[i] === selected)),
    );
    const query = search.value.trim().toLowerCase();
    const filtered = topics.filter(
      (d) =>
        selected.accepts(d) &&
        `${d.name} ${d.description}`.toLowerCase().includes(query),
    );
    summary.textContent = `${filtered.length} of ${topics.length} decks`;
    list.replaceChildren(
      ...filtered.map((d) => {
        const m = u.mastery[d.id];
        return h(
          "article",
          { class: "deck-card paper" },
          button(
            h(
              "span",
              { class: `deck-art ${b.color}` },
              diagram(d.diagram),
              d.grades.includes(u.grade)
                ? h(
                    "span",
                    { class: "recommended-tag" },
                    icon("sparkles", 12),
                    "For your grade",
                  )
                : null,
            ),
            () => openDeck(d.id),
            "deck-art-button",
            { "aria-label": `Open ${d.name}` },
          ),
          h(
            "div",
            { class: "deck-card-body" },
            h("h2", null, d.name),
            h("p", { class: "muted" }, d.description),
            h(
              "div",
              { class: "deck-meta" },
              h("span", null, icon("box", 14), "8 cards per round"),
              h("span", null, icon("clock", 14), "5 min / run"),
            ),
            topicProgress(u, d.id, getState().runs),
            button(
              h(
                "span",
                null,
                m?.completed ? "Discover a little more" : "Open this deck",
                icon("arrow", 16),
              ),
              () => openDeck(d.id),
              "button subtle full",
            ),
            sourceButton(d.id),
          ),
        );
      }),
    );
    if (!filtered.length)
      list.append(
        h(
          "div",
          { class: "deck-empty" },
          h(
            "p",
            null,
            query
              ? "No decks match this search."
              : selected === filters[2]
                ? "You’ve finished this branch. Pick a deck to review."
                : "There are no decks for your grade here.",
          ),
          button(
            "Show all decks",
            () => {
              search.value = "";
              selected = filters[0];
              render();
              search.focus();
            },
            "button outline",
          ),
        ),
      );
  };
  search.addEventListener("input", render);
  render();
  return h(
    "div",
    { class: "page-enter branch-page", "data-branch": b.id },
    pageHeading(landmarks[b.id], b.name, b.description, subjectArt(b.id)),
    h(
      "div",
      { class: "branch-toolbar" },
      h(
        "div",
        { class: "deck-filters", role: "group", "aria-label": "Filter decks" },
        ...choices,
      ),
      summary,
      h("div", { class: "search-field" }, icon("search", 18), search),
    ),
    list,
  );
}
export function openDeck(
  id: string,
  defaultLevel?: Difficulty,
  returnFocus?: HTMLElement,
) {
  const d = deckById(id);
  if (!d) return;
  const b = branchById(d.branch)!,
    m = currentUser()?.mastery[id];
  let level: Difficulty = defaultLevel ?? recommendDifficulty(m);
  const levels = h("div", { class: "difficulty-options" });
  const pending = getState().runs.find(
    (run) => run.userId === currentUser()?.id && !run.completed,
  );
  const { close } = modal(
    d.name,
    [
      pending && pending.answers.length
        ? h(
            "div",
            { class: "pending-round" },
            button(
              `Resume ${deckById(pending.deckId)?.name ?? "quiz"} · ${pending.answers.length} of ${pending.ids.length}`,
              () => {
                close();
                go("/play/" + pending.id);
              },
              "button primary full",
            ),
            h(
              "p",
              { class: "muted" },
              "Starting a new round replaces this unfinished round. Your earned points stay.",
            ),
          )
        : null,
      h(
        "div",
        { class: `deck-sheet-art ${b.color}`, "data-branch": b.id },
        diagram(d.diagram),
      ),
      h("p", { class: "muted" }, d.description),
      h("p", { class: "eyebrow" }, "Choose a difficulty"),
      levels,
      h(
        "div",
        { class: "deck-meta centered" },
        h("span", null, icon("box", 15), "8 cards"),
        h("span", null, icon("clock", 15), "About 5 minutes"),
        h("span", null, icon("coin", 15), "Merits + XP"),
      ),
      button(
        h("span", null, "Let’s make a discovery", icon("arrow", 17)),
        act(async () => {
          await startDeck(id, level);
          close();
        }),
        "button primary full",
      ),
      button(
        "Share a little challenge",
        () => {
          const seed = crypto.getRandomValues(new Uint32Array(1))[0],
            url = `${location.origin}${location.pathname}#/challenge/${id}?level=${level}&seed=${seed}`;
          const link = input("challenge", "", url);
          link.readOnly = true;
          link.addEventListener("focus", () => link.select());
          close();
          modal("A discovery is better shared.", [
            h(
              "p",
              { class: "muted" },
              `Your friend can play the same ${level} cards in the same order. Their progress and merit cap stay their own.`,
            ),
            field("Your seeded challenge link", link),
            button(
              "Copy my little challenge",
              act(async () => {
                if (navigator.clipboard) {
                  await navigator.clipboard.writeText(url);
                  toast("Challenge link copied.");
                } else {
                  link.select();
                  toast("Select and copy the challenge link above.");
                }
              }),
              "button primary full",
            ),
          ]);
        },
        "text-button full share-challenge",
      ),
      h("p", { class: "source-note" }, d.sourceNote),
      sourceButton(d.id),
      h(
        "p",
        { class: "fine-print" },
        "Hints are welcome. Mix-ups help you learn. Your daily play merits are capped so steady effort beats grinding.",
      ),
    ],
    false,
    returnFocus,
  );
  levels.append(
    ...(["easy", "medium", "hard"] as Difficulty[]).map((l, i) =>
      button(
        h(
          "span",
          null,
          h(
            "strong",
            null,
            ["Easy peasy", "A little stretch", "Big brain time"][i],
          ),
          h(
            "small",
            null,
            ["Recall & recognize", "Apply & explain", "Analyze & reason"][i],
          ),
        ),
        () => {
          level = l;
          for (const [index, choice] of Array.from(
            levels.querySelectorAll("button"),
          ).entries()) {
            choice.classList.toggle("selected", index === i);
            choice.setAttribute("aria-pressed", String(index === i));
          }
        },
        `difficulty-option ${level === l ? "selected" : ""}`,
        { "aria-pressed": level === l },
      ),
    ),
  );
}
export async function startDeck(
  id: string,
  level: Difficulty = "medium",
  mode: Run["mode"] = "practice",
  seed?: number,
  selectedIds?: string[],
) {
  const owner = currentUser()?.id;
  const bank = await loadDeck(id),
    u = currentUser();
  if (owner !== u?.id) return;
  if (!u) throw new Error("Please sign in or explore as a guest.");
  const rng = seededRng(seed ?? crypto.getRandomValues(new Uint32Array(1))[0]);
  const pool = selectedIds
    ? bank.filter((q) => selectedIds.includes(q.id))
    : bank.filter((q) => q.level === level);
  if (!pool.length)
    throw new Error("This deck has no available cards at that level.");
  const ids = sessionQuestions(pool, level, rng).map((q) => q.id),
    runId = crypto.randomUUID();
  await dispatch({
    type: "StartRun",
    run: { id: runId, deckId: id, level, ids, mode },
  });
  go(`/play/${runId}`);
}
export const dailyDeck = () => {
  const s = getState(),
    today = dayKey(clock, s.rules.timezone);
  return decks.filter((d) => d.branch !== "skills")[hashSeed(today) % 24];
};

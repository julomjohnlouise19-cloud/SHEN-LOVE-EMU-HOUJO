import { currentUser, dispatch, loadDeck } from "../store";
import { notebooks, type Notebook, type ScienceNote } from "../core/notebooks";
import { studyGuideModal } from "./study-library";
import { topicLabel } from "./topic-label";
import { deckById } from "../data/catalog";
import { h, button, modal, input, field, download, toast } from "./dom";
import { icon } from "./svg";
import { go } from "./actions";
import { pageHeading } from "./shell";
import { resumeKeptPages, unfinishedPages } from "../store/writing";
import "../styles/notebooks.css";

let pageRequest = 0;
export async function openPage(
  note?: ScienceNote,
  book?: string,
  recover?: string,
) {
  const owner = currentUser()?.id;
  const route = location.hash;
  const request = ++pageRequest;
  const writer = await import("./writer").catch(() => null);
  if (
    !owner ||
    currentUser()?.id !== owner ||
    location.hash !== route ||
    request !== pageRequest
  )
    return;
  if (!writer) {
    toast("The editor couldn’t load. Reconnect and reload your notebook.");
    return;
  }
  writer.writePage(note, book, recover);
}
function manageBook(book?: Notebook) {
  const name = input("name", "e.g. Earth science", book?.name);
  name.maxLength = 60;
  const error = h("p", { class: "form-error", role: "alert" });
  const { close } = modal(book ? "Rename notebook" : "New notebook", [
    h(
      "form",
      {
        onSubmit: async (e: SubmitEvent) => {
          e.preventDefault();
          try {
            const [result] = await dispatch({
              type: "SaveNotebook",
              id: book?.id,
              name: name.value,
            });
            close();
            go("/notebook?book=" + result.data!.id);
          } catch (e) {
            error.textContent =
              e instanceof Error ? e.message : "Please try again.";
          }
        },
      },
      field("Notebook name", name),
      error,
      button(
        book ? "Save name" : "Create notebook",
        () => {},
        "button primary full",
        { type: "submit" },
      ),
    ),
  ]);
  name.select();
}
function removePage(note: ScienceNote) {
  const { close } = modal("Remove this page?", [
    h(
      "p",
      null,
      "“" +
        note.title +
        "” and its pictures will be removed from your notebook.",
    ),
    button(
      "Remove page",
      async () => {
        await dispatch({ type: "DeleteNote", id: note.id });
        close();
      },
      "button primary full",
    ),
  ]);
}
export async function notebookPage(query = "") {
  const owner = currentUser()!.id;
  await resumeKeptPages(owner);
  const user = currentUser();
  if (!user || user.id !== owner) return h("div");
  const books = notebooks(user);
  const chosen = new URLSearchParams(location.hash.split("?")[1]).get("book");
  const book = books.find((b) => b.id === chosen);
  const pages = [...user.notes].reverse();
  const search = h("input", {
    type: "search",
    value: query,
    id: "notebook-search",
    placeholder: "Search your pages",
    "aria-label": "Search your pages",
    maxlength: 100,
  });
  const shelf = h("div", { class: "page-shelf" });
  const newPage = () => openPage(undefined, book?.id);
  const list = h("nav", { class: "book-tabs", "aria-label": "Your notebooks" });
  for (const item of [{ id: "", name: "All pages" }, ...books]) {
    const selected = (book?.id ?? "") === item.id;
    list.append(
      h(
        "a",
        {
          href: "#/notebook" + (item.id ? "?book=" + item.id : ""),
          "aria-current": selected ? "page" : undefined,
        },
        icon(item.id ? "notebook" : "library", 18),
        item.name,
        h(
          "span",
          null,
          item.id
            ? pages.filter((n) => (n.notebookId ?? "general") === item.id)
                .length
            : pages.length,
        ),
      ),
    );
  }
  function showPages() {
    const q = search.value.trim().toLowerCase();
    const visible = pages.filter(
      (n) =>
        (!book || book.id === (n.notebookId ?? "general")) &&
        [n.title, n.text, topicLabel(n.topic)].some((s) =>
          s.toLowerCase().includes(q),
        ),
    );
    shelf.replaceChildren(
      ...visible.map((n) => {
        const open = () => openPage(n);
        const date = new Date(n.created);
        const deck = deckById(n.topic);
        const label = topicLabel(n.topic);
        return h(
          "article",
          { class: "lab-note" },
          h(
            "div",
            { class: "book-row" },
            h(
              "small",
              null,
              icon("notebook", 16),
              books.find((b) => b.id === (n.notebookId ?? "general"))?.name,
            ),
            button(icon("trash", 18), () => removePage(n), "icon-button", {
              "aria-label": "Remove " + n.title,
            }),
          ),
          h("h2", null, button(n.title, open, "page-name")),
          deck
            ? button(
                h("span", null, icon("library", 17), label),
                () => studyGuideModal(deck.id),
                "note-topic",
                { title: "Open study notes" },
              )
            : label
              ? h("small", { class: "personal-topic" }, label)
              : null,
          h("p", null, n.text.slice(0, 200)),
          h(
            "div",
            { class: "book-row" },
            h(
              "time",
              { dateTime: date.toISOString() },
              date.toLocaleDateString("en-PH", {
                day: "numeric",
                month: "short",
                year: "numeric",
              }),
            ),
            button(
              h("span", null, "Edit", icon("edit", 16)),
              open,
              "text-button",
            ),
          ),
        );
      }),
    );
    if (!visible.length)
      shelf.append(
        h(
          "div",
          { class: "empty-pages" },
          icon(q ? "search" : "notebook", 36),
          h("h2", null, q ? "No matching pages" : "What did you notice today?"),
          h(
            "p",
            null,
            q
              ? "Try a shorter search."
              : "Try starting with an observation. “The leaves near the window face the light. I wonder why.”",
          ),
          q
            ? button(
                "Clear search",
                () => {
                  search.value = "";
                  showPages();
                  search.focus();
                },
                "button outline",
              )
            : null,
        ),
      );
  }
  search.oninput = showPages;
  showPages();
  let unavailable = false;
  const suggestions = (
    await Promise.all(
      [...new Set(user.review.map((c) => c.deckId))].slice(0, 4).map((id) =>
        loadDeck(id).catch(() => {
          unavailable = true;
          return [];
        }),
      ),
    )
  )
    .flat()
    .filter((q) => user.review.some((c) => c.questionId === q.id))
    .filter(
      (q) =>
        !pages.some(
          (n) =>
            n.topic === q.deckId &&
            n.text === q.explanation.trim() &&
            (n.notebookId ?? "general") === (book?.id ?? "general"),
        ),
    )
    .slice(0, 3);
  const drafts = unfinishedPages(user.id);
  return h(
    "div",
    { class: "book-home page-enter" },
    pageHeading(
      "MY NOTEBOOK",
      "My science notebooks",
      "Pages save automatically in this browser.",
      button(
        h("span", null, icon("edit", 18), "A fresh little page"),
        newPage,
        "button primary",
      ),
    ),
    ...drafts.map((draft) =>
      h(
        "div",
        { class: "book-row recovered-note" },
        h("strong", null, "Unfinished page · " + draft.title),
        button(
          "Recover changes",
          () =>
            openPage(
              pages.find((n) => n.id === draft.id),
              draft.notebookId,
              draft.slot,
            ),
          "button outline",
        ),
      ),
    ),
    h(
      "div",
      { class: "book-row book-actions" },
      list,
      button(
        h("span", null, icon("plus", 18), "New notebook"),
        () => manageBook(),
        "button outline",
      ),
    ),
    h(
      "div",
      { class: "book-row book-index" },
      h(
        "div",
        null,
        h("h2", null, book?.name ?? "All pages"),
        book
          ? button("Rename notebook", () => manageBook(book), "text-button")
          : null,
      ),
      h("div", { class: "search-field" }, icon("search", 18), search),
    ),
    unavailable
      ? h(
          "p",
          { role: "status" },
          "Some Review Box ideas couldn’t load. Your pages are still available. ",
          button("Try again", () => go(location.hash.slice(1)), "text-button"),
        )
      : null,
    suggestions.length
      ? h(
          "details",
          {
            class: "review-ideas",
            open: new URLSearchParams(location.hash.split("?")[1]).has(
              "review",
            ),
          },
          h("summary", null, "Save ideas from your Review Box"),
          ...suggestions.map((q) =>
            h(
              "div",
              null,
              h("strong", null, deckById(q.deckId)?.name),
              h("p", null, q.explanation),
              button(
                "Keep this thought",
                async () => {
                  await dispatch({
                    type: "SaveNote",
                    fromReview: true,
                    title: "A-ha: " + deckById(q.deckId)?.name,
                    text: q.explanation,
                    topic: q.deckId,
                    notebookId: book?.id,
                  });
                  toast("Saved to your notebook.");
                },
                "text-button",
              ),
            ),
          ),
        )
      : null,
    shelf,
    pages.length
      ? button(
          h("span", null, icon("download", 16), "Export my science notes"),
          () =>
            download(
              "my-science-notes.json",
              JSON.stringify({ notebooks: books, notes: user.notes }, null, 2),
            ),
          "text-button",
        )
      : null,
  );
}

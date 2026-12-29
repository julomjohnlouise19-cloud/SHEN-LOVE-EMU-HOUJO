import { button, h, modal } from "./dom";
import { icon } from "./svg";
import { currentUser } from "../store";
import "./journal.css";

// A full-window reader keeps the calling page (including its search, selected
// book and scroll offset) mounted. Only a location within public notes is kept.
const positions = new Map<string, number>();

export function openJournal(
  deckId: string,
  title: string,
  article: HTMLElement,
  term?: string,
) {
  const owner = currentUser()?.id;
  if (!owner) return;
  const key = owner + "|" + deckId;
  const outline = h("nav", {
    class: "study-section-links",
    "aria-label": "In this guide",
  });
  const select = h("select", { "aria-label": "Jump to section" });
  const counter = h("span", { class: "journal-counter" });
  const headings = [...article.querySelectorAll<HTMLElement>("h3")];
  const links = headings.map((heading, i) => {
    heading.tabIndex = -1;
    const name = heading.textContent!;
    select.append(h("option", { value: i }, name));
    const jump = button(name, () => visit(i), "journal-link");
    outline.append(jump);
    return jump;
  });
  select.onchange = () => visit(select.selectedIndex);
  const contents = h(
    "div",
    { class: "journal-contents" },
    h(
      "div",
      { class: "journal-position" },
      h("span", null, "Contents"),
      counter,
    ),
    select,
    outline,
  );
  const sheet = h(
    "div",
    {
      class: "journal-sheet",
      tabindex: 0,
      role: "region",
      "aria-label": title + " lesson",
    },
    article,
  );
  const { dialog, close } = modal(
    title + " · study notes",
    [h("div", { class: "journal-layout" }, contents, sheet)],
    true,
  );
  dialog.classList.add("study-guide-dialog");
  const back = dialog.querySelector<HTMLButtonElement>(".dialog-close")!;
  back.replaceChildren(icon("returnArrow", 20), h("span", null, "Back"));
  const heading = dialog.querySelector(".modal-heading")!;
  heading.prepend(back);
  const focus = article.querySelector(".study-focus-launch")!;
  heading.append(focus);
  const home = location.hash;
  const marker = crypto.randomUUID();
  const topLevel = document.querySelectorAll("dialog[open]").length === 1;
  if (topLevel) history.pushState({ ...history.state, journal: marker }, "");
  function leave() {
    if (!dialog.open) return;
    if (
      location.hash !== home ||
      (topLevel && history.state?.journal !== marker)
    ) {
      // Also dismiss any diagram opened over the reader.
      const layers = [
        ...document.querySelectorAll<HTMLDialogElement>("dialog[open]"),
      ];
      for (const layer of layers.slice(layers.indexOf(dialog) + 1).reverse())
        layer.close();
      close();
    }
  }
  window.addEventListener("popstate", leave);
  dialog.addEventListener(
    "close",
    () => {
      window.removeEventListener("popstate", leave);
      if (
        topLevel &&
        history.state?.journal === marker &&
        location.hash === home
      )
        history.back();
    },
    { once: true },
  );
  let selected = -1;
  function indicate() {
    if (!dialog.open) return;
    positions.set(key, sheet.scrollTop);
    const top = sheet.getBoundingClientRect().top;
    const last = sheet.scrollHeight - sheet.clientHeight - sheet.scrollTop < 2;
    let index = headings.length - 1;
    while (
      !last &&
      index > 0 &&
      headings[index].getBoundingClientRect().top > top + 48
    )
      index--;
    if (index === selected) return;
    links[selected]?.removeAttribute("aria-current");
    selected = index;
    links[index].setAttribute("aria-current", "location");
    counter.textContent = index + 1 + " / " + headings.length;
    select.selectedIndex = index;
    const link = links[index];
    if (
      link.offsetTop < outline.scrollTop ||
      link.offsetTop + link.offsetHeight >
        outline.scrollTop + outline.clientHeight
    )
      outline.scrollTop = link.offsetTop - outline.clientHeight / 2;
  }
  function visit(i: number) {
    const el = headings[i];
    sheet.scrollTop +=
      el.getBoundingClientRect().top - sheet.getBoundingClientRect().top - 24;
    el.focus({ preventScroll: true });
    indicate();
  }
  sheet.addEventListener("scroll", indicate, { passive: true });
  const word =
    term &&
    [...article.querySelectorAll("dt")].find((el) => el.textContent === term);
  if (word) {
    word.tabIndex = -1;
    word.parentElement!.classList.add("featured-word");
    word.scrollIntoView({ block: "center", behavior: "instant" });
    word.focus({ preventScroll: true });
  } else sheet.scrollTop = positions.get(key) ?? 0;
  indicate();
}

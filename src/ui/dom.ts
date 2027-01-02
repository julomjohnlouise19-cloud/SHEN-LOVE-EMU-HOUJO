import { icon } from "./svg";
import { APP_NAME, schoolLogo } from "./branding";
export type Child = Node | string | number | false | null | undefined;
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Record<string, unknown> | null = null,
  ...children: (Child | Child[])[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props ?? {})) {
    if (key.startsWith("on") && typeof value === "function")
      node.addEventListener(key.slice(2).toLowerCase(), value as EventListener);
    else if (key === "class") node.className = String(value);
    else if (key === "style" && value && typeof value === "object") {
      for (const [name, styleValue] of Object.entries(value)) {
        if (name.startsWith("--"))
          node.style.setProperty(name, String(styleValue));
        else Object.assign(node.style, { [name]: styleValue });
      }
    } else if (key === "checked" && node instanceof HTMLInputElement)
      node.checked = Boolean(value);
    else if (
      key === "value" &&
      (node instanceof HTMLInputElement ||
        node instanceof HTMLSelectElement ||
        node instanceof HTMLTextAreaElement)
    )
      node.value = String(value);
    else if (key === "disabled" && "disabled" in node)
      (node as HTMLButtonElement).disabled = Boolean(value);
    else if (key.startsWith("aria-") && value !== undefined && value !== null)
      node.setAttribute(key, String(value));
    else if (value !== false && value !== undefined && value !== null)
      node.setAttribute(key, value === true ? "" : String(value));
  }
  for (const child of children.flat(Infinity) as Child[])
    if (child !== false && child !== null && child !== undefined)
      node.append(
        child instanceof Node ? child : document.createTextNode(String(child)),
      );
  return node;
}
export const text = (value: string) => document.createTextNode(value);
export function download(
  name: string,
  content: string,
  type = "application/json",
) {
  const url = URL.createObjectURL(new Blob([content], { type })),
    link = h("a", { href: url, download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function button(
  label: Child,
  onClick: () => unknown | Promise<unknown>,
  className = "button",
  props: Record<string, unknown> = {},
) {
  const el = h("button", { type: "button", class: className, ...props }, label);
  let busy = false;
  el.addEventListener("click", () => {
    if (busy) return;
    try {
      const result = onClick();
      if (result instanceof Promise) {
        busy = true;
        const wasDisabled = el.disabled;
        el.disabled = true;
        el.setAttribute("aria-busy", "true");
        void result
          .catch((e) =>
            toast(e instanceof Error ? e.message : "Please try again."),
          )
          .finally(() => {
            busy = false;
            el.removeAttribute("aria-busy");
            if (el.isConnected)
              el.disabled =
                el.dataset.desiredDisabled === undefined
                  ? wasDisabled
                  : el.dataset.desiredDisabled === "true";
          });
      }
    } catch (e) {
      toast(e instanceof Error ? e.message : "Please try again.");
    }
  });
  return el;
}
export function setButtonDisabled(
  button: HTMLButtonElement,
  disabled: boolean,
) {
  button.dataset.desiredDisabled = String(disabled);
  button.disabled = disabled || button.hasAttribute("aria-busy");
}
let toastHost: HTMLElement | null = null;
function releaseToasts(dialog: HTMLDialogElement) {
  const host = toastHost ?? document.querySelector<HTMLElement>("#toasts");
  if (host && dialog.contains(host)) {
    document.body.append(host);
    host.classList.remove("inside-dialog");
  }
}
export function toast(
  message: Child,
  action?: { text: string; run: () => void },
) {
  const el = h(
    "div",
    { class: "toast" },
    h("span", null, message),
    action ? button(action.text, action.run, "text-button") : null,
    button(icon("close", 18), dismiss, "toast-dismiss", {
      "aria-label": "Dismiss notification",
    }),
  );
  toastHost ??= document.querySelector<HTMLElement>("#toasts");
  if (!toastHost) return;
  const activeDialog = [
    ...document.querySelectorAll<HTMLDialogElement>("dialog[open]"),
  ].at(-1);
  if (activeDialog) {
    activeDialog.append(toastHost);
    toastHost.classList.add("inside-dialog");
  } else {
    document.body.append(toastHost);
    toastHost.classList.remove("inside-dialog");
  }
  toastHost.append(el);
  if (activeDialog) el.scrollIntoView({ block: "nearest" });
  let timer: number;
  let previous: HTMLElement | undefined;
  function dismiss() {
    clearTimeout(timer);
    if (!el.isConnected || el.classList.contains("leaving")) return;
    if (el.contains(document.activeElement) && previous?.isConnected)
      previous.focus({ preventScroll: true });
    el.classList.add("leaving");
    el.addEventListener("animationend", (e) => {
      if (e.target === el) el.remove();
    });
    // Also remove when animations are disabled or the window is hidden.
    window.setTimeout(() => el.remove(), 180);
  }
  function scheduleDismiss() {
    clearTimeout(timer);
    if (!el.matches(":hover,:focus-within"))
      timer = window.setTimeout(dismiss, 7000);
  }
  el.addEventListener("pointerenter", () => clearTimeout(timer));
  el.addEventListener("focusin", (event) => {
    clearTimeout(timer);
    if (
      event.relatedTarget instanceof HTMLElement &&
      !el.contains(event.relatedTarget)
    )
      previous = event.relatedTarget;
  });
  el.addEventListener("pointerleave", scheduleDismiss);
  el.addEventListener("focusout", () => queueMicrotask(scheduleDismiss));
  scheduleDismiss();
}
// Let popstate dismiss a history-backed dialog. Waiting until the native close
// event to go back can cancel the user's next navigation or reload.
export function closeViaHistory(ownsEntry: () => boolean) {
  let returning = false;
  return async () => {
    if (!ownsEntry()) return true;
    if (!returning) {
      returning = true;
      history.back();
    }
    return false;
  };
}
export function modal(
  title: string,
  content: Child[],
  wide = false,
  returnFocus?: HTMLElement,
  beforeClose?: () => Promise<boolean>,
) {
  const previousFocus =
    returnFocus ?? (document.activeElement as HTMLElement | null);
  let restored = false;
  const dialog = h("dialog", {
    class: `modal ${wide ? "wide" : ""}`,
    "aria-label": title,
  });
  let closing = false;
  const close = () => {
    if (!beforeClose) {
      finish();
      return;
    }
    if (closing) return;
    closing = true;
    void beforeClose()
      .then((ok) => {
        if (ok) finish();
      })
      .catch(() => toast("Save your changes before closing."))
      .finally(() => {
        closing = false;
      });
  };
  function finish() {
    releaseToasts(dialog);
    dialog.close();
    dialog.remove();
    restorePage();
    window.dispatchEvent(new Event("csl:dialogs-changed"));
  }
  function restorePage() {
    if (restored) return;
    restored = true;
    const remainingDialog = [
      ...document.querySelectorAll<HTMLDialogElement>("dialog[open]"),
    ].at(-1);
    if (remainingDialog) {
      const target =
        previousFocus &&
        remainingDialog.contains(previousFocus) &&
        !previousFocus.matches(":disabled") &&
        previousFocus.getClientRects().length
          ? previousFocus
          : remainingDialog.querySelector<HTMLElement>("button:not(:disabled)");
      target?.focus({ preventScroll: true });
      return;
    }
    document.documentElement.classList.remove("modal-open");
    if (
      previousFocus?.isConnected &&
      !previousFocus.closest("[inert]") &&
      previousFocus.getClientRects().length
    )
      previousFocus.focus({ preventScroll: true });
    else
      [...document.querySelectorAll<HTMLElement>(".mobile-menu, #main")]
        .find(
          (node) => node.getClientRects().length && !node.closest("[inert]"),
        )
        ?.focus({ preventScroll: true });
  }
  dialog.append(
    h(
      "div",
      { class: "modal-chrome" },
      h(
        "div",
        { class: "modal-heading" },
        h(
          "div",
          { class: "modal-identity" },
          schoolLogo(),
          h(
            "div",
            null,
            h("p", { class: "modal-brand-name" }, APP_NAME),
            h("h2", null, title),
          ),
        ),
        button(icon("close", 20), close, "icon-button close dialog-close", {
          "aria-label": "Close and return to page",
          title: `Close ${title}`,
        }),
      ),
    ),
    ...content.filter(
      (c): c is Node | string => c instanceof Node || typeof c === "string",
    ),
  );
  dialog.addEventListener("click", (e) => {
    if (e.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (
      e.clientX < bounds.left ||
      e.clientX > bounds.right ||
      e.clientY < bounds.top ||
      e.clientY > bounds.bottom
    )
      close();
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });
  dialog.addEventListener("close", () => {
    releaseToasts(dialog);
    dialog.remove();
    restorePage();
    window.dispatchEvent(new Event("csl:dialogs-changed"));
  });
  document.body.append(dialog);
  dialog.showModal();
  document.documentElement.classList.add("modal-open");
  window.dispatchEvent(new Event("csl:dialogs-changed"));
  return { dialog, close };
}
// Explicit roles retain table navigation when phone layouts present each row as a card.
export function responsiveTable(wrapper: HTMLDivElement) {
  const table = wrapper.querySelector("table");
  if (!table) return wrapper;
  wrapper.classList.add("mobile-records");
  table.setAttribute("role", "table");
  const headings = [...(table.tHead?.rows[0]?.cells ?? [])].map((cell) => {
    cell.setAttribute("role", "columnheader");
    cell.setAttribute("scope", "col");
    const selection = cell.querySelector("input");
    if (selection)
      cell.append(
        h(
          "span",
          { class: "mobile-cell-label", "aria-hidden": true },
          selection.getAttribute("aria-label") ?? "Select all",
        ),
      );
    return selection ? "Selection" : (cell.textContent?.trim() ?? "Details");
  });
  for (const group of [table.tHead, ...table.tBodies]) {
    if (!group) continue;
    group.setAttribute("role", "rowgroup");
    for (const row of group.rows) {
      row.setAttribute("role", "row");
      if (group === table.tHead) continue;
      [...row.cells].forEach((cell, i) => {
        cell.setAttribute("role", "cell");
        const value = h(
          "div",
          { class: "record-cell-value" },
          ...cell.childNodes,
        );
        cell.replaceChildren(
          h(
            "span",
            { class: "mobile-cell-label", "aria-hidden": true },
            headings[i] ?? "Details",
          ),
          value,
        );
      });
    }
  }
  for (const checkbox of table.querySelectorAll<HTMLInputElement>(
    'input[type="checkbox"]',
  )) {
    if (checkbox.closest("label")) continue;
    const label = h("label", { class: "record-checkbox-hit" });
    checkbox.before(label);
    label.append(checkbox);
  }
  return wrapper;
}
export const field = (label: string, input: HTMLElement, help?: string) => {
  if (
    input.matches("input,select,textarea") &&
    !input.hasAttribute("aria-label")
  )
    input.setAttribute("aria-label", label);
  return h(
    "label",
    { class: "field" },
    h("span", null, label),
    input,
    help ? h("small", null, help) : null,
  );
};
export const input = (
  name: string,
  placeholder = "",
  value = "",
  type = "text",
) =>
  h("input", {
    name,
    type,
    placeholder,
    value,
    required: true,
    autocomplete: type === "password" ? "current-password" : "off",
    inputmode: type === "number" ? "decimal" : undefined,
  });
export function progress(value: number, label: string, className = "") {
  return h(
    "div",
    {
      class: `progress ${className}`,
      role: "progressbar",
      "aria-label": label,
      "aria-valuenow": Math.min(100, Math.round(value)),
      "aria-valuemin": 0,
      "aria-valuemax": 100,
    },
    h("span", { style: { width: `${Math.min(100, Math.max(0, value))}%` } }),
  );
}

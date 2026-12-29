import { topicLabel } from "./topic-label";
import Quill, { Delta, type Parchment } from "quill";
import "quill/dist/quill.core.css";
import {
  notebooks,
  sizes,
  ink,
  highlights,
  type PageOp,
  type ScienceNote,
} from "../core/notebooks";
import { currentUser, dispatch } from "../store";
import { saveDraft, readDraft, type Draft } from "../store/writing";
import { imageInputAccept, prepareImage } from "../store/image-file";
import { button, h, modal, download } from "./dom";
import { icon, jerry } from "./svg";
import { activitySound } from "./activity-audio";
import { go } from "./actions";

const size = Quill.import(
  "attributors/style/size",
) as Parchment.StyleAttributor;
size.whitelist = sizes;
Quill.register(size, true);
const fonts = Quill.import("formats/font") as Parchment.ClassAttributor;
fonts.whitelist = ["serif", "monospace", "fredoka"];
Quill.register(fonts, true);

export function writePage(note?: ScienceNote, book?: string, recover?: string) {
  const user = currentUser()!,
    owner = user.id;
  const slot = recover ?? crypto.randomUUID();
  const original = recover !== undefined ? readDraft(owner, slot) : undefined;
  if (recover !== undefined && !original)
    throw new Error(
      "This recovery copy is no longer available. Reopen your notebook.",
    );
  const data = original ?? note;
  let createId = original?.createId ?? "note-" + crypto.randomUUID();
  let keeping = false;
  let id = data?.id,
    revision = original?.expectedRevision ?? note?.revision ?? 0;
  const title = h("input", {
    "aria-label": "Give your thought a title",
    value: data?.title ?? "",
    placeholder: "Untitled page",
    maxlength: 100,
    class: "writer-title",
  });
  const originalTopic = data?.topic ?? "";
  const topic = h("input", {
    "aria-label": "Topic (optional)",
    value: topicLabel(originalTopic),
    placeholder: "Topic (optional)",
    maxlength: 100,
  });
  const category = h(
    "select",
    { "aria-label": "Notebook" },
    ...notebooks(user).map((b) => h("option", { value: b.id }, b.name)),
  );
  category.value = data?.notebookId ?? book ?? "general";
  if (!category.value) category.value = "general";
  const status = h(
    "span",
    { role: "status" },
    note ? "Saved in this browser" : "Autosave on",
  );
  const savedCheck = h(
    "span",
    { class: "saved-check", hidden: !note || !!original, "aria-hidden": true },
    icon("check", 16),
  );
  const error = h("p", { role: "alert", class: "writer-error" });
  const area = h("div", { class: "writing-area" }),
    bar = h("div", {
      class: "write-tools",
      role: "group",
      "aria-label": "Text formatting",
    });
  const paper = h("div", { class: "writing-paper" }, title, area);
  let timer = 0,
    dirty = !!original,
    saving: Promise<boolean> | undefined,
    uploading = false;
  const backup = button(
    "Download draft",
    () => download("science-page.json", JSON.stringify(snapshot())),
    "text-button",
  );
  const copy = button(
    "Save a copy",
    () => {
      id = undefined;
      createId = "note-" + crypto.randomUUID();
      revision = 0;
      dirty = true;
      return flush().then(() => {});
    },
    "text-button",
  );
  const discard = button(
    "Discard unsaved edits",
    () => {
      dirty = false;
      clearTimeout(timer);
      saveDraft(owner, slot);
      close();
    },
    "text-button",
  );
  const rescue = h(
    "div",
    { class: "write-rescue", hidden: true },
    button(
      "Retry save",
      async () => {
        await flush();
      },
      "button outline",
    ),
    backup,
    copy,
    discard,
  );
  const done = button(
    "Keep this thought",
    () => {
      keeping = true;
      close();
    },
    "button primary",
  );
  const toggle = button(
    icon("resize", 18),
    () => {
      const small = dialog.classList.toggle("compact-writer");
      toggle.setAttribute(
        "aria-label",
        small ? "Full screen" : "Exit full screen",
      );
      toggle.title = toggle.getAttribute("aria-label")!;
    },
    "icon-button",
    { "aria-label": "Exit full screen", title: "Exit full screen" },
  );
  const { dialog, close } = modal(
    "My notebook",
    [
      h("div", { class: "writer-header" }, category, topic, toggle, done),
      bar,
      error,
      rescue,
      h("div", { class: "paper-scroll" }, paper),
      h(
        "div",
        { class: "writer-status" },
        button(
          h("span", null, jerry(), "Ask JERRY"),
          async () => {
            const { assistant } = await import("./assistant");
            if (dialog.open && currentUser()?.id === owner) assistant();
          },
          "writing-assistant",
          { "aria-haspopup": "dialog" },
        ),
        savedCheck,
        status,
      ),
    ],
    false,
    undefined,
    async () => {
      if (uploading) {
        keeping = false;
        error.textContent = "Wait for your picture to finish.";
        return false;
      }
      const saved = await flush();
      keeping = false;
      if (!saved) return false;
      if (
        id &&
        location.hash.startsWith("#/notebook?book=") &&
        category.value !== book
      )
        go("/notebook?book=" + category.value);
      return true;
    },
  );
  dialog.classList.add("writer");
  const editor = new Quill(area, {
    placeholder: "Write an observation, question or idea…",
    formats: [
      "bold",
      "italic",
      "underline",
      "size",
      "font",
      "align",
      "color",
      "background",
      "list",
      "image",
    ],
    modules: { toolbar: false, history: { userOnly: true } },
  });
  const root = editor.root;
  root.setAttribute("aria-label", "Your science note");
  root.setAttribute("role", "textbox");
  root.setAttribute("aria-multiline", "true");
  if (data?.content) editor.setContents(new Delta(data.content), "silent");
  else if (note) editor.setText(note.text, "silent");
  editor.history.clear();
  function snapshot(): Draft {
    return {
      id,
      createId: id ? undefined : createId,
      title: title.value.trim() || "Untitled page",
      topic:
        topic.value === topicLabel(originalTopic) ? originalTopic : topic.value,
      notebookId: category.value,
      content: editor.getContents().ops as PageOp[],
      expectedRevision: revision,
    };
  }
  function changed() {
    dirty = true;
    savedCheck.hidden = true;
    status.textContent = "Saving…";
    clearTimeout(timer);
    timer = window.setTimeout(() => void flush(), 550);
  }
  async function persist() {
    while (dirty) {
      if (currentUser()?.id !== owner) return false;
      const draft = snapshot();
      dirty = false;
      if (
        !id &&
        !title.value.trim() &&
        !topic.value.trim() &&
        editor.getLength() === 1
      ) {
        savedCheck.hidden = true;
        error.textContent = "";
        rescue.hidden = true;
        status.textContent = "Autosave on";
        saveDraft(owner, slot);
        return true;
      }
      try {
        const events = await dispatch({ type: "SaveNote", ...draft, text: "" });
        const saved = events.find((e) => e.type === "NoteSaved")!.data!;
        id = String(saved.id);
        revision = Number(saved.revision);
        if (!dirty) {
          savedCheck.hidden = false;
          status.textContent = "Saved in this browser";
          saveDraft(owner, slot);
          error.textContent = "";
          rescue.hidden = true;
        }
      } catch (e) {
        dirty = true;
        saveDraft(owner, slot, snapshot());
        savedCheck.hidden = true;
        status.textContent = "Changes not saved";
        error.textContent =
          e instanceof Error
            ? e.name === "QuotaExceededError"
              ? "Storage is full. Download this draft before freeing space, then retry."
              : e.message
            : "Could not save. Download a copy before closing.";
        rescue.hidden = false;
        copy.hidden =
          !id && !currentUser()?.notes.some((n) => n.id === createId);
        return false;
      }
    }
    return true;
  }
  function flush(): Promise<boolean> {
    clearTimeout(timer);
    return (saving ??= persist().finally(() => {
      saving = undefined;
    }));
  }
  const preserve = () => {
    if (dirty || saving)
      saveDraft(owner, slot, { ...snapshot(), pendingKeep: keeping });
  };
  const hidden = () => {
    if (document.hidden) {
      preserve();
      void flush();
    }
  };
  window.addEventListener("pagehide", preserve);
  document.addEventListener("visibilitychange", hidden);
  window.addEventListener("hashchange", close);
  dialog.addEventListener("close", () => {
    clearTimeout(timer);
    window.removeEventListener("pagehide", preserve);
    document.removeEventListener("visibilitychange", hidden);
    window.removeEventListener("hashchange", close);
    if (currentUser()?.id !== owner) return;
    if (dirty) preserve();
  });
  for (const el of [title, topic, category])
    el.addEventListener("input", changed);
  editor.on("text-change", changed);
  let range = { index: 0, length: 0 };
  const tools: Array<() => void> = [];
  const sync = () => {
    for (const update of tools) update();
  };
  editor.on("selection-change", (value) => {
    if (value) {
      range = value;
      sync();
    }
  });
  function selectRange() {
    if (!editor.hasFocus())
      editor.setSelection(range.index, range.length, "silent");
  }
  function format(key: string, value: string | boolean) {
    selectRange();
    editor.format(key, value, "user");
    sync();
  }
  function action(label: string, graphic: Node, run: () => void) {
    const b = button(graphic, run, "write-tool", {
      "aria-label": label,
      title: label,
    });
    b.onmousedown = (e) => e.preventDefault();
    return b;
  }
  function flag(
    label: string,
    key: string,
    value: string | boolean,
    graphic: Node,
  ) {
    const checked = () => editor.getFormat()[key] === value;
    const b = action(label, graphic, () => {
      selectRange();
      format(key, checked() ? false : value);
    });
    tools.push(() => b.setAttribute("aria-pressed", String(checked())));
    return b;
  }
  function choose(label: string, key: string, options: Record<string, string>) {
    const select = h(
      "select",
      { "aria-label": label, title: label },
      ...Object.entries(options).map(([name, value]) =>
        h("option", { value }, name),
      ),
    );
    select.onchange = () => format(key, select.value || false);
    tools.push(() => {
      const active = editor.getFormat()[key];
      select.value = typeof active === "string" ? active : "";
    });
    return select;
  }
  const picture = h("input", {
    type: "file",
    accept: imageInputAccept,
    hidden: true,
    "aria-label": "Upload notebook image",
  });
  async function insert(file: File) {
    if (uploading) return;
    uploading = true;
    error.textContent = "";
    savedCheck.hidden = true;
    status.textContent = "Preparing picture…";
    try {
      if (root.querySelectorAll("img").length >= 6)
        throw new Error("Use up to six pictures per page.");
      const { preview } = await prepareImage(file, "note");
      if (!dialog.open || currentUser()?.id !== owner) return;
      const position = Math.min(range.index, editor.getLength() - 1);
      editor.updateContents(
        new Delta()
          .retain(position)
          .insert({ image: preview }, { alt: "Science notebook illustration" }),
        "user",
      );
      editor.setSelection(position + 1, 0);
      void activitySound("flip");
    } catch (e) {
      error.textContent =
        e instanceof Error ? e.message : "Choose another picture.";
      status.textContent = "Picture was not added";
    } finally {
      uploading = false;
      picture.value = "";
    }
  }
  picture.onchange = () => {
    if (picture.files?.[0]) void insert(picture.files[0]);
  };
  // Only local image files and plain text may cross the clipboard boundary.
  paper.addEventListener(
    "paste",
    (e) => {
      if (!root.contains(e.target as Node)) return;
      e.preventDefault();
      e.stopPropagation();
      const file = e.clipboardData?.files[0];
      if (file) {
        void insert(file);
        return;
      }
      const text = e.clipboardData?.getData("text/plain");
      if (!text) return;
      editor.updateContents(
        new Delta().retain(range.index).delete(range.length).insert(text),
        "user",
      );
      editor.setSelection(range.index + text.length, 0);
    },
    true,
  );
  paper.addEventListener("dragover", (e) => e.preventDefault());
  paper.addEventListener(
    "drop",
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      const file = e.dataTransfer?.files[0];
      if (file) void insert(file);
    },
    true,
  );
  const group = (...els: HTMLElement[]) =>
    h("div", { class: "write-group" }, ...els);
  bar.append(
    group(
      choose("Font", "font", {
        "DM Sans": "",
        Fredoka: "fredoka",
        Serif: "serif",
        Mono: "monospace",
      }),
      choose(
        "Text size",
        "size",
        Object.fromEntries(
          sizes.map((s) => [s.slice(0, -2), s === "18px" ? "" : s]),
        ),
      ),
    ),
    group(
      flag("Bold", "bold", true, h("b", null, "B")),
      flag("Italic", "italic", true, h("i", null, "I")),
      flag("Underline", "underline", true, h("u", null, "U")),
    ),
    group(
      choose("Text color", "color", { Ink: "", ...ink }),
      choose("Highlight", "background", { Highlight: "", ...highlights }),
    ),
    group(
      choose("Text alignment", "align", {
        Left: "",
        Center: "center",
        Right: "right",
        Justify: "justify",
      }),
      flag("Bulleted list", "list", "bullet", icon("bullets")),
      flag("Numbered list", "list", "ordered", icon("numbered")),
    ),
    group(
      action("Insert image", icon("picture"), () => picture.click()),
      picture,
      action("Undo", icon("undo"), () => editor.history.undo()),
      action("Redo", icon("redo"), () => editor.history.redo()),
    ),
  );
  sync();
  if (dirty) changed();
  dialog.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      void flush();
    }
  });
  if (!note) title.focus();
  else editor.focus({ preventScroll: true });
}

import "../styles/messages.css";
import { h, button, modal } from "./dom";
import { icon } from "./svg";
import { openCellsPostcard } from "./quick-practice";
import { currentUser } from "../store";
import { client } from "../store/cloud-client";
import { classroomMessagesReady } from "../store/cloud";
import { friendsList } from "../store/community";

const cloudInbox = import.meta.env.VITE_BACKEND_MODE === "supabase";
const classroomInbox = import.meta.env.VITE_CLASSROOM_INBOX === "classroom";
const reportReceipt = classroomInbox
  ? "Report recorded. If you need help now, speak to a trusted adult."
  : cloudInbox
    ? "Report saved in the test database. No one was notified."
    : "Report stored locally for testing. No one was notified.";
type Action =
  "inbox" | "history" | "since" | "send" | "mute" | "seen" | "report" | "block";
class DeliveryIssue extends Error {
  constructor(
    message: string,
    readonly edit = false,
  ) {
    super(message);
  }
}

type Letter = {
  id: number;
  sender: string;
  request: string;
  text: string | null;
  sent: number;
};
type Friend = {
  key: string;
  name: string;
  avatar: number;
  unread: number;
  muted: boolean;
  last?: Pick<Letter, "id" | "sent" | "text"> | null;
};
type Inbox = {
  retainedSince?: number;
  actor: string;
  name?: string;
  friends: Friend[];
};
type Draft = Pick<Letter, "text" | "request"> & {
  sending: boolean;
  revise?: boolean;
};
type HistoryPage = { rows: Letter[]; more: boolean };
const clock = (ts: number) =>
  new Date(ts).toLocaleTimeString("en-PH", {
    hour: "numeric",
    minute: "2-digit",
  });
const portrait = (f: Friend) =>
  h("span", {
    class: "pen-pal",
    "aria-hidden": true,
    style: {
      "--x": [0.7, 33.7, 66.25, 99][f.avatar % 4] + "%",
      "--y": f.avatar < 4 ? "65.9%" : "94.4%",
    },
  });
const tool = (label: string, shape: string, fn: () => unknown) =>
  button(icon(shape, 21), fn, "letter-tool", {
    "aria-label": label,
    title: label,
  });

export function messagesPage() {
  const owner = currentUser()!.id;
  const pendingSetup = classroomInbox && !classroomMessagesReady();
  const privacy =
    "Only accepted Science friends can chat. Messages stay in the conversation for 30 days. If you report a message, the project owner can review it for up to 90 days from when it was sent and may contact school staff.";
  function privacyNotice() {
    const { dialog, close } = modal("Message privacy", [
      h("p", null, privacy),
      h(
        "p",
        null,
        "Use Conversation settings to mute, block or report. If you need help now, talk to a trusted adult.",
      ),
      button("Got it", () => close(), "button primary"),
    ]);
    dialog.classList.add("letter-dialog");
  }
  const selectedPeer = () =>
    history.state?.owner === owner ? history.state.peer : undefined;
  const root = h("section", {
    class: "message-desk",
    "aria-label": "Together · Messages",
  });
  const info = classroomInbox
    ? button("Privacy", privacyNotice, "letter-tool")
    : h(
        "small",
        { class: "qa-label" },
        cloudInbox ? "Test accounts only" : "Fictional preview",
      );
  const banner = h("p", {
    role: "status",
    class: "letter-status",
    hidden: true,
  });
  const search = h("input", {
    type: "search",
    placeholder: "Search friends by name",
    "aria-label": "Search friends by name",
  });
  const searchBar = h(
    "label",
    { class: "letter-search" },
    icon("search"),
    search,
  );
  const list = h("div", { class: "letter-list" });
  const newMessage = button(
    h("span", null, icon("pencil", 17), "New message"),
    compose,
    "letter-main",
    { disabled: true },
  );
  const inbox = h(
    "section",
    { class: "letter-inbox", "aria-label": "Inbox" },
    h(
      "div",
      { class: "letter-top" },
      h("a", { href: "#/" }, icon("returnArrow"), "My lab"),
      info,
    ),
    h(
      "div",
      { class: "letter-top" },
      h("h1", { tabIndex: -1 }, "Messages"),
      newMessage,
    ),
    searchBar,
    list,
    h(
      "small",
      { class: "letter-privacy" },
      icon("lock", 16),
      classroomInbox
        ? "Friends only · 30 days of messages"
        : "Only accepted friends can message you.",
    ),
  );
  const thread = h("section", {
    class: "thread",
    "aria-label": "Conversation",
  });
  root.append(banner, inbox, thread);
  let actor = "",
    peer = "",
    lastInbox = "",
    inboxY = 0,
    chooser = false,
    loading = false,
    dead = false;
  let friends: Friend[] = [];
  let read = 0,
    more = false,
    activity: HTMLDialogElement | undefined;
  let rows: Letter[] = [];
  // The sync cursor advances only through complete server pages. A send receipt
  // may have a higher id than incoming letters we have not fetched yet.
  let synced: number | undefined;
  let opening = false;
  let turn = 0,
    inboxRevision = 0;
  const drafts = new Map<string, string>(),
    attempts = new Map<string, Draft>();
  const life = new AbortController();
  const options = { signal: life.signal };
  let timer = 0;
  const valid = () => !dead && root.isConnected && currentUser()?.id === owner;
  const active = (id: string) => valid() && peer === id;
  function notify(text = "") {
    banner.textContent = text;
    banner.hidden = !text;
  }
  function dispose() {
    dead = true;
    window.clearInterval(timer);
    life.abort();
    observer.disconnect();
    activity?.close();
    document
      .querySelectorAll<HTMLDialogElement>("dialog.letter-dialog[open]")
      .forEach((dialog) => dialog.close());
    drafts.clear();
    attempts.clear();
    rows = [];
    friends = [];
  }
  const observer = new MutationObserver(() => {
    if (!valid()) dispose();
  });
  function denied(reason: "account" | "missing" | "session" = "account") {
    if (!valid()) return;
    dispose();
    const title = h(
      "h2",
      { id: "message-access-title", tabIndex: -1 },
      cloudInbox ? "Messages unavailable" : "This preview is private",
    );
    const detail = {
      missing: classroomInbox
        ? "Messaging is unavailable at your school. You can still open Science friends."
        : "This project can’t find Messages. Check the test project URL and run the Messages setup in Supabase.",
      session: "Your session has expired. Return to My lab and sign in again.",
      account: classroomInbox
        ? "This account doesn’t have access to private messages. You can check your sharing settings in Science friends."
        : "Use an enrolled test account with classroom sharing on. Check your sharing settings in Science friends.",
    };
    root.replaceChildren(
      h(
        "section",
        {
          class: "letter-empty letter-access",
          "aria-labelledby": "message-access-title",
        },
        icon("lock", 32),
        title,
        h(
          "p",
          null,
          cloudInbox
            ? detail[reason]
            : "Open a fictional profile link from the preview launcher.",
        ),
        cloudInbox && reason === "account"
          ? h(
              "a",
              { href: "#/friends", class: "letter-main" },
              "Open Science friends",
            )
          : null,
        cloudInbox && reason === "missing"
          ? button("Check again", () => location.reload(), "letter-main")
          : null,
        h("a", { href: "#/" }, icon("returnArrow", 18), "Back to My lab"),
      ),
    );
    title.focus();
  }
  async function api<T>(
    action: Action,
    id = "",
    data: Record<string, unknown> = {},
  ): Promise<T> {
    if (!valid() || !navigator.onLine) throw Error("Offline");
    const signal = AbortSignal.any([life.signal, AbortSignal.timeout(8000)]);
    if (pendingSetup) throw Error("Delivery is not connected.");
    if (cloudInbox) {
      // Never fall back to the local simulator or trust an actor from a URL.
      const response = await client!
        .rpc(classroomInbox ? "csl_classroom_messages" : "csl_messages", {
          p_owner: owner,
          p_action: action,
          p_peer: id || null,
          p_data: data,
        })
        .abortSignal(signal);
      if (!valid()) throw Error("Account changed");
      const result = response.data;
      if (
        result?.denied ||
        response.status === 401 ||
        response.status === 403 ||
        response.error?.code === "PGRST202"
      ) {
        if (result?.denied && !result.account && id) revoke(id);
        else
          denied(
            response.error?.code === "PGRST202"
              ? "missing"
              : response.status === 401
                ? "session"
                : "account",
          );
        throw Error("Access denied");
      }
      if (response.error || !result) throw Error("Unavailable");
      if (result.revise)
        throw new DeliveryIssue(
          "Use respectful language. Edit your message to try again.",
          true,
        );
      if (result.invalid)
        throw new DeliveryIssue("Check your message and try again.", true);
      if (result.limited)
        throw new DeliveryIssue(
          "Sending too quickly. Wait a minute and retry.",
        );
      return result as T;
    }
    const res = await fetch(import.meta.env.BASE_URL + "letters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, actor, peer: id, ...data }),
      cache: "no-store",
      signal,
    });
    if (!valid()) throw Error("Account changed");
    if (res.status === 403) {
      if (!id) denied();
      else revoke(id);
    }
    if (!res.ok) throw Error("Unavailable");
    return res.json();
  }
  function revoke(id: string) {
    inboxRevision++;
    lastInbox = "";
    drafts.delete(id);
    attempts.delete(id);
    friends = friends.filter((f) => f.key !== id);
    if (peer === id) {
      history.replaceState(null, "");
      activity?.close();
      document
        .querySelectorAll<HTMLDialogElement>(".letter-dialog")
        .forEach((d) => d.close());
      back();
      drafts.delete(id);
      notify("This conversation is no longer available.");
    }
    renderList();
  }
  function compose() {
    chooser = true;
    search.value = "";
    renderList();
    search.focus();
  }
  function renderList() {
    newMessage.disabled = pendingSetup || !friends.length;
    search.disabled = !friends.length;
    const noFriends = cloudInbox && !friends.length;
    root.classList.toggle("no-friends", noFriends);
    searchBar.hidden = noFriends;
    newMessage.hidden = noFriends || pendingSetup;
    if (noFriends) {
      search.value = "";
      chooser = false;
    }
    const y = list.scrollTop;
    const key = (document.activeElement as HTMLElement)?.closest<HTMLElement>(
      "[data-friend]",
    )?.dataset.friend;
    const query = search.value.trim().toLowerCase();
    const matches = friends.filter(
      (f) =>
        f.name.toLowerCase().includes(query) &&
        (pendingSetup || chooser || query || f.last),
    );
    list.replaceChildren(
      ...matches.map((f) => {
        const text = !f.last
          ? "Science friend"
          : f.muted
            ? "Private conversation"
            : (f.last.text ?? "Discovery Postcard · Cells");
        return button(
          h(
            "span",
            { class: "letter-person" },
            portrait(f),
            h(
              "span",
              { class: "letter-snippet" },
              h("strong", null, f.name),
              h("span", null, text),
            ),
            h(
              "span",
              { class: "letter-meta" },
              f.last
                ? h(
                    "time",
                    { title: new Date(f.last.sent).toLocaleString() },
                    clock(f.last.sent),
                  )
                : null,
              f.unread
                ? h(
                    "strong",
                    { "aria-label": f.unread + " unread" },
                    String(f.unread),
                  )
                : null,
              f.muted ? "Muted" : null,
            ),
          ),
          () => {
            if (pendingSetup) {
              const { dialog, close } = modal(f.name, [
                h(
                  "p",
                  null,
                  "Your friendship is confirmed. The school still needs to connect message delivery. Nothing has been sent.",
                ),
                button(
                  "Check again",
                  () => location.reload(),
                  "button primary",
                ),
                button("Back to inbox", () => close(), "button outline"),
              ]);
              dialog.classList.add("letter-dialog");
            } else void openFriend(f);
          },
          "letter-row",
          { "aria-current": f.key === peer, "data-friend": f.key },
        );
      }),
    );
    if (!matches.length)
      list.append(
        h(
          "div",
          { class: "letter-empty" },
          icon("letters", 40),
          h(
            "h2",
            null,
            query
              ? "No matching friends"
              : friends.length
                ? "Your inbox is empty"
                : noFriends
                  ? "No friends yet"
                  : "No accepted friends yet",
          ),
          noFriends
            ? [
                h(
                  "p",
                  null,
                  "Send or accept a friend request to start chatting.",
                ),
                h(
                  "a",
                  { class: "letter-main", href: "#/friends" },
                  icon("classmates", 20),
                  "Open Science friends",
                ),
              ]
            : query
              ? button("Clear search", compose, "letter-main")
              : friends.length
                ? button("Message a friend", compose, "letter-main")
                : null,
        ),
      );
    list.scrollTop = y;
    if (key)
      list
        .querySelector<HTMLElement>('[data-friend="' + CSS.escape(key) + '"]')
        ?.focus({ preventScroll: true });
  }
  search.addEventListener("input", () => {
    chooser = false;
    list.scrollTop = 0;
    renderList();
  });
  function back() {
    const previous = peer;
    if (previous) {
      drafts.set(previous, input.value);
      notify();
    }
    peer = "";
    turn++;
    rows = [];
    root.classList.remove("in-thread");
    thread.replaceChildren(
      h(
        "div",
        { class: "letter-empty" },
        icon("postcard", 42),
        h("h2", null, "Choose a friend"),
        h(
          "p",
          null,
          pendingSetup
            ? "You can find your Science friends here while delivery is being connected."
            : "Send a question or share a Cells activity.",
        ),
      ),
    );
    renderList();
    list.scrollTop = inboxY;
    if (previous)
      (
        list.querySelector<HTMLElement>(
          '[data-friend="' + CSS.escape(previous) + '"]',
        ) ?? search
      ).focus({ preventScroll: true });
  }
  const input = h("textarea", {
    rows: 1,
    maxLength: 1200,
    placeholder: "Write a message",
    "aria-label": "Message",
  });
  const send = tool("Send", "deliver", () => sendText());
  const add = tool("Add postcard", "postcard", postcardPicker);
  const feed = h("div", {
    class: "letter-feed",
    tabIndex: 0,
    role: "region",
    "aria-label": "Message history",
  });
  const pending = h("div", { class: "letter-pending", role: "status" });
  const newest = button(
    "New messages",
    () => {
      bottom();
      feed.focus({ preventScroll: true });
    },
    "letter-new",
    { hidden: true },
  );
  const older = button(
    "Load earlier messages",
    async () => {
      const id = peer,
        generation = turn;
      try {
        const data = await api<HistoryPage>("history", id, {
          cursor: rows[0].id,
        });
        if (!active(id) || turn !== generation) return;
        const before = feed.scrollHeight,
          y = feed.scrollTop;
        more = data.more;
        rows = [...data.rows, ...rows];
        draw();
        feed.scrollTop = y + feed.scrollHeight - before;
        feed.focus({ preventScroll: true });
      } catch {
        if (active(id)) notify("Earlier messages unavailable. Try again.");
      }
    },
    "letter-more",
  );
  function syncComposer() {
    const draft = attempts.get(peer);
    send.disabled = !!draft || !input.value.trim();
    add.disabled = !!draft;
    pending.replaceChildren();
    if (!draft) return;
    pending.append(
      h("span", null, draft.text ?? "Cells postcard"),
      draft.sending
        ? "Sending…"
        : draft.revise
          ? "Not sent"
          : "Send unconfirmed",
    );
    if (!draft.sending)
      pending.append(
        draft.revise
          ? button(
              "Edit",
              () => {
                input.value = [draft.text, input.value]
                  .filter(Boolean)
                  .join(" ");
                attempts.delete(peer);
                syncComposer();
                notify();
                input.focus();
              },
              "letter-more",
            )
          : button("Retry", () => deliver(peer, draft), "letter-more"),
      );
  }
  input.addEventListener("input", syncComposer);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.isComposing && !e.shiftKey) {
      e.preventDefault();
      sendText();
    }
  });
  function sendText() {
    const text = input.value.trim();
    if (!text || attempts.has(peer)) return;
    input.value = "";
    input.focus({ preventScroll: true });
    void deliver(peer, { text, request: crypto.randomUUID(), sending: false });
  }
  async function deliver(id: string, draft: Draft) {
    if (draft.sending || !active(id)) return;
    draft.sending = true;
    attempts.set(id, draft);
    syncComposer();
    try {
      const data = await api<{ row: Letter }>("send", id, {
        text: draft.text,
        request: draft.request,
      });
      if (attempts.get(id) === draft) attempts.delete(id);
      if (active(id)) {
        notify();
        syncComposer();
        merge([data.row]);
        void refresh();
      }
    } catch (error) {
      // Polling may have already confirmed a send whose response was lost.
      if (attempts.get(id) !== draft) return;
      draft.sending = false;
      draft.revise = error instanceof DeliveryIssue && error.edit;
      if (active(id)) {
        syncComposer();
        notify(
          error instanceof DeliveryIssue
            ? error.message
            : navigator.onLine
              ? "Delivery wasn’t confirmed. Retry safely."
              : "Offline. Your message is still here.",
        );
      }
    }
  }
  function postcardPicker() {
    const target = peer;
    const { dialog, close } = modal("Add postcard", [
      postcard(),
      h(
        "p",
        null,
        "Only the Cells activity is shared. Your answers and score stay private.",
      ),
      button(
        "Send Cells postcard",
        () => {
          close();
          if (active(target) && !attempts.has(target))
            void deliver(target, {
              request: crypto.randomUUID(),
              text: null,
              sending: false,
            });
        },
        "button primary",
      ),
    ]);
    dialog.classList.add("letter-dialog");
  }
  function postcard(interactive = false) {
    const action = button(
      h("span", null, "Try it", icon("arrow", 16)),
      () => {
        if (activity?.open) return;
        history.pushState({ activity: true, owner, peer }, "");
        // The close button, Escape and browser Back must all consume the
        // same entry before the conversation regains focus.
        let returning = false;
        activity = openCellsPostcard(action, async () => {
          if (!history.state?.activity || !valid() || selectedPeer() !== peer)
            return true;
          if (!returning) history.back();
          returning = true;
          return false; // popstate closes the dialog
        });
      },
      "letter-main",
    );
    return h(
      "article",
      { class: "letter-postcard" },
      h("div", { class: "slide-paper", "aria-hidden": true }),
      h(
        "div",
        null,
        h("small", null, icon("postcard", 16), "Discovery Postcard"),
        h("h3", null, "Can you name this cell part?"),
        h(
          "div",
          { class: "letter-top" },
          h("span", null, "Cells · Life Science"),
          interactive ? action : null,
        ),
      ),
    );
  }
  function draw() {
    const last = feed.scrollTop;
    const focused = (
      document.activeElement as HTMLElement
    )?.closest<HTMLElement>(".letter[data-id]")?.dataset.id;
    feed.replaceChildren();
    if (more) feed.append(older);
    if (!rows.length)
      feed.append(
        h(
          "div",
          { class: "letter-empty" },
          icon("letters", 32),
          "Send the first message.",
        ),
      );
    for (const [i, row] of rows.entries()) {
      const mine = row.sender === actor;
      const grouped =
        i > 0 &&
        rows[i - 1].sender === row.sender &&
        row.sent - rows[i - 1].sent < 300000;
      const node = h(
        "div",
        {
          class: "letter" + (mine ? " mine" : "") + (grouped ? " grouped" : ""),
          "data-id": row.id,
        },
        row.text === null ? postcard(true) : h("p", null, row.text),
        h(
          "small",
          null,
          h(
            "time",
            { title: new Date(row.sent).toLocaleString() },
            clock(row.sent),
          ),
          mine ? " · Sent" : null,
        ),
      );
      feed.append(node);
    }
    feed.scrollTop = last;
    if (focused)
      feed
        .querySelector<HTMLElement>(
          '[data-id="' + CSS.escape(focused) + '"] button',
        )
        ?.focus({ preventScroll: true });
  }
  function atBottom() {
    return feed.scrollHeight - feed.clientHeight - feed.scrollTop <= 32;
  }
  function markRead() {
    const end = rows.at(-1)?.id,
      id = peer;
    if (
      !id ||
      !end ||
      document.hidden ||
      document.querySelector("dialog[open]") ||
      !atBottom() ||
      (synced ?? 0) < end ||
      read >= end
    )
      return;
    newest.hidden = true;
    read = end;
    void api("seen", id, { cursor: end }).catch(() => {
      if (active(id)) read = 0;
    });
  }
  function bottom() {
    feed.scrollTop = feed.scrollHeight;
    newest.hidden = true;
    markRead();
  }
  feed.addEventListener("scroll", markRead);
  function merge(batch: Letter[]) {
    const id = peer;
    const incoming = batch.filter((row) => !rows.some((r) => r.id === row.id));
    if (!incoming.length) return;
    const stick = atBottom();
    const draft = attempts.get(id);
    if (
      draft &&
      incoming.some((r) => r.sender === actor && r.request === draft.request)
    ) {
      attempts.delete(id);
      notify();
      syncComposer();
    }
    rows = [...rows, ...incoming].sort((a, b) => a.id - b.id);
    draw();
    if (stick) {
      if (incoming.at(-1)?.text === null)
        feed.lastElementChild
          ?.querySelector(".letter-postcard")
          ?.classList.add("settle");
      bottom();
    } else newest.hidden = false;
  }
  // Before installation, the existing authenticated directory is the only
  // source of contacts. Never create a local conversation or infer delivery.
  async function loadContacts() {
    const contacts: Friend[] = [];
    let offset = 0;
    do {
      const page = await friendsList("friends", offset);
      if (!valid()) return;
      for (const row of page.rows) {
        if (row.relationship === "friends")
          contacts.push({
            key: row.user_id,
            name: row.display_name,
            avatar: Number.parseInt(row.user_id.slice(-2), 16) % 8,
            unread: 0,
            muted: false,
          });
      }
      offset += page.rows.length;
      if (!page.rows.length || offset >= page.total) break;
    } while (valid());
    if (!valid()) return;
    friends = contacts;
    renderList();
    notify("Message delivery isn’t connected yet. ");
    banner.append(
      button("Check again", () => location.reload(), "letter-more"),
    );
  }
  async function refresh() {
    if (loading || !valid() || document.hidden) return;
    loading = true;
    try {
      if (pendingSetup) {
        await loadContacts();
        return;
      }
      const revision = inboxRevision;
      const inboxData = await api<Inbox>("inbox");
      if (!valid() || revision !== inboxRevision) return;
      if (
        (actor && actor !== inboxData.actor) ||
        (cloudInbox && owner !== inboxData.actor)
      ) {
        denied();
        return;
      }
      const cutoff = inboxData.retainedSince;
      if (classroomInbox && peer && rows.length && typeof cutoff === "number") {
        const kept = rows.filter((row) => row.sent > cutoff);
        if (kept.length !== rows.length) {
          rows = kept;
          if (!rows.length) more = false;
          draw();
        }
      }
      const initialInbox = !actor;
      actor = inboxData.actor;
      if (!cloudInbox) info.textContent = "Preview · " + inboxData.name;
      const changed = lastInbox !== JSON.stringify(inboxData.friends);
      if (changed) {
        lastInbox = JSON.stringify(inboxData.friends);
        friends = inboxData.friends;
        for (const key of new Set([...drafts.keys(), ...attempts.keys()])) {
          if (!friends.some((f) => f.key === key)) {
            drafts.delete(key);
            attempts.delete(key);
          }
        }
        renderList();
      }
      // Restore after the first successful inbox response, even if the page
      // initially opened offline or in a background tab.
      if (initialInbox && !peer) {
        // A shortcut from Science friends is only a request. Recheck it against
        // this account's fresh, server-filtered inbox before loading history.
        const requested =
          history.state?.owner === owner && history.state?.composeFor;
        if (requested) history.replaceState(null, "");
        const key = requested || selectedPeer();
        const selected = friends.find((f) => f.key === key);
        if (selected) {
          // A reload can occur while the postcard is still open.
          // Its temporary history entry always sits immediately above the
          // thread. Consume it once so the next Back returns to the inbox.
          if (!requested && history.state?.activity) history.back();
          if (!selected.last) chooser = true;
          void openFriend(selected, !!requested);
        } else if (key) {
          history.replaceState(null, "");
          notify("This conversation is no longer available.");
        }
      }
      if (peer && !friends.some((f) => f.key === peer)) {
        revoke(peer);
        return;
      }
      const id = peer;
      const generation = turn;
      const lastId = friends.find((f) => f.key === id)?.last?.id ?? 0;
      if (id && !opening && (synced === undefined || lastId > synced)) {
        // Catch up in order, including after a long offline interval.
        do {
          const initial = synced === undefined;
          const data: HistoryPage = await api<HistoryPage>(
            initial ? "history" : "since",
            id,
            { cursor: synced },
          );
          if (!active(id) || generation !== turn) return;
          if (initial) more = data.more;
          synced = data.rows.at(-1)?.id ?? synced ?? 0;
          merge(data.rows);
          if (initial && !rows.length) draw();
          if (initial || !data.more) break;
        } while (active(id));
      }
      if (navigator.onLine && banner.textContent?.startsWith("Offline")) {
        const attempt = attempts.get(peer);
        notify(
          attempt && !attempt.sending
            ? attempt.revise
              ? "Edit your message to try again."
              : "Back online. Retry your message when ready."
            : "",
        );
      }
      if (id) markRead();
    } catch {
      if (valid()) {
        if (!actor && !list.querySelector(".letter-retry")) {
          list.replaceChildren(
            h(
              "div",
              { class: "letter-empty letter-retry" },
              icon("letters", 32),
              h("h2", null, "Inbox unavailable"),
              h("p", null, "Check your connection. We’ll keep trying."),
              button("Retry now", refresh, "letter-main"),
            ),
          );
        }
        if (!peer || !attempts.has(peer))
          notify(
            navigator.onLine
              ? "Offline or unavailable. Reconnecting…"
              : "Offline. Reconnect to check for messages.",
          );
      }
    } finally {
      loading = false;
    }
  }
  function safety() {
    const target = peer,
      f = friends.find((x) => x.key === target)!;
    const incoming = rows.filter((row) => row.sender === peer).reverse();
    const report = h(
      "select",
      { "aria-label": "Message to report" },
      ...incoming.map((r) =>
        h(
          "option",
          { value: r.id },
          clock(r.sent) + " · " + (r.text ?? "Cells postcard").slice(0, 45),
        ),
      ),
    );
    const feedback = h("p", { role: "status" });
    async function apply(action: "mute" | "report" | "block") {
      try {
        await api(
          action,
          target,
          action === "mute"
            ? { enabled: !f.muted }
            : action === "report"
              ? { cursor: Number(report.value) }
              : {},
        );
        if (!active(target)) return;
        if (action === "block") {
          close();
          revoke(target);
          return;
        }
        if (action === "report") {
          feedback.textContent = reportReceipt;
          return;
        }
        // A poll can replace the row while its settings dialog is open.
        // Commit the acknowledged value to the current row, ignoring older polls.
        inboxRevision++;
        const current = friends.find((friend) => friend.key === target);
        if (!current) return;
        current.muted = !f.muted;
        lastInbox = "";
        renderList();
        close();
        notify(current.muted ? "Conversation muted." : "Conversation unmuted.");
      } catch {
        feedback.textContent = "Couldn’t save. Try again when connected.";
      }
    }
    const { dialog, close } = modal(
      "Conversation settings",
      [
        h(
          "p",
          null,
          classroomInbox
            ? privacy + " Muting hides the preview in your inbox."
            : cloudInbox
              ? "Test messages only. Muting hides the message preview in your inbox."
              : "Fictional friends only. No notifications leave this preview.",
        ),
        button(
          f.muted ? "Unmute" : "Mute",
          () => apply("mute"),
          "button outline",
        ),
        incoming.length
          ? [
              h("label", null, "Choose a received message", report),
              button("Report message", () => apply("report"), "button outline"),
            ]
          : null,
        feedback,
        h(
          "p",
          null,
          cloudInbox
            ? "Blocking removes this Science friend and closes the conversation for both of you."
            : "Blocking ends access to this thread for both friends in this preview.",
        ),
        button("Block friend", () => apply("block"), "button outline"),
      ].flat(),
    );
    dialog.classList.add("letter-dialog");
  }
  async function openFriend(f: Friend, push = true) {
    if (pendingSetup) return;
    if (peer === f.key) return;
    if (peer) drafts.set(peer, input.value);
    inboxY = list.scrollTop;
    if (push)
      (peer ? history.replaceState : history.pushState).call(
        history,
        { owner, peer: f.key },
        "",
      );
    peer = f.key;
    const generation = ++turn;
    synced = undefined;
    opening = true;
    rows = [];
    more = false;
    read = 0;
    const id = peer;
    notify();
    root.classList.add("in-thread");
    const title = h("h2", { tabIndex: -1 }, f.name);
    thread.replaceChildren(
      h(
        "div",
        { class: "letter-head" },
        tool("Back to inbox", "returnArrow", () =>
          selectedPeer() ? history.back() : back(),
        ),
        portrait(f),
        h(
          "div",
          null,
          title,
          h(
            "small",
            null,
            classroomInbox
              ? "Private · Science friends"
              : cloudInbox
                ? "Private · Test accounts"
                : "Fictional friend · Preview",
          ),
        ),
        tool("Conversation settings", "options", safety),
      ),
      feed,
      newest,
      pending,
      h("div", { class: "letter-compose" }, add, input, send),
    );
    title.focus({ preventScroll: true });
    feed.replaceChildren("Loading messages…");
    newest.hidden = true;
    input.value = drafts.get(peer) ?? "";
    syncComposer();
    renderList();
    try {
      const data = await api<HistoryPage>("history", id);
      if (!active(id) || generation !== turn) return;
      synced = data.rows.at(-1)?.id ?? 0;
      more = data.more;
      rows = [
        ...data.rows,
        ...rows.filter((r) => !data.rows.some((d) => d.id === r.id)),
      ];
      draw();
      bottom();
    } catch {
      if (active(id) && generation === turn)
        feed.replaceChildren(
          "History unavailable. Reconnect to load your messages.",
        );
    } finally {
      if (generation === turn) opening = false;
    }
  }
  function fit() {
    const v = window.visualViewport;
    const follow = atBottom();
    root.style.height = (v?.height ?? innerHeight) + "px";
    root.style.top = (v?.offsetTop ?? 0) + "px";
    if (peer && follow) bottom();
  }
  window.visualViewport?.addEventListener("resize", fit, options);
  window.visualViewport?.addEventListener("scroll", fit, options);
  window.addEventListener(
    "popstate",
    () => {
      if (!valid() || location.hash !== "#/messages") return;
      if (activity?.open) {
        activity.close();
        return;
      }
      const chosen = friends.find((f) => f.key === selectedPeer());
      if (chosen) void openFriend(chosen, false);
      else back();
    },
    options,
  );
  window.addEventListener("online", refresh, options);
  window.addEventListener(
    "offline",
    () => notify("Offline. Reconnect to send or retry a message."),
    options,
  );
  document.addEventListener("visibilitychange", refresh, options);
  requestAnimationFrame(() => {
    if (!valid()) {
      dispose();
      return;
    }
    observer.observe(document.querySelector("#app")!, { childList: true });
    fit();
    back();
    inbox.querySelector("h1")?.focus({ preventScroll: true });
    list.replaceChildren(
      h("p", { role: "status", class: "letter-empty" }, "Loading friends…"),
    );
    void refresh();
    if (!pendingSetup)
      timer = window.setInterval(refresh, cloudInbox ? 3000 : 1600);
  });
  return root;
}

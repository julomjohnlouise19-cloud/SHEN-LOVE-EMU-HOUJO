import "../styles/messages.css";
import { h, button, modal } from "./dom";
import { icon, letterCompanion } from "./svg";
import { openPostcard } from "./quick-practice";
import { currentUser } from "../store";
import { prepareImage, imageInputAccept } from "../store/image-file";
import { client } from "../store/cloud-client";
import { classroomMessagesReady } from "../store/cloud";
import {
  photoPicker,
  photoViewer,
  postcardPicker,
  postcard,
  letterMenu,
  friendProfile,
} from "./message-cards";
import { paintCommunityAvatar } from "./community-avatar";
import {
  type Message as Letter,
  type Change,
  type Reference,
  previewLine,
  postcardKey,
  reactions,
  updateLetters,
  respectful,
} from "../core/messages";
import { friendsList, loadSharedPhotos } from "../store/community";

const cloudInbox = import.meta.env.VITE_BACKEND_MODE === "supabase";
const classroomInbox = import.meta.env.VITE_CLASSROOM_INBOX === "classroom";
// Only the isolated Playwright endpoint can exercise the pre-screening v2 composer.
const fixture =
  import.meta.env.VITE_SUPABASE_URL ===
    "https://cozy-backend-test.supabase.co" &&
  import.meta.env.VITE_LEGACY_MESSAGE_TEST === "true";
const reportReceipt = classroomInbox
  ? "Report recorded. If you need help now, speak to a trusted adult."
  : cloudInbox
    ? "Report saved in the test database. No one was notified."
    : "Report stored locally for testing. No one was notified.";
type Action =
  | "paper"
  | "clear_paper"
  | "screen"
  | "photo"
  | "react"
  | "changes"
  | "unsend"
  | "inbox"
  | "history"
  | "since"
  | "send"
  | "customize"
  | "mute"
  | "seen"
  | "report"
  | "block";
class DeliveryIssue extends Error {
  constructor(
    message: string,
    readonly edit = false,
    readonly notSent = false,
  ) {
    super(message);
  }
}

type Friend = {
  key: string;
  name: string;
  freePair?: boolean;
  schoolFree?: boolean;
  nickname?: string | null;
  theme?: string;
  paperId?: string | null;
  revision?: number;
  photo_path?: string | null;
  unread: number;
  muted: boolean;
  last?: Pick<Letter, "id" | "sent" | "text" | "kind"> | null;
};
type Inbox = {
  features?: number;
  delivery?: number;
  screenedText?: boolean;
  nicknameGuard?: boolean;
  catalog?: number;
  tag?: string;
  unchanged?: boolean;
  privatePaper?: boolean;
  realtime?: boolean;
  retainedSince?: number;
  actor: string;
  name?: string;
  friends: Friend[];
};
type Draft = Pick<Letter, "text" | "request" | "kind"> & {
  sending: boolean;
  photo?: string;
  reply?: number;
  revise?: boolean;
  notSent?: boolean;
};
type HistoryPage = { rows: Letter[]; more: boolean };
const dateFormat = new Intl.DateTimeFormat("en-PH", {
  month: "short",
  day: "numeric",
});
const timeFormat = new Intl.DateTimeFormat("en-PH", {
  hour: "numeric",
  minute: "2-digit",
});
const day = (ts: number) => dateFormat.format(ts);
const clock = (ts: number) => timeFormat.format(ts);
const portrait = (f: Friend) => {
  const node = h("span", {
    "data-portrait": f.key,
    class: "pen-pal",
    "aria-hidden": true,
  });
  paintCommunityAvatar(node, f.key, f.name, f.photo_path ?? null);
  return node;
};
const tool = (label: string, shape: string, fn: () => unknown) =>
  button(icon(shape, 21), fn, "letter-tool", {
    "aria-label": label,
    title: label,
  });

export function messagesPage() {
  const owner = currentUser()!.id;
  const pendingSetup = classroomInbox && !classroomMessagesReady();
  const privacy =
    "Only accepted Science friends can chat. Each message disappears from both sides 30 days after it’s sent. Your friendship stays. If you report a message, the project owner can review it for up to 90 days from when it was sent and may contact school staff.";
  // Per-friend flags come from the authenticated inbox. School delivery and
  // the isolated pair share the same local screening service, never the paid path.
  const hasTypedChat = (friend: Friend) =>
    (nicknameGuard && friend.schoolFree === true) ||
    (catalog && friend.freePair === true);
  function privacyNotice() {
    const { dialog, close } = modal("Message privacy", [
      h("p", null, privacy),
      localText || friends.some(hasTypedChat)
        ? h(
            "p",
            null,
            "The school server checks text before delivery. Keep personal details private. Unsent drafts stay here until you leave Messages.",
          )
        : screened || privatePaper
          ? h(
              "p",
              null,
              "OpenAI checks new text and private backgrounds before they can be used. Keep personal details out of both.",
            )
          : null,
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
    ? button(
        h("span", null, icon("lock", 16), "Privacy"),
        privacyNotice,
        "privacy-button",
      )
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
  const clearSearch = tool("Clear friend search", "close", () => {
    resetSearch();
    search.focus();
  });
  clearSearch.hidden = true;
  searchBar.append(clearSearch);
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
      letterCompanion(),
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
        ? "Each message disappears after 30 days"
        : "Only accepted friends can message you.",
    ),
  );
  const thread = h("section", {
    class: "thread",
    "aria-label": "Conversation",
  });
  const inboxHint = h("p", null);
  root.append(banner, inbox, thread);
  let actor = "",
    peer = "",
    lastInbox = "",
    inboxY = 0,
    chooser = false,
    loading = false,
    dead = false;
  let friends: Friend[] = [];
  let enhanced = false,
    modernReactions = false,
    restricted = classroomInbox && !fixture,
    catalog = false,
    nicknameGuard = false,
    localText = false,
    legacyText = false,
    holdText = false,
    screened = false,
    privatePaper = false,
    serverTime = 0,
    edits = 0,
    cutoff = 0;
  const replies = new Map<string, Reference>();
  // Keep only an ID while away. Never show a cached quote before rechecking history.
  const replyIds = new Map<string, number>();
  function leaveDraft(id: string) {
    const parent = replies.get(id);
    if (parent) replyIds.set(id, parent.id);
    replies.delete(id);
    drafts.set(id, input.value);
  }
  let profile: { id: string; dialog: HTMLDialogElement } | undefined;
  let photosAt = 0;
  function paintPhotos() {
    document
      .querySelectorAll<HTMLElement>("[data-portrait]")
      .forEach((node) => {
        const f = friends.find((item) => item.key === node.dataset.portrait);
        if (f) paintCommunityAvatar(node, f.key, f.name, f.photo_path ?? null);
      });
  }
  async function loadPortraits() {
    const selected = friends;
    photosAt = Date.now();
    if (!enhanced && !pendingSetup) {
      // Older school installations already expose shared photos via Science friends.
      try {
        const directory = await friendsList("friends");
        if (!valid() || friends !== selected) return;
        for (const f of friends)
          f.photo_path = directory.rows.find(
            (r) => r.user_id === f.key && r.relationship === "friends",
          )?.photo_path;
      } catch {
        return;
      }
    }
    paintPhotos();
    await loadSharedPhotos(
      // Shared frames are independent of the optional profile photo.
      selected.map((f) => ({
        user_id: f.key,
        photo_path: f.photo_path ?? null,
      })),
    );
  }
  function showProfile(f: Friend) {
    if (!valid() || profile?.dialog.open) return;
    const id = f.key;
    const fromInbox =
      (document.activeElement as HTMLElement)?.dataset.contact === id;
    const dialog = friendProfile(
      id,
      () => valid() && friends.some((item) => item.key === id),
      (card) => {
        const current = friends.find((item) => item.key === id);
        if (!current) return;
        current.photo_path = card?.photo_path ?? null;
        paintPhotos();
        if (!card) return;
        if (current.name !== card.display_name) {
          current.name = card.display_name;
          if (active(id)) applyAppearance(current);
          renderList();
        }
        return {
          avatar: portrait(current),
          settings: modernReactions ? appearance(current, true) : undefined,
        };
      },
    );
    profile = { id, dialog };
    history.pushState({ ...history.state, friendProfile: id }, "");
    dialog.addEventListener("close", () => {
      if (profile?.dialog !== dialog) return;
      profile = undefined;
      // A name change can replace the original button while the dialog is open.
      if (fromInbox && valid()) {
        (
          list.querySelector<HTMLElement>(
            '[data-contact="' + CSS.escape(id) + '"]',
          ) ?? search
        ).focus({ preventScroll: true });
      }
      // Access can be revoked while the card is open. Clear that marker
      // without navigating away from the user's current page.
      if (history.state?.friendProfile === id && valid()) {
        const state = { ...history.state };
        delete state.friendProfile;
        history.replaceState(state, "");
      }
    });
  }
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
  window.addEventListener("csl:community-photo", paintPhotos, options);
  window.addEventListener("csl:profile-design", paintPhotos, options);
  let timer = 0;
  let channel: ReturnType<NonNullable<typeof client>["channel"]> | undefined;
  let wakePending = false;
  function setPoll(ms: number) {
    window.clearInterval(timer);
    if (!dead) timer = window.setInterval(refresh, ms);
  }
  // A pulse only invalidates the inbox. All data still goes through the RPC.
  function wake() {
    if (loading) wakePending = true;
    else void refresh();
  }
  function subscribe() {
    if (!client || channel || !valid()) return;
    const next = client.channel("science-inbox-" + owner);
    channel = next;
    next
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "csl_mail_signals",
          filter: "recipient=eq." + owner,
        },
        wake,
      )
      .subscribe((state) => {
        if (!valid() || channel !== next) return;
        setPoll(state === "SUBSCRIBED" ? 12000 : 3000);
        if (state === "SUBSCRIBED") wake();
      });
  }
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
    if (channel && client) void client.removeChannel(channel);
    clearPaper();
    observer.disconnect();
    activity?.close();
    document
      .querySelectorAll<HTMLDialogElement>("dialog.letter-dialog[open]")
      .forEach((dialog) => dialog.close());
    drafts.clear();
    attempts.clear();
    replies.clear();
    replyIds.clear();
    rows = [];
    friends = [];
  }
  const observer = new MutationObserver(() => {
    if (!valid()) dispose();
  });
  function denied(
    reason: "paused" | "account" | "missing" | "session" = "account",
  ) {
    if (!valid()) return;
    dispose();
    const title = h(
      "h2",
      { id: "message-access-title", tabIndex: -1 },
      cloudInbox ? "Messages unavailable" : "This preview is private",
    );
    const detail = {
      paused:
        "Sharing is paused for this account. You can still visit Science friends and study together offline.",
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
        cloudInbox && (reason === "account" || reason === "paused")
          ? h(
              "a",
              { href: "#/friends", class: "letter-main" },
              "Open Science friends",
            )
          : null,
        cloudInbox && (reason === "missing" || reason === "paused")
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
    if (pendingSetup) throw Error("Delivery is not connected.");
    if (action === "screen") {
      const nameCheck = data.kind === "nickname";
      if (
        !client ||
        !classroomInbox ||
        (nameCheck
          ? !nicknameGuard
          : data.kind === "text"
            ? !screened
            : !privatePaper)
      )
        throw new DeliveryIssue("Screening is paused.", true);
      const { data: result, error } = await client.functions.invoke(
        nameCheck || (localText && data.kind === "text")
          ? "screen-free-text"
          : "screen-message",
        {
          body: { owner, peer: id, draft: data },
          signal: AbortSignal.any([life.signal, AbortSignal.timeout(16000)]),
        },
      );
      if (!valid()) throw Error("Account changed");
      if (error && "context" in error && error.context?.status === 401) {
        denied("session");
        throw Error("Session expired");
      }
      if (error || !result || result.unavailable)
        throw new DeliveryIssue(
          "Screening unavailable. Check your connection and retry.",
          false,
          result?.notSent === true,
        );
      if (result.paused || result.denied) {
        if (result.paused) denied("paused");
        else revoke(id);
        throw Error("Access denied");
      }
      if (result.limited)
        throw new DeliveryIssue(
          data.kind === "text" || nameCheck
            ? "Wait a minute and retry."
            : "Background limit reached. Try again in an hour.",
          false,
          true,
        );
      if (nameCheck && !result.ok)
        throw new DeliveryIssue(
          result.uncertain || result.revise
            ? "Choose another nickname without insults or contact details."
            : "Nickname not saved. Try again or reset the name.",
        );
      if (result.uncertain)
        throw new DeliveryIssue(
          localText
            ? "Not sent. Try different wording in English or Filipino."
            : "Safety check inconclusive. Try different wording or a different picture.",
          true,
        );
      if (result.invalid || result.revise)
        throw new DeliveryIssue(
          localText
            ? "Not sent. Keep it kind and leave out contact details and links."
            : data.kind === "text"
              ? "Not approved. Edit your message or reply and try again."
              : "Choose a nature or science photo without people, names or writing.",
          true,
        );
      return result as T;
    }
    const signal = AbortSignal.any([life.signal, AbortSignal.timeout(8000)]);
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
        result?.paused ||
        (classroomInbox &&
          !fixture &&
          action === "inbox" &&
          result?.actor &&
          result.features !== 3)
      ) {
        denied("paused");
        throw Error("Sharing paused");
      }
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
      if (result.photoLimit)
        throw new DeliveryIssue(
          "Daily photo limit reached. Try again tomorrow.",
          true,
        );
      if (result.invalid)
        throw new DeliveryIssue("Check your message and try again.", true);
      if (result.limited)
        throw new DeliveryIssue(
          "Sending too quickly. Wait a minute and retry.",
          false,
          true,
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
    replies.delete(id);
    replyIds.delete(id);
    if (profile?.id === id) profile.dialog.close();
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
  function resetSearch() {
    search.value = "";
    chooser = false;
    list.scrollTop = 0;
    renderList();
  }
  function compose() {
    chooser = true;
    search.value = "";
    list.scrollTop = 0;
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
    clearSearch.hidden = !chooser && !search.value;
    search.placeholder = chooser
      ? "Choose a Science friend"
      : "Search friends by name";
    const y = list.scrollTop;
    const contact = (document.activeElement as HTMLElement)?.dataset.contact;
    const key = (document.activeElement as HTMLElement)?.closest<HTMLElement>(
      "[data-friend]",
    )?.dataset.friend;
    const query = search.value.trim().toLowerCase();
    const matches = friends.filter(
      (f) =>
        (f.name.toLowerCase().includes(query) ||
          f.nickname?.toLowerCase().includes(query)) &&
        (pendingSetup || chooser || query || f.last),
    );
    list.replaceChildren(
      ...matches.map((f) => {
        const text = !f.last
          ? "Science friend"
          : f.muted
            ? "Private conversation"
            : previewLine(f.last);
        const row = button(
          h(
            "span",
            { class: "letter-person" },
            !classroomInbox || pendingSetup ? portrait(f) : null,
            h(
              "span",
              { class: "letter-snippet" },
              h("strong", null, f.nickname || f.name),
              h("span", null, text),
            ),
            h(
              "span",
              { class: "letter-meta" },
              f.last
                ? h(
                    "time",
                    { title: new Date(f.last.sent).toLocaleString() },
                    day(f.last.sent) === day(Date.now())
                      ? clock(f.last.sent)
                      : day(f.last.sent),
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
        if (!classroomInbox || pendingSetup) return row;
        return h(
          "div",
          { class: "letter-contact" },
          button(portrait(f), () => showProfile(f), "contact-photo", {
            "aria-label": "View " + f.name + " profile",
            "aria-haspopup": "dialog",
            "data-contact": f.key,
          }),
          row,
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
    if (contact)
      list
        .querySelector<HTMLElement>(
          '[data-contact="' + CSS.escape(contact) + '"]',
        )
        ?.focus({ preventScroll: true });
    if (key)
      list
        .querySelector<HTMLElement>('[data-friend="' + CSS.escape(key) + '"]')
        ?.focus({ preventScroll: true });
  }
  search.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || event.isComposing) return;
    event.preventDefault();
    resetSearch();
  });
  search.addEventListener("input", () => {
    list.scrollTop = 0;
    renderList();
  });
  function updateInboxHint() {
    if (peer) return;
    let hint = "You can chat with accepted Science friends.";
    if (pendingSetup)
      hint =
        "You can find your Science friends here while delivery is being connected.";
    else if (actor && friends.length) {
      if (!classroomInbox || legacyText || friends.some(hasTypedChat))
        hint = "Write a message or share a Discovery Postcard.";
      else hint = "Choose a Discovery Postcard to share an activity.";
    }
    if (inboxHint.textContent !== hint) inboxHint.textContent = hint;
  }
  function back() {
    const previous = peer;
    if (previous) {
      leaveDraft(previous);
      notify();
    }
    peer = "";
    selectMode();
    updateInboxHint();
    clearPaper();
    delete thread.dataset.paper;
    turn++;
    rows = [];
    root.classList.remove("in-thread");
    thread.replaceChildren(
      h(
        "div",
        { class: "letter-empty" },
        h("span", { class: "desk-panda", "aria-hidden": true }),
        h("h2", null, "Choose a friend"),
        inboxHint,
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
  const add = tool("Add postcard", "cardMail", () => {
    const to = peer;
    postcardPicker(enhanced, (key) => {
      if (active(to) && !attempts.has(to))
        void deliver(to, {
          text: null,
          kind: enhanced ? key : undefined,
          request: crypto.randomUUID(),
          sending: false,
        });
    });
  });
  const photo = tool("Add photo", "picture", () => {
    const to = peer;
    photoPicker(friends.find((f) => f.key === to)!.name, (bytes) => {
      if (active(to) && !attempts.has(to))
        void deliver(to, {
          text: null,
          kind: "photo",
          photo: bytes,
          request: crypto.randomUUID(),
          sending: false,
        });
    });
  });
  photo.hidden = true;
  const hold = h("span", { class: "letter-hold" });
  const composer = h("div", { class: "letter-compose" });
  function selectMode(friend?: Friend) {
    localText =
      !!friend && hasTypedChat(friend) && !privatePaper && !legacyText;
    screened = legacyText || localText;
    restricted = holdText && !screened;
  }
  function focusComposer() {
    (restricted ? add : input).focus({ preventScroll: true });
  }
  const emojis = [
    ["😊", "Smile"],
    ["😂", "Haha"],
    ["❤️", "Heart"],
    ["👍", "Like"],
    ["😮", "Wow"],
    ["👏", "Clap"],
    ["🥳", "Celebrate"],
    ["🙌", "Hooray"],
    ["🤔", "Thinking"],
    ["😅", "Phew"],
    ["💡", "Idea"],
    ["✨", "Sparkles"],
    ["🔬", "Microscope"],
    ["🧪", "Test tube"],
    ["🚀", "Rocket"],
    ["🌱", "Seedling"],
    ["🪐", "Planet"],
    ["🐾", "Paw prints"],
  ];
  const emoji = tool("Choose emoji", "haha", () => {
    const target = peer,
      generation = turn;
    const start = input.selectionStart,
      end = input.selectionEnd;
    const grid = h("div", { class: "emoji-grid" });
    const { dialog, close } = modal("Add an emoji", [grid], false, input);
    dialog.classList.add("letter-dialog", "emoji-sheet");
    for (const [symbol, label] of emojis) {
      grid.append(
        button(
          symbol,
          () => {
            close();
            if (!active(target) || turn !== generation || !screened) return;
            if (
              input.value.length - (end - start) + symbol.length >
              input.maxLength
            ) {
              notify("Your message is full. Make space for an emoji.");
              return;
            }
            input.setRangeText(symbol, start, end, "end");
            input.focus({ preventScroll: true });
            syncComposer();
          },
          "emoji-choice",
          { "aria-label": label, title: label },
        ),
      );
    }
  });
  emoji.setAttribute("aria-haspopup", "dialog");
  const notice = h(
    "small",
    { class: "screening-notice", hidden: true },
    "OpenAI checks text before delivery. Keep personal details private.",
  );
  function setComposer() {
    notice.hidden = !screened;
    notice.textContent = localText
      ? "Friends only · Text is checked before sending."
      : "OpenAI checks text before delivery. Keep personal details private.";
    photo.hidden = restricted || screened || !enhanced;
    if (screened) {
      add.replaceChildren(icon("cardMail", 21));
      add.className = "letter-tool";
      input.enterKeyHint = localText ? "enter" : "send";
      input.placeholder = localText ? "Message…" : "Write a message";
      input.setAttribute(
        "aria-description",
        "Checked before sending. Shift and Enter add a new line.",
      );
      composer.replaceChildren(add, input, emoji, send);
      return;
    }
    hold.replaceChildren(
      h("strong", null, "Postcards only"),
      h(
        "span",
        null,
        privatePaper
          ? "Text is paused. Photos are private backgrounds only."
          : "Typing is off here. Text requires safety screening.",
      ),
    );
    if (restricted) {
      add.replaceChildren(icon("cardMail", 20), "Add postcard");
      add.className = "letter-main";
      composer.replaceChildren(add, hold);
    } else composer.replaceChildren(add, photo, input, send);
  }
  const quote = h("div", { class: "letter-quote", role: "status" });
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
  let paging: number | undefined;
  const older = button(
    "Load earlier messages",
    () => loadOlder(),
    "letter-more",
  );
  async function loadOlder(original?: number) {
    const id = peer,
      generation = turn;
    if (paging === generation) return;
    paging = generation;
    try {
      // Keep pages contiguous even if a reaction or receipt arrives mid-read.
      // Limit each jump to four pages on slow connections.
      const extra: Letter[] = [];
      let cursor = rows[0]?.id;
      let hasMore = more;
      for (
        let n = 0;
        hasMore && cursor && n < 4 && (!original || original < cursor);
        n++
      ) {
        const page = await api<HistoryPage>("history", id, { cursor });
        if (!active(id) || turn !== generation) return;
        hasMore = page.more;
        extra.unshift(...page.rows);
        cursor = page.rows[0]?.id;
        if (!original) break;
      }
      if (!active(id) || turn !== generation) return;
      if (extra.length || more !== hasMore) {
        const before = feed.scrollHeight,
          y = feed.scrollTop;
        more = hasMore;
        rows = [...updateLetters(extra, [], cutoff), ...rows];
        draw();
        feed.scrollTop = y + feed.scrollHeight - before;
      }
      if (!original) {
        feed.focus({ preventScroll: true });
        return;
      }
      const node = feed.querySelector<HTMLElement>(
        '.letter[data-id="' + original + '"]',
      );
      if (node) {
        node.tabIndex = -1;
        node.focus({ preventScroll: true });
        node.scrollIntoView({ block: "center", behavior: "instant" });
        notify();
      } else if (more && rows[0]?.id > original) {
        notify(
          "Earlier messages loaded. Select the quote again to go farther back.",
        );
      } else {
        applyChanges([{ id: original, removed: true, revision: edits }]);
        notify("The original message is no longer available.");
      }
    } catch {
      if (active(id) && turn === generation)
        notify("Earlier messages unavailable. Try again.");
    } finally {
      if (paging === generation) paging = undefined;
    }
  }
  function restoreQuote(id: string, recent: Letter[]) {
    const restore = replyIds.get(id);
    if (restore !== undefined) {
      replyIds.delete(id);
      const fresh = recent.find((row) => row.id === restore);
      if (fresh && !replies.has(id)) replies.set(id, fresh);
      if (!fresh)
        notify("The original message is unavailable in recent history.");
      syncComposer();
    }
  }
  function syncComposer() {
    const draft = attempts.get(peer);
    const checkingQuote = replyIds.has(peer);
    send.disabled =
      checkingQuote ||
      !!draft ||
      !input.value.trim() ||
      input.value.length > input.maxLength;
    input.setCustomValidity(
      input.value.length > input.maxLength
        ? "Split this draft into shorter messages."
        : "",
    );
    add.disabled = photo.disabled = checkingQuote || !!draft;
    const parent = replies.get(peer);
    quote.replaceChildren();
    if (checkingQuote)
      quote.append(
        h("span", null, "Checking the original message…"),
        tool("Cancel reply", "close", () => {
          replyIds.delete(peer);
          syncComposer();
          focusComposer();
        }),
      );
    else if (parent)
      quote.append(
        icon("undo", 18),
        h(
          "div",
          null,
          h(
            "strong",
            null,
            "Replying to " +
              (parent.sender === owner
                ? "yourself"
                : friends.find((f) => f.key === peer)?.name),
          ),
          h("span", null, previewLine(parent)),
        ),
        tool("Cancel reply", "close", () => {
          replies.delete(peer);
          syncComposer();
          focusComposer();
        }),
      );
    pending.replaceChildren();
    if (!draft) return;
    pending.append(
      h("span", null, draft.text ?? previewLine(draft)),
      draft.sending
        ? screened && draft.text
          ? "Checking…"
          : "Sending…"
        : draft.revise || draft.notSent
          ? "Not sent"
          : "Send unconfirmed",
    );
    if (!draft.sending)
      pending.append(
        draft.revise
          ? button(
              draft.text === null ? "Dismiss" : "Edit",
              () => {
                if (draft.text !== null)
                  input.value = [draft.text, input.value]
                    .filter(Boolean)
                    .join(" ");
                const original = rows.find((r) => r.id === draft.reply);
                if (original && !replies.has(peer)) replies.set(peer, original);
                attempts.delete(peer);
                syncComposer();
                notify();
                focusComposer();
              },
              "letter-more",
            )
          : h(
              "span",
              null,
              button("Retry", () => deliver(peer, draft), "letter-more"),
              button(
                "Dismiss",
                () => {
                  attempts.delete(peer);
                  syncComposer();
                  notify();
                },
                "letter-more",
              ),
            ),
      );
  }
  input.addEventListener("input", syncComposer);
  input.addEventListener("keydown", (e) => {
    if (localText && matchMedia("(pointer: coarse)").matches) return;
    if (e.key === "Enter" && !e.isComposing && !e.shiftKey) {
      e.preventDefault();
      sendText();
    }
  });
  function sendText() {
    if (replyIds.has(peer)) return;
    const text = input.value.trim();
    if (restricted || !text || attempts.has(peer)) return;
    if (input.value.length > input.maxLength) {
      input.reportValidity();
      return;
    }
    input.value = "";
    input.focus({ preventScroll: true });
    void deliver(peer, { text, request: crypto.randomUUID(), sending: false });
  }
  async function deliver(id: string, draft: Draft) {
    if (draft.sending || !active(id)) return;
    if (!navigator.onLine && draft.text && !attempts.has(id) && localText) {
      input.value = draft.text;
      syncComposer();
      notify("Offline. Your draft is here. Send when you reconnect.");
      return;
    }
    if (restricted && (draft.text !== null || draft.photo)) return;
    // A retry must keep the same recipient, request and quoted message.
    // A new reply selected in the meantime belongs to the next draft.
    if (!attempts.has(id)) {
      draft.reply = replies.get(id)?.id;
      replyIds.delete(id);
      replies.delete(id);
    }
    draft.sending = true;
    attempts.set(id, draft);
    syncComposer();
    try {
      if (classroomInbox && draft.text && !respectful(draft.text))
        throw new DeliveryIssue(
          "Use respectful language. Edit your message to try again.",
          true,
        );
      const checkText = screened && draft.text !== null;
      const data = await api<{ row: Letter; previous?: number }>(
        checkText ? "screen" : "send",
        id,
        {
          text: draft.text,
          kind: checkText ? "text" : draft.kind,
          photo: draft.photo,
          reply: draft.reply,
          request: draft.request,
        },
      );
      if (!data?.row || data.row.request !== draft.request)
        throw Error("Missing receipt");
      if (attempts.get(id) === draft) attempts.delete(id);
      if (active(id)) {
        notify();
        syncComposer();
        // A v6 insert certifies the previous row under the same pair lock.
        // Never skip a simultaneous incoming message, or advance on a retry.
        if (
          synced !== undefined &&
          data.previous === synced &&
          data.row.id > synced
        )
          synced = data.row.id;
        merge([data.row]);
        wake();
      }
    } catch (error) {
      // Polling may have already confirmed a send whose response was lost.
      if (attempts.get(id) !== draft) return;
      draft.sending = false;
      draft.revise = error instanceof DeliveryIssue && error.edit;
      draft.notSent = error instanceof DeliveryIssue && error.notSent;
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
  function content(row: Letter) {
    if (row.text !== null) return h("p", null, previewLine(row));
    if (row.kind === "photo") {
      if (restricted || screened)
        return h("p", null, "Photo hidden pending safety screening.");
      const id = peer;
      return button(
        h("span", null, icon("picture", 24), "View photo", icon("chevron", 16)),
        () => {
          photoViewer(
            row,
            async () =>
              (await api<{ photo: string }>("photo", id, { cursor: row.id }))
                .photo,
          );
        },
        "letter-photo",
      );
    }
    return postcard(postcardKey(row), (action, deck) => {
      if (activity?.open) return;
      history.pushState({ activity: true, owner, peer }, "");
      let returning = false;
      activity = openPostcard(deck, action, async () => {
        if (!history.state?.activity || !valid() || selectedPeer() !== peer)
          return true;
        if (!returning) history.back();
        returning = true;
        return false;
      });
    });
  }
  function applyChanges(changes: Change[]) {
    const next = updateLetters(rows, changes, cutoff);
    if (next.length === rows.length && next.every((row, i) => row === rows[i]))
      return;
    const follow = followsLatest();
    const top = feed.getBoundingClientRect().top;
    const retained = new Set(next.map((row) => String(row.id)));
    const anchor = follow
      ? undefined
      : [...feed.querySelectorAll<HTMLElement>(".letter")].find(
          (el) =>
            el.getBoundingClientRect().bottom > top &&
            retained.has(el.dataset.id!),
        );
    const y = anchor?.getBoundingClientRect().top;
    const stamps = changes.filter(
      (c) =>
        !c.removed &&
        rows.some(
          (r) => r.id === c.id && (r.mine !== c.mine || r.theirs !== c.theirs),
        ),
    );
    rows = next;
    if (!rows.length && more) {
      more = false;
      synced = undefined;
    }
    const parent = replies.get(peer);
    if (parent && !rows.some((m) => m.id === parent.id)) {
      replies.delete(peer);
      syncComposer();
      notify("The original message is no longer available.");
    }
    document
      .querySelectorAll<HTMLDialogElement>(".letter-dialog[data-message-id]")
      .forEach((d) => {
        if (!rows.some((m) => String(m.id) === d.dataset.messageId)) d.close();
      });
    draw();
    for (const change of stamps)
      feed
        .querySelector('[data-id="' + change.id + '"]')
        ?.classList.add("stamp-changed");
    if (follow) bottom();
    else if (anchor && y !== undefined) {
      const restored = feed.querySelector<HTMLElement>(
        '[data-id="' + anchor.dataset.id + '"]',
      );
      if (restored) feed.scrollTop += restored.getBoundingClientRect().top - y;
    }
  }
  function optionsFor(row: Letter) {
    const target = peer,
      own = row.sender === actor;
    letterMenu(
      row,
      own,
      {
        reply: () => {
          if (active(target)) {
            replies.set(target, row);
            syncComposer();
            focusComposer();
          }
        },
        update: async (action, stamp) => {
          await api(action, target, { cursor: row.id, reaction: stamp });
          if (!active(target)) return;
          if (action === "unsend")
            applyChanges([{ id: row.id, removed: true, revision: edits }]);
          if (action === "react")
            applyChanges([
              {
                id: row.id,
                removed: false,
                revision: edits,
                mine: stamp,
                theirs: row.theirs,
              },
            ]);
          void refresh();
        },
      },
      modernReactions,
    );
  }
  function draw() {
    const last = feed.scrollTop;
    const control = document.activeElement;
    const focused = control?.closest<HTMLElement>(".letter[data-id]");
    const index = focused
      ? [...focused.querySelectorAll("button")].findIndex((b) => b === control)
      : -1;
    feed.replaceChildren();
    if (more) feed.append(older);
    if (!rows.length)
      feed.append(
        h(
          "div",
          { class: "letter-empty" },
          icon(restricted ? "cardMail" : "letters", 32),
          ...(restricted
            ? [
                h("h2", null, "Send your first postcard"),
                h(
                  "p",
                  null,
                  "Choose an activity to try together. Your answers and score stay private.",
                ),
              ]
            : ["Send the first message."]),
        ),
      );
    appendLetters(0);
    feed.scrollTop = last;
    if (focused && index >= 0) {
      const replacement = feed.querySelector(
        '[data-id="' + CSS.escape(focused.dataset.id!) + '"]',
      );
      (replacement?.querySelectorAll("button")[index] ?? feed).focus({
        preventScroll: true,
      });
    }
  }
  function appendLetters(from: number) {
    for (let i = from; i < rows.length; i++) {
      const row = rows[i];
      const startDay = !i || day(row.sent) !== day(rows[i - 1].sent);
      if (startDay)
        feed.append(
          h(
            "div",
            { class: "letter-day" },
            h(
              "time",
              { dateTime: new Date(row.sent).toISOString() },
              day(row.sent) === day(Date.now()) ? "Today" : day(row.sent),
            ),
          ),
        );
      const mine = row.sender === actor;
      const grouped =
        !startDay &&
        rows[i - 1].sender === row.sender &&
        row.sent - rows[i - 1].sent < 300000;
      const node = h(
        "div",
        {
          class: "letter" + (mine ? " mine" : "") + (grouped ? " grouped" : ""),
          "data-id": row.id,
        },
        row.replyId
          ? row.reply
            ? button(
                h(
                  "span",
                  null,
                  icon("undo", 14),
                  previewLine(row.reply),
                  icon("chevron", 14),
                ),
                () => loadOlder(row.replyId!),
                "quoted-line",
                {
                  title: "Jump to original",
                  "aria-label": "Jump to original · " + previewLine(row.reply),
                },
              )
            : h(
                "div",
                { class: "quoted-line" },
                icon("undo", 14),
                "Original message unavailable",
              )
          : null,
        h(
          "div",
          { class: "letter-line" },
          content(row),
          enhanced
            ? tool("Message options", "options", () => optionsFor(row))
            : null,
        ),
        h(
          "small",
          null,
          h(
            "time",
            { title: new Date(row.sent).toLocaleString() },
            clock(row.sent),
          ),
          mine ? " · Sent" : null,
          ...[row.mine, row.theirs].map((stamp, i) =>
            stamp
              ? h(
                  "span",
                  {
                    class: "tiny-stamp",
                    "data-stamp": stamp,
                    role: "img",
                    "aria-label":
                      (i ? "Friend" : "You") +
                      " reacted with " +
                      reactions[stamp],
                    title: reactions[stamp],
                  },
                  icon(stamp, 16),
                )
              : null,
          ),
        ),
      );
      feed.append(node);
    }
  }
  // A narrower viewport can rewrap a postcard before the viewport event.
  // Remember the reader's position from the last scroll, before that reflow.
  let following = true;
  function followsLatest(resizing = false) {
    return (
      (resizing ? following : atBottom()) &&
      newest.hidden &&
      !feed.contains(document.activeElement?.closest(".letter") ?? null)
    );
  }
  function atBottom() {
    return feed.scrollHeight - feed.clientHeight - feed.scrollTop <= 32;
  }
  function markRead() {
    const end = rows.at(-1)?.id,
      id = peer,
      generation = turn;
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
    // A sender has no new receipt to write for their own outgoing messages.
    // Always acknowledge a loaded incoming row or a prior unread count.
    if (
      rows.at(-1)?.sender === actor &&
      !friends.find((f) => f.key === id)?.unread &&
      !rows.some((row) => row.id > read && row.sender !== actor)
    )
      return;
    read = end;
    void api("seen", id, { cursor: end }).catch(() => {
      if (active(id) && generation === turn && read === end) read = 0;
    });
  }
  function bottom() {
    newest.hidden = true;
    feed.scrollTop = feed.scrollHeight;
    following = true;
    markRead();
  }
  feed.addEventListener("scroll", () => {
    following = atBottom();
    markRead();
  });
  function confirmDelivery(id: string, incoming: Letter[]) {
    const draft = attempts.get(id);
    if (
      draft &&
      incoming.some((r) => r.sender === actor && r.request === draft.request)
    ) {
      attempts.delete(id);
      notify();
      syncComposer();
    }
  }
  function merge(batch: Letter[]) {
    const id = peer;
    const seen = new Set(rows.map((row) => row.id));
    const incoming = batch
      .filter((row) => {
        if (seen.has(row.id)) return false;
        seen.add(row.id);
        return true;
      })
      .sort((a, b) => a.id - b.id);
    if (!incoming.length) return;
    const stick = followsLatest();
    confirmDelivery(id, incoming);
    const offset = rows.length;
    if (offset && rows[offset - 1].id < incoming[0].id) {
      rows.push(...incoming);
      appendLetters(offset);
    } else {
      // A send receipt can precede a lower-id history page.
      rows = [...rows, ...incoming].sort((a, b) => a.id - b.id);
      draw();
    }
    if (stick) {
      if (incoming.at(-1)?.text && incoming.at(-1)?.sender !== actor)
        feed.lastElementChild?.classList.add("just-in");
      if (incoming.at(-1)?.text === null)
        feed.lastElementChild
          ?.querySelector(".letter-postcard")
          ?.classList.add("settle");
      bottom();
    } else {
      following = false;
      newest.hidden = false;
    }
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
            photo_path: row.photo_path,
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
    void loadPortraits();
    notify("Message delivery isn’t connected yet. ");
    banner.append(
      button("Check again", () => location.reload(), "letter-more"),
    );
  }
  function expire() {
    // A failed poll must not extend a quoted message's lifetime.
    if (!cutoff || !serverTime || !valid()) return;
    const now = Date.now();
    cutoff += Math.max(0, now - serverTime);
    serverTime = now;
    if (peer) applyChanges([]);
    let expired = false;
    for (const f of friends)
      if (f.last && f.last.sent <= cutoff) {
        delete f.last;
        f.unread = 0;
        expired = true;
      }
    if (expired) {
      lastInbox = "";
      renderList();
    }
  }
  async function refresh() {
    expire();
    if (loading || !valid() || document.hidden) return;
    loading = true;
    try {
      if (pendingSetup) {
        await loadContacts();
        return;
      }
      const revision = inboxRevision;
      // Only send an opaque tag advertised by this server. Always reauthorize.
      const known = /^[a-f0-9]{64}$/.test(lastInbox) ? lastInbox : undefined;
      const inboxData = await api<Inbox>("inbox", "", known ? { known } : {});
      if (inboxData.unchanged && (!known || known !== inboxData.tag))
        throw Error("Missing inbox");
      if (!inboxData.unchanged && !Array.isArray(inboxData.friends))
        throw Error("Missing friends");
      if (!valid() || revision !== inboxRevision) return;
      if (
        (actor && actor !== inboxData.actor) ||
        (cloudInbox && owner !== inboxData.actor)
      ) {
        denied();
        return;
      }
      const previousLocal = localText,
        previousHold = restricted;
      modernReactions = inboxData.features === 3;
      const v4 =
        classroomInbox && inboxData.features === 3 && inboxData.delivery === 4;
      if (v4 && inboxData.realtime) subscribe();
      else if (client && channel) {
        const stale = channel;
        channel = undefined;
        void client.removeChannel(stale);
        setPoll(3000);
      }
      const previousPaper = privatePaper;
      privatePaper = fixture && v4 && inboxData.privatePaper === true;
      nicknameGuard = v4 && inboxData.nicknameGuard === true;
      legacyText = fixture && v4 && inboxData.screenedText === true;
      holdText = classroomInbox && (!fixture || inboxData.features === 3);
      catalog = v4 && inboxData.catalog === 6;
      const permitted = inboxData.unchanged ? friends : inboxData.friends;
      selectMode(permitted.find((f) => f.key === peer));
      if (previousPaper && !privatePaper) clearPaper();
      enhanced =
        classroomInbox &&
        (inboxData.features === 2 || inboxData.features === 3);
      const oldCutoff = cutoff;
      cutoff = Math.max(cutoff, inboxData.retainedSince ?? 0);
      if (cutoff > oldCutoff) serverTime = Date.now();
      const modeChanged =
        previousLocal !== localText || previousHold !== restricted;
      if (!actor || modeChanged || previousPaper !== privatePaper)
        setComposer();
      if (modeChanged) {
        document
          .querySelector<HTMLDialogElement>(".emoji-sheet[open]")
          ?.close();
        // Keep drafts private across capability changes. Never retry against a
        // different delivery service or convert typed text into a postcard.
        for (const [id, draft] of attempts) {
          if (!draft.text) continue;
          const saved = [draft.text, id === peer ? input.value : drafts.get(id)]
            .filter(Boolean)
            .join(" ");
          if (id === peer) input.value = saved;
          else drafts.set(id, saved);
          attempts.delete(id);
        }
        if (peer) {
          syncComposer();
          draw();
        }
      }
      if (peer && cutoff) applyChanges([]);
      const initialInbox = !actor;
      actor = inboxData.actor;
      if (!cloudInbox) info.textContent = "Preview · " + inboxData.name;
      const stamp = inboxData.tag ?? JSON.stringify(inboxData.friends);
      const changed = !inboxData.unchanged && lastInbox !== stamp;
      if (changed) {
        lastInbox = stamp;
        const before = friends;
        friends = inboxData.friends;
        for (const f of friends) {
          if (!enhanced)
            f.photo_path = before.find((b) => b.key === f.key)?.photo_path;
        }
        if (profile && !friends.some((f) => f.key === profile!.id))
          profile.dialog.close();
        if (
          classroomInbox &&
          (initialInbox ||
            friends.some(
              (f) =>
                !before.some(
                  (b) => b.key === f.key && b.photo_path === f.photo_path,
                ),
            ))
        )
          void loadPortraits();
        const open = friends.find((f) => f.key === peer);
        if (open) applyAppearance(open);
        for (const key of new Set([
          ...drafts.keys(),
          ...attempts.keys(),
          ...replies.keys(),
          ...replyIds.keys(),
        ])) {
          if (!friends.some((f) => f.key === key)) {
            replies.delete(key);
            replyIds.delete(key);
            drafts.delete(key);
            attempts.delete(key);
          }
        }
        renderList();
      }
      // A v5 mode change can leave the friend list and its cache tag unchanged.
      updateInboxHint();
      if (!changed && privatePaper && peer && !paperKey) {
        const open = friends.find((f) => f.key === peer);
        if (open?.paperId) showPaper(open);
      }
      if (classroomInbox && Date.now() - photosAt > 240000)
        void loadPortraits();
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
          if (initial) {
            more = data.more;
            restoreQuote(id, data.rows);
          }
          synced = data.rows.at(-1)?.id ?? synced ?? 0;
          merge(data.rows);
          if (initial && !rows.length) draw();
          if (initial || !data.more) break;
        } while (active(id));
      }
      if (id && enhanced && !opening && active(id) && generation === turn) {
        const revision = friends.find((f) => f.key === id)?.revision ?? 0;
        if (revision > edits) {
          const result = await api<{ changes: Change[] }>("changes", id, {
            cursor: edits,
          });
          if (!active(id) || generation !== turn) return;
          applyChanges(result.changes);
          edits =
            result.changes.length < 100
              ? revision
              : result.changes.at(-1)!.revision;
        }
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
      lastInbox = "";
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
      if (wakePending && valid()) {
        wakePending = false;
        void refresh();
      }
    }
  }
  let paperKey = "";
  function clearPaper() {
    paperKey = "";
    feed.style.removeProperty("--private-background");
    feed.classList.remove("with-background");
  }
  function showPaper(f: Friend) {
    const key = privatePaper && f.paperId ? f.key + "/" + f.paperId : "";
    if (key === paperKey) return;
    clearPaper();
    if (!key) return;
    paperKey = key;
    void api<{ id?: string; image?: string }>("paper", f.key)
      .then((result) => {
        if (!active(f.key) || paperKey !== key || !privatePaper) return;
        if (
          result.id !== f.paperId ||
          !result.image ||
          !/^[a-zA-Z0-9+/]+=*$/.test(result.image)
        ) {
          clearPaper();
          return;
        }
        feed.style.setProperty(
          "--private-background",
          'url("data:image/webp;base64,' + result.image + '")',
        );
        feed.classList.add("with-background");
      })
      .catch(() => {
        if (paperKey === key) clearPaper();
      });
  }
  function applyAppearance(f: Friend) {
    const label = f.nickname || f.name;
    thread.dataset.paper = f.theme || "meadow";
    showPaper(f);
    const name = thread.querySelector<HTMLElement>(".contact-name");
    if (name && name.textContent !== label) {
      name.textContent = label;
      thread.querySelector("h2")?.setAttribute("aria-label", label);
    }
  }

  function backgroundSettings(f: Friend) {
    const input = h("input", {
      type: "file",
      accept: imageInputAccept,
      "aria-label": "Choose a private background",
      hidden: true,
    });
    const message = h("p", { role: "status" });
    const current = () => friends.find((friend) => friend.key === f.key);
    let busy = false;
    const choose = button(
      "Choose background",
      () => input.click(),
      "button outline",
    );
    const remove = button(
      "Remove background",
      () => change(),
      "button outline",
      { hidden: !f.paperId },
    );
    async function change(file?: File) {
      if (busy || !active(f.key) || !privatePaper) return;
      busy = true;
      const previous = current()?.paperId;
      const request = crypto.randomUUID();
      message.textContent = file
        ? "Checking photo safety…"
        : "Removing background…";
      choose.disabled = remove.disabled = true;
      try {
        if (file) {
          const prepared = await prepareImage(file, "message", life.signal);
          if (!active(f.key) || !privatePaper || !input.isConnected) return;
          const receipt = await api<{ id: string }>("screen", f.key, {
            kind: "background",
            request,
            previous,
            image: prepared.preview.split(",")[1],
          });
          if (receipt.id !== request) throw Error("Missing receipt");
        } else await api("clear_paper", f.key);
        const contact = current();
        if (!contact || !active(f.key)) return;
        inboxRevision++;
        lastInbox = "";
        contact.paperId = file ? request : null;
        showPaper(contact);
        remove.hidden = !file;
        message.textContent = file
          ? "Approved. Only you see this background."
          : "Background removed.";
      } catch (error) {
        message.textContent =
          error instanceof DeliveryIssue
            ? error.message
            : "Couldn’t confirm the change. Check the picture and connection, then retry.";
      } finally {
        busy = false;
        choose.disabled = remove.disabled = false;
      }
    }
    input.addEventListener("change", () => {
      const file = input.files?.[0];
      input.value = "";
      if (file) void change(file);
    });
    return h(
      "section",
      { class: "private-appearance" },
      h("strong", null, "Private background"),
      h(
        "p",
        null,
        "Choose nature or science without faces or names. OpenAI checks it first. Only your side of this chat uses it for up to 30 days.",
      ),
      h("div", null, input, choose, remove),
      message,
    );
  }
  function appearance(f: Friend, inProfile = false) {
    const nickname = h("input", {
      type: "text",
      value: f.nickname || "",
      maxLength: 32,
      autocomplete: "off",
      placeholder: f.name,
      enterKeyHint: "done",
    });
    const defaultTheme = catalog ? "default" : "meadow";
    const theme = h(
      "select",
      { "aria-label": "Chat theme" },
      ...(catalog
        ? ["Default", "Meadow", "Aurora", "Sunset", "Observatory", "Tide Pool"]
        : ["Meadow", "Aurora", "Sunset"]
      ).map((label) =>
        h("option", { value: label.toLowerCase().replace(" ", "") }, label),
      ),
    );
    theme.value = f.theme || defaultTheme;
    const example = h(
      "div",
      {
        class: "theme-sample",
        "data-paper": theme.value,
        role: "group",
        "aria-label": "Chat theme preview",
      },
      h("span", null, "Kumusta?"),
      h("span", null, "Ready na!"),
    );
    theme.addEventListener("change", () => {
      example.dataset.paper = theme.value;
    });
    const status = h("p", { role: "status" });
    const save = button(
      "Save for me",
      async () => {
        const latest = friends.find((friend) => friend.key === f.key);
        if (!valid() || !latest) return;
        const value = nickname.value.trim();
        const paper = theme.value;
        status.textContent = "Saving…";
        nickname.disabled = theme.disabled = reset.disabled = true;
        try {
          if (nicknameGuard && value && value !== latest.nickname) {
            status.textContent = "Checking nickname…";
            await api("screen", f.key, {
              kind: "nickname",
              text: value,
              theme: paper,
              request: crypto.randomUUID(),
            });
          } else {
            const receipt = await api<{ ok: boolean }>("customize", f.key, {
              nickname: value,
              theme: paper,
            });
            if (!receipt?.ok) throw Error("Missing confirmation");
          }
          if (!valid()) return;
          const current = friends.find((friend) => friend.key === f.key);
          if (!current) return;
          inboxRevision++;
          lastInbox = "";
          current.nickname = value;
          current.theme = paper;
          // The inbox avatar also opens this panel, even while another
          // conversation is selected. Never restyle the wrong thread.
          if (active(current.key)) applyAppearance(current);
          renderList();
          nickname.value = value;
          status.textContent = "Saved for you in this chat.";
        } catch (error) {
          status.textContent =
            error instanceof DeliveryIssue
              ? error.message
              : "Couldn’t save. Check your connection and try again.";
        } finally {
          nickname.disabled = theme.disabled = reset.disabled = false;
        }
      },
      "letter-main",
    );
    const reset = button(
      "Reset",
      () => {
        nickname.value = "";
        example.dataset.paper = theme.value = defaultTheme;
        status.textContent =
          "Choose Save for me to restore the original name and theme.";
      },
      "button outline",
    );
    const section = h(
      inProfile ? "section" : "details",
      { class: "private-appearance", "aria-label": "Chat personalization" },
      inProfile
        ? h(
            "small",
            { class: "friend-sharing" },
            icon("lock", 16),
            "Only you see these chat settings.",
          )
        : [
            h(
              "summary",
              null,
              catalog ? "Customize chat" : "Nickname and theme",
            ),
            h(
              "p",
              null,
              "Only you see these choices in this conversation. Your friend’s profile stays the same.",
            ),
          ],
      h(
        "div",
        { class: "chat-fields" },
        h("label", null, "Private nickname", nickname),
        h("label", null, "Chat theme", theme),
      ),
      example,
      h("div", { class: "chat-save" }, save, reset),
      status,
    );
    section.addEventListener("input", () => {
      status.textContent = "";
    });
    nickname.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.isComposing) {
        e.preventDefault();
        save.click();
      }
    });
    return section;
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
          clock(r.sent) + " · " + previewLine(r).slice(0, 45),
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
        modernReactions && f.nickname
          ? h("strong", null, "Science friend · " + f.name)
          : null,
        modernReactions ? appearance(f) : null,
        privatePaper ? backgroundSettings(f) : null,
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
    if (peer) {
      leaveDraft(peer);
    }
    inboxY = list.scrollTop;
    if (push)
      (peer ? history.replaceState : history.pushState).call(
        history,
        { owner, peer: f.key },
        "",
      );
    peer = f.key;
    selectMode(f);
    setComposer();
    edits = f.revision ?? 0;
    const generation = ++turn;
    synced = undefined;
    opening = true;
    rows = [];
    more = false;
    read = 0;
    const id = peer;
    notify();
    root.classList.add("in-thread");
    const title = h(
      "h2",
      { tabIndex: -1, "aria-label": f.name },
      classroomInbox
        ? button(
            h(
              "span",
              null,
              portrait(f),
              h(
                "span",
                { class: "contact-label" },
                h("strong", { class: "contact-name" }, f.name),
                h("small", null, "View profile", icon("chevron", 14)),
              ),
            ),
            () => showProfile(f),
            "thread-profile",
            { "aria-haspopup": "dialog" },
          )
        : f.name,
    );
    thread.replaceChildren(
      h(
        "div",
        { class: "letter-head" },
        tool("Back to inbox", "returnArrow", () =>
          selectedPeer() ? history.back() : back(),
        ),
        classroomInbox
          ? title
          : h(
              "div",
              null,
              title,
              h(
                "small",
                null,
                cloudInbox
                  ? "Private · Test accounts"
                  : "Fictional friend · Preview",
              ),
            ),
        tool("Conversation settings", "options", safety),
      ),
      feed,
      newest,
      pending,
      quote,
      notice,
      composer,
    );
    applyAppearance(f);
    title.focus({ preventScroll: true });
    feed.replaceChildren("Loading messages…");
    newest.hidden = true;
    input.value = drafts.get(peer) ?? "";
    syncComposer();
    renderList();
    try {
      const data = await api<HistoryPage>("history", id);
      if (!active(id) || generation !== turn) return;
      confirmDelivery(id, data.rows);
      synced = data.rows.at(-1)?.id ?? 0;
      more = data.more;
      rows = [
        ...data.rows,
        ...rows.filter((r) => !data.rows.some((d) => d.id === r.id)),
      ];
      restoreQuote(id, data.rows);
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
    const follow = followsLatest(true);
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
      if (profile?.dialog.open) {
        profile.dialog.close();
        return;
      }
      document
        .querySelectorAll<HTMLDialogElement>(".letter-dialog[open]")
        .forEach((d) => d.close());
      if (activity?.open) {
        activity.close();
        return;
      }
      const chosen = friends.find((f) => f.key === selectedPeer());
      if (chosen) void openFriend(chosen, false);
      else if (peer) back();
    },
    options,
  );
  window.addEventListener("online", wake, options);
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
    if (!pendingSetup) setPoll(cloudInbox ? 3000 : 1600);
  });
  return root;
}

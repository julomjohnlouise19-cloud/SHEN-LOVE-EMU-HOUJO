import { h, button, modal } from "./dom";
import { activitySound } from "./activity-audio";
import { icon } from "./svg";
import { currentUser } from "../store";
import { testInboxAvailable } from "../store/community";
import { enterRoom, invitation, onlineRooms } from "../store/room";
import {
  games,
  gameRounds,
  type Game,
  type Packet,
  type RoomEvent,
} from "../core/study-room";

export function studyRoom() {
  const owner = currentUser()!.id;
  const body = h("div", { class: "room-body" });
  const { dialog } = modal(
    testInboxAvailable() ? "Partner games" : "Classmate chat & games",
    [body],
  );
  dialog.classList.add("study-dialog", "room-dialog");
  const online = onlineRooms();
  let leave = () => {};
  dialog.addEventListener("close", () => leave(), { once: true });
  function lobby(reason = "") {
    const field = h("input", {
      "aria-label": "Room code",
      maxlength: 32,
      autocomplete: "off",
      placeholder: "Paste a room code",
      autocapitalize: "none",
      spellcheck: "false",
      required: true,
    });
    const error = h("p", { role: "alert", class: "room-error" }, reason);
    body.replaceChildren(
      h(
        "div",
        { class: "room-intro" },
        icon("classmates", 40),
        h("h3", null, "Study with a partner"),
        h(
          "p",
          null,
          online
            ? "Create a room and share its code privately with one classmate. You both need to be online."
            : "This device only. Open another tab in this browser to join. Sign in on the live site to study across devices.",
        ),
      ),
      h(
        "p",
        { class: "tool-intro" },
        "Anyone with your code can join. Check who you’re sharing with. Messages disappear when you leave.",
      ),
      button(
        h("span", null, icon("plus", 18), "Create room"),
        () => connect(invitation(), true),
        "button primary full",
      ),
      h(
        "form",
        {
          class: "message-form",
          onSubmit: (e: SubmitEvent) => {
            e.preventDefault();
            if (!/^[A-Za-z0-9_-]{22}$/.test(field.value.trim())) {
              error.textContent = "Enter all 22 characters of the invitation.";
              field.focus();
              return;
            }
            void connect(field.value.trim(), false);
          },
        },
        field,
        button("Join room", () => {}, "button outline", { type: "submit" }),
      ),
      error,
    );
  }
  async function connect(code: string, host: boolean) {
    const stop = new AbortController();
    let send: Awaited<ReturnType<typeof enterRoom>> | undefined;
    let partner = "",
      lastSeen = Date.now(),
      timer = 0;
    leave = () => {
      window.clearInterval(timer);
      if (send && partner && !stop.signal.aborted) {
        void send({ type: "leave" })
          .catch(() => {})
          .finally(() => stop.abort());
      } else stop.abort();
    };
    function disconnect(reason = "") {
      if (stop.signal.aborted || !dialog.open) return;
      stop.abort();
      clearInterval(timer);
      lobby(reason);
    }
    const exit = button(
      "Leave room",
      () => {
        leave();
        lobby();
      },
      "text-button",
    );
    body.replaceChildren(h("p", { role: "status" }, "Connecting…"), exit);
    const status = h(
      "strong",
      { role: "status" },
      host ? "Waiting for a classmate…" : "Looking for your partner…",
    );
    const codeText = h("code", null, code);
    const copy = button(
      "Copy code",
      async () => {
        try {
          await navigator.clipboard.writeText(code);
          copy.textContent = "Copied";
        } catch {
          const range = document.createRange();
          range.selectNodeContents(codeText);
          window.getSelection()?.removeAllRanges();
          window.getSelection()?.addRange(range);
          copy.textContent = "Select and copy";
        }
      },
      "button outline",
    );
    const invite = h("div", { class: "room-code" }, codeText, copy);
    const messages = h("div", {
      class: "discussion",
      role: "log",
      tabindex: 0,
      "aria-label": "Room messages",
    });
    const field = h("input", {
      "aria-label": "Message your classmate",
      autocomplete: "off",
      maxlength: 500,
      placeholder: "Share a science idea…",
      disabled: true,
    });
    const post = button(icon("arrowup", 20), () => {}, "button primary", {
      type: "submit",
      "aria-label": "Send message",
      disabled: true,
    });
    const game = h("div", { class: "pair-game" });
    let match = "",
      mode: Game = "terms",
      rounds: ReturnType<typeof gameRounds> = [],
      score = 0,
      turn = 0,
      otherScore = 0,
      otherTurn = 0;
    const scores = h("div", { class: "pair-score", role: "status" });
    const board = h("div", { class: "pair-board" });
    function bubble(mine: boolean, text: string) {
      messages.append(
        h(
          "div",
          { class: "bubble" + (mine ? " mine" : "") },
          h("small", null, mine ? "You" : "Classmate"),
          h("p", null, text),
        ),
      );
      if (messages.childElementCount > 80) messages.firstElementChild?.remove();
      messages.scrollTop = messages.scrollHeight;
      if (!mine) void activitySound("flip");
    }
    async function push(message: RoomEvent) {
      if (!send || stop.signal.aborted) return false;
      try {
        await send(message);
        return !stop.signal.aborted;
      } catch {
        disconnect("Your room disconnected. Create a new code to reconnect.");
        return false;
      }
    }
    function chooseGame() {
      return host
        ? h(
            "div",
            { class: "ask-topics" },
            ...(["terms", "letters"] as const).map((choice) =>
              button(
                games[choice],
                async () => {
                  if (match && (turn < 5 || otherTurn < 5)) return;
                  const id = crypto.randomUUID();
                  if (await push({ type: "play", match: id, game: choice }))
                    start(id, choice);
                },
                "button outline",
              ),
            ),
          )
        : h(
            "p",
            { class: "tool-intro" },
            "Your partner can start a Definition duel or Science scramble.",
          );
    }
    function start(id: string, choice: Game) {
      match = id;
      mode = choice;
      rounds = gameRounds(id, mode);
      turn = score = otherTurn = otherScore = 0;
      game.replaceChildren(scores, board);
      update();
      question();
    }
    function update() {
      scores.textContent =
        games[mode] + " · You " + score + "/5 · Partner " + otherScore + "/5";
      if (turn === 5 && otherTurn === 5) {
        board.replaceChildren(
          h(
            "h3",
            null,
            score === otherScore
              ? "A tie!"
              : score > otherScore
                ? "You won!"
                : "Your partner won!",
          ),
          chooseGame(),
        );
        void activitySound("complete");
      }
    }
    function question() {
      const r = rounds[turn];
      if (!r) {
        board.replaceChildren(
          h("p", null, "Waiting for your partner to finish…"),
        );
        update();
        return;
      }
      let answered = false;
      const answers = h("div", { class: "pair-choices" });
      const solve = async (text: string) => {
        if (answered || !text.trim()) return;
        answered = true;
        const correct = text.trim().toLowerCase() === r.answer.toLowerCase();
        if (correct) score++;
        turn++;
        const n = turn;
        const active = match;
        void activitySound(correct ? "correct" : "wrong");
        answers.replaceChildren(
          h(
            "p",
            { role: "status" },
            (correct ? "Correct! " : "The answer is ") + r.answer + ".",
          ),
          button(
            n === 5 ? "See scores" : "Next question",
            question,
            "button outline",
          ),
        );
        if (
          (await push({ type: "score", match: active, score, answered: n })) &&
          match === active
        )
          update();
      };
      if (mode === "terms")
        answers.append(
          ...r.options.map((term) =>
            button(term, () => solve(term), "button outline"),
          ),
        );
      else {
        const guess = h("input", {
          "aria-label": "Unscramble the term",
          required: true,
          autocomplete: "off",
          maxlength: 20,
          placeholder: "Your answer",
        });
        answers.append(
          h("strong", { class: "scramble" }, r.puzzle),
          h(
            "form",
            {
              class: "message-form",
              onSubmit: (e: SubmitEvent) => {
                e.preventDefault();
                void solve(guess.value);
              },
            },
            guess,
            button("Check", () => {}, "button outline", { type: "submit" }),
          ),
        );
      }
      board.replaceChildren(
        h("p", null, turn + 1 + " of 5 · " + r.clue),
        answers,
      );
    }
    function receive({ from, message: m }: Packet) {
      if (stop.signal.aborted || !dialog.open || currentUser()?.id !== owner)
        return;
      if (!partner) {
        if (host ? m.type !== "hello" : m.type !== "ready") return;
        partner = from;
        status.textContent = "Partner connected";
        invite.remove();
        field.disabled = false;
        post.disabled = false;
        game.replaceChildren(chooseGame());
        void activitySound("hint");
      }
      if (partner !== from) return;
      lastSeen = Date.now();
      if (m.type === "hello" && host) void push({ type: "ready" });
      if (m.type === "chat") bubble(false, m.text);
      if (m.type === "leave") disconnect("Your partner left the room.");
      if (
        m.type === "play" &&
        !host &&
        (!match || (turn === 5 && otherTurn === 5))
      )
        start(m.match, m.game);
      if (m.type === "score" && m.match === match && m.answered > otherTurn) {
        otherTurn = m.answered;
        otherScore = m.score;
        update();
      }
    }
    try {
      send = await enterRoom(
        code,
        owner,
        online,
        stop.signal,
        receive,
        disconnect,
      );
      if (stop.signal.aborted) return;
      body.replaceChildren(
        h("div", { class: "room-line" }, status, exit),
        invite,
        game,
        messages,
        h(
          "form",
          {
            class: "message-form",
            onSubmit: async (e: SubmitEvent) => {
              e.preventDefault();
              const text = field.value.trim();
              if (!text || !partner || post.disabled) return;
              post.disabled = true;
              if (await push({ type: "chat", text })) {
                bubble(true, text);
                if (field.value.trim() === text) field.value = "";
              }
              post.disabled = false;
              field.focus();
            },
          },
          field,
          post,
        ),
      );
      timer = window.setInterval(() => {
        if (!dialog.open || currentUser()?.id !== owner) {
          leave();
          return;
        }
        if (partner && Date.now() - lastSeen > 75000)
          disconnect("Your partner disconnected.");
        else if (partner) void push({ type: "ping" });
        else if (!host && Date.now() - lastSeen > 25000)
          disconnect("No open room found. Check the code with your partner.");
        else if (!host) void push({ type: "hello" });
      }, 5000);
      if (!host) void push({ type: "hello" });
    } catch (e) {
      disconnect(e instanceof Error ? e.message : "Couldn’t open this room.");
    }
  }
  lobby();
}

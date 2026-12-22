import { it, expect, describe } from "vitest";
import {
  classroomOrigin,
  inboxBuild,
  isInboxTester,
} from "../src/core/cloud-config";
import { helpTopic, helpArticle } from "../src/core/lab-guide";
import { jerryConversation } from "../src/core/jerry";
import { findAnswer } from "../src/core/tutor";
import { decks } from "../src/data/catalog";
import { respectful, previewLine, updateLetters } from "../src/core/messages";
import { validPage } from "../src/core/notebooks";
import { initialState } from "../src/store/seed";
import { applyResult, execute } from "../src/core/commands";
import { seededRng } from "../src/core/random";
import type { Command } from "../src/core/types";

it("uses the classroom endpoint on the school origin regardless of rehearsal flags", () => {
  const school = { enabled: true, url: classroomOrigin, publishableKey: "" };
  const fixture = { ...school, url: "https://cozy-backend-test.supabase.co" };
  for (const mode of [undefined, "test", "preview", "classroom"]) {
    expect(inboxBuild(school, mode)).toBe("classroom");
    expect(inboxBuild({ ...school, enabled: false }, mode)).toBe("none");
  }
  expect(inboxBuild(fixture)).toBe("test");
  expect(inboxBuild(fixture, "classroom")).toBe("classroom");
});

it("limits private inbox entry to the signed-in test account on a separate service", () => {
  const testProject = "https://cozy-backend-test.supabase.co";
  const user = {
    id: "mika",
    role: "student",
    username: "student1@example.test",
  };
  for (const username of [
    "student1@example.test",
    "student2@example.test",
    "noel@example.test",
  ])
    expect(isInboxTester(testProject, user.id, { ...user, username })).toBe(
      true,
    );
  expect(isInboxTester(classroomOrigin, user.id, user)).toBe(false);
  expect(isInboxTester(testProject, "different", user)).toBe(false);
  expect(isInboxTester(testProject, undefined)).toBe(false);
  expect(isInboxTester(testProject, "guest", { ...user, id: "guest" })).toBe(
    false,
  );
  expect(isInboxTester(testProject, user.id, { ...user, role: "admin" })).toBe(
    false,
  );
  for (const username of [
    "student1@gmail.com",
    "stranger@example.test",
    "noel@example.test.org",
  ])
    expect(isInboxTester(testProject, user.id, { ...user, username })).toBe(
      false,
    );
});

describe("JERRY", () => {
  it("explains the inbox only where it is available and keeps games separate", () => {
    const state = initialState("", "", 0);
    const user = { ...state.users[0], id: "student" };
    const guide = (key: "messages" | "duel", available: boolean) =>
      helpArticle(key, user, state, "2026-01-01", true, available);
    expect(guide("messages", true).target).toBe("/messages");
    expect(guide("messages", true).body).toMatch(/Add postcard/);
    expect(guide("messages", true).body).not.toMatch(/room|code/i);
    expect(guide("duel", true).target).toBe("/messages");
    expect(guide("messages", false).target).toBe("/friends");
    expect(guide("messages", false).body).toMatch(/limited/);
    expect(guide("messages", false).body).not.toMatch(/Chat & games/);
    const guest = { ...user, id: "guest" };
    expect(
      helpArticle("messages", guest, state, "2026-01-01", true, false, true),
    ).toMatchObject({
      target: "account",
      body: expect.stringContaining("verified student account"),
    });
    expect(
      helpArticle("messages", guest, state, "2026-01-01", true),
    ).toMatchObject({
      target: "account",
      body: expect.stringContaining("Sign in"),
    });
    expect(
      helpArticle("messages", guest, state, "2026-01-01", false),
    ).toMatchObject({
      target: "/island",
      body: expect.stringContaining("Science Island"),
    });
  });
  it("answers introductions in his own voice and leaves other questions intact", () => {
    for (const [question, expected] of Object.entries({
      "Hey, Jerry! What's your name?": /My name is JERRY/,
      "What’s ur name": /My name is JERRY/,
      "Can you tell me your name please?": /My name is JERRY/,
      "Who are you?": /JERRY.*axolotl/,
      "Tell me about yourself.": /goggles/,
      "How old are you?": /birthday/,
      "Are you real?": /digital/,
      "What animal are you?": /salamander/,
      "What can you do?": /quiz/,
      "Where do you live?": /Cozy Science Lab/,
      "What’s your favorite subject?": /biology/,
      "How are you today?": /Goggles/,
      "thank you, Jerry": /welcome/,
      "Goodbye!": /next time/,
    }))
      expect(jerryConversation(question), question).toMatchObject({
        answer: expect.stringMatching(expected),
      });
    expect(jerryConversation("Tell me more", true)).toMatchObject({
      answer: expect.stringMatching(/gills/),
    });
    for (const query of [
      "How do I change my name?",
      "Who made JERRY?",
      "Explain photosynthesis",
      "Find the force on 2 kg at 3 m/s²",
      "Tell me more",
      "Quiz me",
    ])
      expect(jerryConversation("Hi Jerry, " + query)).toEqual({ query });
  });
  it("explains every lesson even when its name overlaps a website control", () => {
    for (const deck of decks) {
      const question = "Explain " + deck.name;
      expect(helpTopic(question, "display"), question).toBeUndefined();
      expect(findAnswer(question)?.deckId, question).toBe(deck.id);
    }
  });
  it("recognizes website tasks without confusing other tools that share a verb", () => {
    for (const [input, key] of Object.entries({
      "How do I sign up?": "signup",
      "My Gmail code never arrived": "signup",
      "How can I resend my code?": "signup",
      "Who are you?": "assistant",
      "How do I sign in?": "login",
      "Can I try as a guest?": "guest",
      "How do I change my password?": "password",
      "Where is my profile?": "profile",
      "Who sees my profile photo?": "photosafe",
      "How do I turn off animations?": "display",
      "How do I turn off sound?": "sound",
      "How do I format my notes?": "format",
      "Can I play offline?": "offline",
      "Where do I find the lesson videos?": "videos",
      "How do I use the study timer?": "focus",
      "How do I download the handbooks?": "documents",
      "Can you show me the periodic table?": "periodic",
      "How do I find science illustrations?": "illustrations",
      "What are the branches?": "count",
      "How do I get a new badge?": "achievements",
      "What are my learning streaks?": "goal",
      "How do daily quests work?": "quests",
      "How do I create a room?": "chat",
      "How do I chat?": "messages",
      "How do I message a friend?": "messages",
      "Can I share a Cells postcard?": "messages",
      "How do I open Partner games?": "duel",
      "How do I send feedback?": "feedback",
      "Where do I see class reports?": "reports",
      "Who can edit the question bank?": "content",
      "How can I open Stock & pricing?": "stock",
      "How do I change the classroom timezone?": "rules",
      "Where do I see the suggestion inbox?": "inbox",
      "Where is the claims desk?": "claims",
      "How do I refresh the website?": "refresh",
    }))
      expect(helpTopic(input), input).toBe(key);
  });
  it("distinguishes navigation from lesson questions and keeps topic context", () => {
    for (const [input, key] of Object.entries({
      "How do I create a notebook?": "notebook",
      "How do I change my profile picture?": "photo",
      "How can I upload a photo to my notes?": "image",
      "Where is my notebok?": "notebook",
      "How do I level up?": "progress",
      "How can I earn credits?": "rewards",
      "Can I play with my classmates?": "duel",
      "How many science decks are there?": "count",
      "Who made this website?": "creators",
      "What should I review?": "review",
      "Website tour": "tour",
      "What is this website about?": "welcome",
      "Study plan": "plan",
    }))
      expect(helpTopic(input), input).toBe(key);
    expect(helpTopic("Where is it?", "spin")).toBe("spin");
    expect(helpTopic("Find the force on 2 kg at 3 m/s²")).toBeUndefined();
    expect(helpTopic("Why is Earth round?")).toBeUndefined();
    expect(findAnswer("Explain gravity")?.deckId).toBe("physics.forces");
    expect(findAnswer("Quiz me", "life.photosynthesis")?.answer).toMatch(
      /Carbon dioxide/,
    );
    expect(
      findAnswer("What is my speed over 240 m in 12 s?")?.response,
    ).toContain("20 m/s");
    expect(findAnswer("Find current for 9 V and 3 ohms")?.response).toContain(
      "3 A",
    );
    expect(findAnswer("nonsensical blorbmagic")).toBeUndefined();
  });
  it("uses only the current learner's practice and handles guest access", () => {
    const state = initialState("", "", 0);
    const owner = state.users.find((u) => u.id === "guest")!;
    const today = "2026-12-16";
    const teacher = { ...owner, id: "teacher", role: "admin" as const };
    expect(helpArticle("reports", teacher, state, today, true).target).toBe(
      "/teacher/reports",
    );
    expect(
      helpArticle("reports", { ...owner, id: "student" }, state, today, true)
        .target,
    ).toBe("/records");
    expect(helpArticle("reports", owner, state, today, true).target).toBe(
      "calendar",
    );
    expect(helpArticle("reports", undefined, state, today, true).target).toBe(
      "account",
    );
    expect(helpArticle("quests", owner, state, today, true).body).toContain(
      "0 of 8",
    );
    owner.review = [
      { box: 1, due: today, deckId: "life.cells", questionId: "x" },
    ];
    expect(helpArticle("plan", owner, state, today, true).target).toBe(
      "/review",
    );
    expect(helpArticle("review", owner, state, today, true).body).toContain(
      "Cells",
    );
    expect(helpArticle("teacher", owner, state, today, true).target).toBe(
      "/suggestions",
    );
    expect(helpArticle("records", owner, state, today, true).target).toBe(
      "calendar",
    );
  });
});
it("validates rich content, preserves original text notes and rejects stale writes", () => {
  expect(
    validPage([
      { insert: { image: "https://tracker.invalid" } },
      { insert: "\n" },
    ]),
  ).toBe(false);
  expect(
    validPage([{ insert: "hello\n", attributes: { background: "url(x)" } }]),
  ).toBe(false);
  expect(
    validPage([
      { insert: "hello\n", attributes: { bold: true, align: "center" } },
    ]),
  ).toBe(true);
  let state = initialState("", "", 0);
  const ctx = {
    clock: { now: () => 0 },
    rng: seededRng(2),
    rules: state.rules,
  };
  function send(c: Command) {
    state = applyResult(
      state,
      "guest",
      c,
      execute(state, "guest", c, ctx),
      ctx,
    );
  }
  send({ type: "SaveNote", title: "Cells", text: "Cell wall", topic: "" });
  send({ type: "SaveNotebook", name: "Biology" });
  expect(() => send({ type: "SaveNotebook", name: "biology" })).toThrow();
  const user = state.users.find((u) => u.id === "guest")!;
  const note = user.notes[0];
  const change = {
    type: "SaveNote" as const,
    ...note,
    notebookId: user.notebooks![1].id,
    expectedRevision: note.revision,
    content: [{ insert: "Revised\n" }],
  };
  send(change);
  expect(() => send(change)).toThrow(/another tab/);
  expect(state.users.find((u) => u.id === "guest")?.notes[0].text).toBe(
    "Revised",
  );
});
it("a repeated page creation cannot duplicate or overwrite an existing note", () => {
  const state = initialState("hash", "salt", 0);
  const ctx = {
    clock: { now: () => 10 },
    rng: seededRng(2),
    rules: state.rules,
  };
  const save = {
    type: "SaveNote" as const,
    title: "Rice roots",
    text: "Root hairs absorb water.",
    topic: "Cells",
    createId: "note-10000000-0000-4000-8000-000000000001",
    expectedRevision: 0,
  };
  const first = execute(state, "guest", save, ctx);
  const next = applyResult(state, "guest", save, first, ctx);
  expect(() => execute(next, "guest", save, ctx)).toThrow(/already exists/);
  expect(() =>
    execute(next, "guest", { ...save, text: "Different" }, ctx),
  ).toThrow(/already exists/);
  expect(next.users.find((u) => u.id === "guest")?.notes).toMatchObject([
    { id: save.createId, title: save.title, text: save.text },
  ]);
});
it("filters harmful and disguised terms without hiding science words", () => {
  for (const text of [
    "G@GO!",
    "b0bo",
    "g.a.g.o",
    "N1GG4",
    "n i g g e r",
    "putaNg ina",
    "fuCk",
    "TANGA",
    "Ｂｉｔｃｈ",
    "sh\u200bit",
  ]) {
    expect(respectful(text), text).toBe(false);
    expect(previewLine({ text })).toBe("Message hidden by filter");
  }
  for (const text of [
    "Glass and mass",
    "My class",
    "Organisms in Nigeria",
    "The assistant studies a grasshopper.",
    "Saan ang batangas?",
    "Try the solar system postcard!",
  ])
    expect(respectful(text), text).toBe(true);
});
it("removes both the expired item and its quoted text without deleting a newer reply", () => {
  const original = {
    id: 3,
    text: "Oxygen",
    sender: "one",
    request: "a",
    sent: 50,
  };
  const followup = {
    id: 4,
    text: "Correct!",
    sender: "two",
    request: "b",
    sent: 70,
    replyId: 3,
    reply: original,
  };
  for (const rows of [
    updateLetters([original, followup], [], 51),
    updateLetters(
      [original, followup],
      [{ id: 3, revision: 1, removed: true }],
      0,
    ),
  ])
    expect(rows).toEqual([{ ...followup, reply: null }]);
});

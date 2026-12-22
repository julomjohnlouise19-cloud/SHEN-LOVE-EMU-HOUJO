import AxeBuilder from "@axe-core/playwright";
import { type Page } from "@playwright/test";
import { test, expect, exploreAsGuest } from "./fixtures";
import { banner } from "./profile-design-helpers";

const press = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).click();
async function check(page: Page, selector: string) {
  const violations = (
    await new AxeBuilder({ page })
      .include(selector)
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze()
  ).violations;
  expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual(
    [],
  );
  const fits = await page
    .locator(selector)
    .evaluate((el) => el.scrollWidth <= el.clientWidth + 1);
  expect(fits).toBe(true);
}

test("notebooks, rich pages, pictures and autosave survive reload and show up in search", async ({
  page,
}) => {
  await exploreAsGuest(page, "/#/notebook");
  await press(page, "New notebook");
  await page.getByLabel("Notebook name").fill("My physics");
  await press(page, "Create notebook");
  await press(page, "Rename notebook");
  await page.getByLabel("Notebook name").fill("Light experiments");
  await press(page, "Save name");
  await expect(
    page.getByRole("heading", { name: "Light experiments" }),
  ).toBeVisible();
  await press(page, "A fresh little page");
  const title = page.getByLabel("Give your thought a title"),
    text = page.getByLabel("Your science note");
  await title.fill("Prism results");
  await text.fill("White light separates into colors.");
  await text.press("Control+a");
  for (const key of ["Bold", "Italic", "Underline"]) await press(page, key);
  for (const [name, label] of [
    ["Font", "Fredoka"],
    ["Text size", "24"],
    ["Text color", "Ocean"],
    ["Highlight", "Lemon"],
    ["Text alignment", "Center"],
  ])
    await page.getByLabel(name, { exact: true }).selectOption({ label });
  await text.press("End");
  await page
    .getByLabel("Upload notebook image")
    .setInputFiles(await banner(page));
  await expect(text.locator("img")).toBeVisible();
  await expect(page.locator(".writer-status")).toContainText(
    "Saved in this browser",
  );
  await check(page, ".writer");
  await page.reload();
  await press(page, "Edit");
  await expect(text.locator("strong")).toHaveText(
    "White light separates into colors.",
  );
  await expect(text.locator("em")).toBeVisible();
  await expect(text.locator("u")).toBeVisible();
  await expect(text.locator(".ql-font-fredoka").first()).toHaveCSS(
    "font-size",
    "24px",
  );
  await expect(text.locator(".ql-align-center")).toBeVisible();
  await expect(text.locator("img")).toBeVisible();
  await page.setViewportSize({ width: 320, height: 640 });
  await check(page, ".writer");
  await press(page, "Bulleted list");
  await expect(text.locator('li[data-list="bullet"]')).toBeVisible();
  await press(page, "Numbered list");
  await expect(text.locator('li[data-list="ordered"]')).toBeVisible();
  await press(page, "Keep this thought");
  await expect(page.locator(".writer")).toHaveCount(0);
  await page.keyboard.press("Control+k");
  await page.getByRole("dialog").getByRole("searchbox").fill("Prism results");
  await page
    .locator(".topic-result")
    .filter({ hasText: "Prism results" })
    .click();
  await expect(title).toHaveValue("Prism results");
  await expect(text.locator('li[data-list="ordered"]')).toBeVisible();
});

test("JERRY opens from any page, explains science and navigates the lab", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(globalThis, "LanguageModel", {
      configurable: true,
      value: undefined,
    }),
  );
  await exploreAsGuest(page);
  await press(page, "Ask JERRY");
  await check(page, ".assistant-dialog");
  const ask = page.getByLabel("Ask JERRY a question", { exact: true });
  await ask.fill("Explain photosynthesis");
  await ask.press("Enter");
  const log = page.getByRole("log");
  await expect(log).toContainText("chloroplasts");
  await press(page, "Show me an example");
  await expect(log).toContainText("plant at night");
  await press(page, "Quiz me");
  await expect(log.getByText("Check your answer")).toBeVisible();
  await ask.fill("Find the force on 2 kg at 3 m/s²");
  await ask.press("Enter");
  await expect(log).toContainText("6 N");
  await ask.fill("How do I insert a picture in my notes?");
  await ask.press("Enter");
  await expect(log).toContainText("Insert image");
  await ask.fill("What should I review?");
  await ask.press("Enter");
  await expect(log).toContainText("review cards");
  await log.getByRole("button", { name: "Review Box", exact: true }).click();
  await expect(page).toHaveURL(/#\/review$/);
  await press(page, "Ask JERRY");
  await page.setViewportSize({ width: 320, height: 640 });
  await check(page, ".assistant-dialog");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Control+k");
  await press(page, "Dark mode");
  await expect(page.locator("html")).toHaveAttribute("data-color-mode", "dark");
  await check(page, ".topic-dialog");
  await page.keyboard.press("Escape");
  await press(page, "Ask JERRY");
  await check(page, ".assistant-dialog");
});

test("JERRY introduces himself, keeps the lesson and shares a phone toolbar", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await exploreAsGuest(page);
  const launcher = page.getByRole("button", { name: "Ask JERRY", exact: true });
  const search = page.getByRole("button", {
    name: "Search lessons and notes",
    exact: true,
  });
  const room = page.getByRole("button", { name: "Chat & games", exact: true });
  await expect(room).toHaveCount(0);
  const [a, b] = await Promise.all(
    [launcher, search].map((el) => el.boundingBox()),
  );
  expect(a!.x + a!.width).toBeLessThanOrEqual(b!.x);
  expect(b!.x + b!.width).toBeLessThanOrEqual(320);
  await launcher.click();
  const input = page.getByLabel("Ask JERRY a question");
  const reply = page.getByRole("log").locator("article").last();
  async function ask(question: string) {
    await input.fill(question);
    await input.press("Enter");
  }
  await ask("Hi Jerry, what’s your name?");
  await expect(reply).toContainText("My name is JERRY");
  await press(page, "What’s an axolotl?");
  await expect(reply).toContainText("gills");
  await check(page, ".assistant-dialog");
  await ask("How can I change my name?");
  await expect(
    reply.getByRole("button", { name: "Open profile" }),
  ).toBeVisible();
  await ask("Jerry, explain photosynthesis");
  await expect(reply).toContainText("chloroplasts");
  await ask("Thanks!");
  await expect(reply).toContainText("welcome");
  await press(page, "Quiz me");
  await expect(reply).toContainText("Check your answer");
  await page.keyboard.press("Escape");
  await search.click();
  await expect(
    page.getByRole("dialog", { name: "Find a topic" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Create room" })).toHaveCount(
    0,
  );
});

test("JERRY opens signup and goes straight to the requested study shelf", async ({
  page,
}) => {
  await page.goto("/");
  const ask = async (question: string, action: string) => {
    await press(page, "Ask JERRY");
    const input = page.getByLabel("Ask JERRY a question");
    await input.fill(question);
    await input.press("Enter");
    await page
      .getByRole("log")
      .getByRole("button", { name: action, exact: true })
      .click();
  };
  await ask("How do I sign up?", "Create account");
  await expect(
    page.getByRole("button", { name: "Join the lab", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await press(page, "Explore as guest");
  await ask("Where can I find the periodic table?", "Periodic table");
  await expect(page.locator('[data-reading-shelf="periodic"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await ask("Where do I find the handbooks?", "PDF documents");
  await expect(
    page.locator('[data-reading-shelf="documents"]'),
  ).toHaveAttribute("aria-pressed", "true");
  await ask("What are my daily quests?", "Daily quests");
  await expect(
    page.getByRole("heading", { name: "Stay curious" }),
  ).toBeVisible();
});

test("retired partner games never open a session and guest practice stays accessible", async ({
  page,
}) => {
  await exploreAsGuest(page);
  await press(page, "Ask JERRY");
  const ask = page.getByLabel("Ask JERRY a question");
  await ask.fill("How do I open Partner games?");
  await ask.press("Enter");
  const log = page.getByRole("log");
  await expect(log).toContainText(
    "Private Messages needs a connected school account",
  );
  await log
    .getByRole("button", { name: "Science Island", exact: true })
    .click();
  await expect(page).toHaveURL(/#\/island$/);
  await expect(page.locator(".room-dialog,.room-code,.pair-game")).toHaveCount(
    0,
  );
});

test("JERRY stays at the lower left from welcome to a lesson and opens real settings", async ({
  page,
}) => {
  await page.goto("/");
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 720 });
    const launcher = page.getByRole("button", {
      name: "Ask JERRY",
      exact: true,
    });
    const bounds = (await launcher.boundingBox())!;
    expect(bounds.x).toBeLessThanOrEqual(16);
    expect(bounds.y + bounds.height).toBeGreaterThanOrEqual(696);
    await launcher.click();
    const ask = page.getByLabel("Ask JERRY a question");
    await ask.fill("What is this website about?");
    await ask.press("Enter");
    await expect(page.getByRole("log")).toContainText("Grades 7");
    await page.keyboard.press("Escape");
  }
  await press(page, "Explore as guest");
  await page.goto("/#/branch/life");
  await press(page, "Ask JERRY");
  const ask = page.getByLabel("Ask JERRY a question");
  await ask.fill("How do I edit my profile picture?");
  await ask.press("Enter");
  await page
    .getByRole("log")
    .getByRole("button", { name: "Edit profile photo" })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Your profile photo" }),
  ).toBeVisible();
});

test("returning to the notebook tab preserves the filter, results and caret", async ({
  page,
}) => {
  await exploreAsGuest(page, "/#/notebook");
  const search = page.getByRole("searchbox", { name: "Search your pages" });
  await search.fill("capillary");
  await search.press("ArrowLeft");
  const old = await search.elementHandle();
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect.poll(() => old.evaluate((el) => el.isConnected)).toBe(false);
  await expect(search).toHaveValue("capillary");
  await expect(search).toBeFocused();
  await expect(
    page.getByRole("button", { name: "Clear search" }),
  ).toBeVisible();
  await search.press("Backspace");
  await expect(search).toHaveValue("capillay");
});

test("storage failure keeps the edited page and never shows a saved check until retry commits", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await exploreAsGuest(page, "/#/notebook");
  await press(page, "A fresh little page");
  const title = page.getByLabel("Give your thought a title");
  await title.fill("Photosynthesis in aquatic plants");
  const status = page.locator(".writer-status");
  await expect(status).toContainText("Saved in this browser");
  const body = page.getByLabel("Your science note");
  await page.evaluate(() => {
    const normal = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (this === localStorage && key === "csl:state")
        throw new DOMException("Storage limit reached", "QuotaExceededError");
      return normal.call(this, key, value);
    };
    addEventListener("free-space", () => (Storage.prototype.setItem = normal), {
      once: true,
    });
  });
  await body.fill("Hydrilla releases oxygen in sunlight.");
  await expect(status).toContainText("Changes not saved");
  await page.screenshot({ path: info.outputPath("write-failed.png") });
  await expect(status.locator(".saved-check")).toBeHidden();
  await expect(
    page.getByRole("button", { name: "Download draft" }),
  ).toBeVisible();
  await page.evaluate(() => dispatchEvent(new Event("free-space")));
  await press(page, "Retry save");
  await expect(status).toContainText("Saved in this browser");
  await expect(status.locator(".saved-check")).toBeVisible();
  await press(page, "Keep this thought");
  await page.reload();
  await expect(page.locator(".lab-note")).toContainText(
    "Hydrilla releases oxygen in sunlight.",
  );
});

test("saving a separate page cannot erase an unfinished notebook recovery copy", async ({
  page,
}) => {
  await exploreAsGuest(page, "/#/notebook");
  await press(page, "A fresh little page");
  const title = page.getByLabel("Give your thought a title");
  const body = page.getByLabel("Your science note");
  await page.evaluate(() => {
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (this === localStorage && key === "csl:state")
        throw new DOMException("Storage limit reached", "QuotaExceededError");
      return set.call(this, key, value);
    };
  });
  await title.fill("Root hair cells");
  await body.fill(
    "Long extensions increase surface area for water absorption.",
  );
  await expect(page.locator(".writer-status")).toContainText(
    "Changes not saved",
  );
  await page.reload();
  const pending = page
    .locator(".recovered-note")
    .filter({ hasText: "Root hair cells" });
  await expect(pending).toBeVisible();
  await press(page, "A fresh little page");
  await title.fill("Leaf epidermis");
  await body.fill("Guard cells control stomatal openings.");
  await press(page, "Keep this thought");
  await page.reload();
  await expect(pending).toBeVisible();
  await page.screenshot({
    path: test.info().outputPath("preserved-draft.png"),
  });
  await pending.getByRole("button", { name: "Recover changes" }).click();
  await expect(body).toContainText("surface area");
  await press(page, "Keep this thought");
  await page.reload();
  await expect(page.locator(".lab-note")).toHaveCount(2);
  await expect(pending).toHaveCount(0);
});

test("a draft from the previous release is visible only to its owner and recovers once", async ({
  page,
}) => {
  await exploreAsGuest(page, "/#/notebook");
  await page.evaluate(() => {
    const draft = {
      title: "Leaf veins",
      topic: "Cells",
      notebookId: "general",
      expectedRevision: 0,
      content: [{ insert: "Xylem transports water.\n" }],
    };
    sessionStorage.setItem("csl:writing:guest", JSON.stringify(draft));
    sessionStorage.setItem(
      "csl:writing:other",
      JSON.stringify({ ...draft, title: "Private note" }),
    );
  });
  await page.reload();
  await expect(page.locator(".recovered-note")).toHaveCount(1);
  await expect(page.locator(".book-home")).not.toContainText("Private note");
  await press(page, "Recover changes");
  await expect(page.getByLabel("Your science note")).toContainText(
    "Xylem transports water.",
  );
  await press(page, "Keep this thought");
  await page.reload();
  await expect(page.locator(".lab-note")).toHaveCount(1);
  await expect(page.locator(".recovered-note")).toHaveCount(0);
  expect(
    await page.evaluate(() => sessionStorage.getItem("csl:writing:other")),
  ).toContain("Private note");
});

test("Keep survives reload while another writer holds the save lock, exactly once", async ({
  page,
}) => {
  await exploreAsGuest(page, "/#/notebook");
  await press(page, "A fresh little page");
  // Hold a real Web Lock until this document unloads. A slow CI runner can
  // otherwise leave the save waiting when the learner reloads immediately.
  await page.evaluate(
    () =>
      new Promise<void>((locked) => {
        void navigator.locks.request("csl:tx", () => {
          locked();
          return new Promise<void>(() => {});
        });
      }),
  );
  await page.getByLabel("Give your thought a title").fill("Root hair cells");
  await page
    .getByLabel("Your science note")
    .fill("More surface for absorption.");
  await press(page, "Keep this thought");
  await expect(page.locator(".writer-status")).toContainText("Saving");
  await page.reload();
  const saved = page.locator(".lab-note");
  await expect(saved).toHaveCount(1);
  await expect(saved).toContainText("More surface for absorption.");
  await expect(page.locator(".recovered-note")).toHaveCount(0);
  await page.reload();
  await expect(saved).toHaveCount(1);
  await expect(saved).toContainText("Root hair cells");
  await expect(page.locator(".recovered-note")).toHaveCount(0);
});

test("a pending save cannot overwrite a newer revision and can be kept as a copy", async ({
  page,
}) => {
  await exploreAsGuest(page, "/#/notebook");
  await press(page, "A fresh little page");
  await page.getByLabel("Give your thought a title").fill("Cell structures");
  await page
    .getByLabel("Your science note")
    .fill("Chloroplasts capture light.");
  await press(page, "Keep this thought");
  const pages = page.locator(".lab-note");
  await expect(pages).toContainText("Chloroplasts capture light.");
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem("csl:state")!);
    const note = state.users.find((u: { id: string }) => u.id === "guest")
      .notes[0];
    sessionStorage.setItem(
      "csl:writing:guest:" + crypto.randomUUID(),
      JSON.stringify({
        id: note.id,
        title: note.title,
        topic: note.topic,
        notebookId: note.notebookId,
        expectedRevision: note.revision - 1,
        content: [{ insert: "Cell walls give support.\n" }],
        pendingKeep: true,
      }),
    );
  });
  await page.reload();
  await expect(pages).toHaveCount(1);
  await expect(pages).toContainText("Chloroplasts capture light.");
  await press(page, "Recover changes");
  await expect(page.locator(".writer-error")).toContainText("another tab");
  await press(page, "Save a copy");
  await expect(page.locator(".writer-status")).toContainText(
    "Saved in this browser",
  );
  await press(page, "Keep this thought");
  await page.reload();
  await expect(pages).toHaveCount(2);
  await expect(
    pages.filter({ hasText: "Chloroplasts capture light." }),
  ).toHaveCount(1);
  await expect(
    pages.filter({ hasText: "Cell walls give support." }),
  ).toHaveCount(1);
  await expect(page.locator(".recovered-note")).toHaveCount(0);
});

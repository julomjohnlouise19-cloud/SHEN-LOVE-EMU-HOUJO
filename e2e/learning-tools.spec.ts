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
  const [a, b, c] = await Promise.all(
    [launcher, search, room].map((el) => el.boundingBox()),
  );
  expect(a!.x + a!.width).toBeLessThanOrEqual(b!.x);
  expect(b!.x + b!.width).toBeLessThanOrEqual(c!.x);
  expect(c!.x + c!.width).toBeLessThanOrEqual(320);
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
  await room.click();
  await expect(page.getByRole("button", { name: "Create room" })).toBeVisible();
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

test("two study partners chat, finish a duel, start a scramble and leave", async ({
  page,
  context,
}) => {
  const guest = await context.newPage();
  await exploreAsGuest(page);
  await exploreAsGuest(guest);
  await page.setViewportSize({ width: 320, height: 690 });
  for (const who of [page, guest]) await press(who, "Chat & games");
  await check(page, ".room-dialog");
  await press(page, "Create room");
  const code = await page.locator(".room-code code").innerText();
  await guest.getByLabel("Room code").fill(code);
  await press(guest, "Join room");
  for (const who of [page, guest])
    await expect(who.getByText("Partner connected")).toBeVisible();
  await guest.getByLabel("Message your classmate").fill("Ready to practise?");
  await press(guest, "Send message");
  await expect(page.getByRole("log")).toContainText("Ready to practise?");
  await press(page, "Definition duel");
  for (let round = 1; round <= 5; round++) {
    for (const who of [page, guest]) {
      await expect(who.locator(".pair-board")).toContainText(round + " of 5");
      await who.locator(".pair-choices button").first().click();
      if (round < 5) await press(who, "Next question");
    }
  }
  await expect(guest.locator(".pair-board")).toContainText("A tie!");
  await press(page, "Science scramble");
  await expect(guest.getByLabel("Unscramble the term")).toBeVisible();
  await check(page, ".room-dialog");
  await press(guest, "Leave room");
  await expect(page.getByRole("alert")).toContainText("partner left");
  await guest.close();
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

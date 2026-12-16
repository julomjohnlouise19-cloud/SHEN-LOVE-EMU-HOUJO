import AxeBuilder from "@axe-core/playwright";
import { test, expect, exploreAsGuest } from "./fixtures";

test("a visitor can retry only the missed cards with no account, run or rewards", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const start = page.getByRole("button", {
    name: "Try Life Science questions",
  });
  await expect(start).toBeVisible();
  const state = () => page.evaluate(() => localStorage.getItem("csl:state"));
  const before = await state();
  await start.press("Enter");
  const quiz = page.getByRole("dialog");
  await expect(quiz.getByRole("heading", { level: 3 })).toBeFocused();
  await click("Nucleus");
  await expect(quiz.getByRole("status")).toContainText("Answer: Cell membrane");
  await expect(
    quiz.getByRole("button", { name: "Next question" }),
  ).toBeInViewport();
  await expect(
    quiz.getByRole("button", { name: "Cell membrane" }),
  ).toBeDisabled();
  expect(
    (
      await new AxeBuilder({ page })
        .include(".sample-dialog")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.keyboard.press("Enter");
  await click("Chloroplast");
  await click("Next question");
  await click("Central vacuole");
  await click("See my score");
  await expect(quiz).toContainText("2 of 3 correct");
  await expect(quiz).toContainText("Philippine K–12 Science");
  await click("Retry missed questions");
  await expect(quiz).toContainText("Question 1 of 1");
  await click("Cell membrane");
  await click("See my score");
  await expect(quiz).toContainText("1 of 1 correct");
  await click("Back to subjects");
  await expect(start).toBeFocused();
  expect(await state()).toBe(before);
  expect(
    await page.evaluate(() => sessionStorage.getItem("csl:session")),
  ).toBeNull();
});

test("all preview subjects open in dark mode, respect motion preference and fit a phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 740 });
  await page.goto("/");
  const buttons = page.locator(".sample-trigger");
  await expect(buttons).toHaveCount(4);
  await page.evaluate(
    () => (document.documentElement.dataset.colorMode = "dark"),
  );
  await buttons.first().hover();
  await expect(buttons.first().locator(".sample-tile")).toHaveCSS(
    "transform",
    "none",
  );
  for (const trigger of await buttons.all()) {
    await trigger.click();
    const options = page.locator(".sample-options button");
    await expect(options).toHaveCount(4);
    await options.first().click();
    await expect(page.locator(".sample-feedback")).not.toBeEmpty();
    expect(
      await page
        .locator(".sample-dialog")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await buttons.first().hover();
  await expect(buttons.first().locator(".sample-tile")).not.toHaveCSS(
    "transform",
    "none",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(buttons.first().locator(".sample-tile")).toHaveCSS(
    "transform",
    "none",
  );
});

test("My lab opens a deck by keyboard, keeps the Skills gate and restores focus", async ({
  page,
}) => {
  await exploreAsGuest(page);
  const find = page.getByRole("button", { name: "Find a topic" });
  await find.press("Enter");
  const search = page.getByLabel("Search all science decks");
  await expect(search).toBeFocused();
  await search.fill("Science Skills");
  await search.press("Enter");
  await expect(
    page.getByRole("dialog", { name: "Find a topic" }),
  ).toBeVisible();
  await search.press("Escape");
  await expect(search).toHaveValue("");
  await page.getByRole("button", { name: "Atoms", exact: true }).click();
  await search.press("ArrowDown");
  const first = page.getByRole("button", {
    name: "Open Atoms & the Periodic Table",
  });
  await expect(first).toBeFocused();
  await first.press("ArrowUp");
  await expect(search).toBeFocused();
  await search.press("Enter");
  const easy = page.getByRole("button", { name: /Easy peasy/ });
  await easy.press("Enter");
  await expect(easy).toBeFocused();
  await expect(easy).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(find).toBeFocused();
});

test("a focused notification waits for the reader and returns focus on dismissal", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/");
  const guest = page.getByRole("button", { name: "Explore as guest" });
  await guest.focus();
  await page.evaluate(() => window.dispatchEvent(new Event("offline")));
  const dismiss = page.getByRole("button", { name: "Dismiss notification" });
  await dismiss.focus();
  await page.clock.fastForward(8000);
  await expect(dismiss).toBeFocused();
  await dismiss.press("Enter");
  await expect(guest).toBeFocused();
  await expect(dismiss).toHaveCount(0);
});

test("the photo view and field notes show six credited observations on a small phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("View photos").click();
  await expect(page.locator(".welcome-art")).toHaveAttribute(
    "src",
    /red-panda\.webp$/,
  );
  const images = page.locator(".welcome-art, .sample-photo");
  await expect(images).toHaveCount(5);
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect(image).toBeVisible();
    await image.evaluate((el: HTMLImageElement) => el.decode());
  }
  await button("View drawings").click();
  await expect(page.locator(".welcome-art")).toHaveAttribute(
    "src",
    /red-panda-print\.webp$/,
  );
  await expect(page.locator(".sample-photo").first()).toBeHidden();
  const guide = button("Field notes");
  await guide.press("Enter");
  const notes = page.getByRole("dialog", { name: "Field notes" });
  await expect(
    notes.getByRole("link", { name: "Photo credits and licenses" }),
  ).toHaveAttribute("href", /field-notes\/credits.txt$/);
  await page.keyboard.press("ArrowLeft");
  await expect(notes).toContainText("6 of 6");
  await page.keyboard.press("ArrowRight");
  const subjects = [
    "Red panda",
    "Karner blue butterfly",
    "Fluorite",
    "Hot-air balloons",
    "Jupiter",
    "Chelsea the cat",
  ];
  for (const subject of subjects) {
    await expect(notes.locator(".field-name")).toHaveText(subject);
    await notes
      .locator(".field-observation img")
      .evaluate((img: HTMLImageElement) => img.decode());
    await expect(notes.locator(".field-observation img")).toHaveCSS(
      "filter",
      "none",
    );
    expect(await notes.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
      true,
    );
    await button("Next photo").click();
  }
  await expect(notes).toContainText("1 of 6");
  expect(
    (
      await new AxeBuilder({ page })
        .include(".field-guide")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(guide).toBeFocused();
});

test("each branch has its own motion and the operating system can turn it off", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const animations = [
    "life-unfold",
    "crystal-form",
    "physics-rise",
    "planet-arc",
    "lens-focus",
  ];
  const previews = page.locator(".sample-trigger");
  for (const [i, motion] of animations.slice(0, 4).entries()) {
    await previews.nth(i).click();
    await expect(page.locator(".sample-dialog h3")).toHaveCSS(
      "animation-name",
      motion,
    );
    await page.keyboard.press("Escape");
  }
  await exploreAsGuest(page);
  await page.goto("/#/island");
  await page.getByRole("button", { name: "Field notes" }).click();
  await expect(page.getByRole("dialog")).toContainText("Red panda");
  await page.keyboard.press("Escape");
  const islands = page.locator(".map-island");
  for (const [i, motion] of animations.entries()) {
    await islands.nth(i).hover();
    await expect(islands.nth(i).locator(".subject-art")).toHaveCSS(
      "animation-name",
      motion,
    );
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(islands.last().locator(".subject-art")).toHaveCSS(
    "animation-name",
    "none",
  );
});

test("grade and unfinished filters work with search, and reset puts focus back in search", async ({
  page,
}) => {
  await exploreAsGuest(page);
  await page.goto("/#/branch/life");
  const cards = page.locator(".deck-card");
  const search = page.getByLabel("Search decks");
  await expect(cards.first()).toBeVisible();
  const all = await cards.count();
  const forGrade = await page.locator(".recommended-tag").count();
  expect(forGrade).toBeGreaterThan(0);
  expect(forGrade).toBeLessThan(all);
  await page.getByRole("button", { name: "My grade", exact: true }).click();
  await expect(cards).toHaveCount(forGrade);
  await search.fill("not a deck");
  await expect(cards).toHaveCount(0);
  await page.getByRole("button", { name: "Unfinished", exact: true }).click();
  await expect(cards).toHaveCount(0);
  await page.getByRole("button", { name: "Show all decks" }).click();
  await expect(search).toHaveValue("");
  await expect(search).toBeFocused();
  await expect(cards).toHaveCount(all);
  await page.getByRole("button", { name: "Open Cells", exact: true }).click();
  await page.getByRole("button", { name: /Easy peasy/ }).click();
  await page.getByRole("button", { name: "Let’s make a discovery" }).click();
  // Easy decks mix multiple choice with short text answers.
  await expect(
    page
      .locator(".answer-option")
      .first()
      .or(page.getByLabel("Your answer", { exact: true })),
  ).toBeVisible();
});

test("the eight flowers follow practice and reset at Manila midnight", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-11-19T15:59:00Z"));
  await exploreAsGuest(page);
  const flowers = page.locator(".lab-garden .flower.in-bloom");
  await expect(flowers).toHaveCount(0);
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem("csl:state")!);
    const learner = state.users.find(
      (user: { id: string }) => user.id === "guest",
    );
    learner.daily["2026-11-19"] = {
      answers: 10,
      correct: 6,
      merits: 0,
      spin: true,
      quests: [],
      challenge: false,
    };
    localStorage.setItem("csl:state", JSON.stringify(state));
  });
  await page.reload();
  await expect(flowers).toHaveCount(8);
  await page.evaluate(() => new Promise(requestAnimationFrame));
  await page.clock.setFixedTime(new Date("2026-11-19T16:01:00Z"));
  await page.evaluate(() => window.dispatchEvent(new Event("csl:daily-tick")));
  await expect(flowers).toHaveCount(0);
  await expect(page.locator(".lab-garden")).toHaveAttribute(
    "aria-label",
    /0 of 8 flowers/,
  );
});

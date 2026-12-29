import { test, expect, exploreAsGuest } from "./fixtures";
import type { AppState } from "../src/core/types";

test("feedback stays anchored for quick taps and a long choice, and an unsaved preview leads to the matching lesson", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const btn = (name: string) => page.getByRole("button", { name, exact: true });
  await btn("Try a 3-question quiz").press("Enter");
  await page.evaluate(() => document.fonts.ready);
  const positions = () =>
    page
      .locator(".sample-count,.sample-reader h3,.sample-options button")
      .evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().top));
  const initial = await positions();
  await btn("Nucleus").evaluate((b: HTMLButtonElement) => {
    b.click();
    b.click();
  });
  expect(await positions()).toEqual(initial);
  await expect(page.locator(".sample-feedback")).toContainText(
    "nucleus holds DNA",
  );
  await expect(page.locator(".sample-options .miss")).toHaveAccessibleName(
    /your answer, incorrect/,
  );
  await btn("Next question").press("Enter");
  await btn("Chloroplast").click();
  await btn("Next question").click();
  await btn("Central vacuole").click();
  await btn("See my score").click();
  await expect(page.locator(".sample-body h3")).toHaveText("2 of 3 correct");
  await expect(page.locator(".sample-body")).toContainText("score isn’t saved");
  await btn("Continue learning · Cells").click();
  await expect(page.locator(".journal-intro h3")).toHaveText("Cells");
  await expect
    .poll(() =>
      page.evaluate(
        () => JSON.parse(localStorage.getItem("csl:state")!).runs.length,
      ),
    )
    .toBe(0);
  await btn("Moving materials").click();
  await expect(page.locator(".journal-link[aria-current]")).toHaveText(
    "Moving materials",
  );
  const reader = page.locator(".journal-sheet");
  const offset = await reader.evaluate((el) => el.scrollTop);
  expect(offset).toBeGreaterThan(0);
  await page.goBack();
  await expect(reader).toHaveCount(0);
  await btn("Read Cells study guide").click();
  await expect.poll(() => reader.evaluate((el) => el.scrollTop)).toBe(offset);
  await btn("Practise Cells").click();
  await btn("Let’s make a discovery").click();
  await expect(page.locator(".question-card")).toBeVisible();
  await expect(page.locator("dialog[open]")).toHaveCount(0);
});

test("a long preview answer fits the short phone and remains separate from feedback and Next", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  await page.locator(".sample-trigger[data-branch=earth]").click();
  const option = page.getByRole("button", {
    name: "Earth’s shadow each night",
  });
  await option.scrollIntoViewIfNeeded();
  await option.press("Enter");
  const feedback = page.locator(".sample-feedback");
  await expect(feedback).toContainText("lunar eclipse");
  await expect(feedback).toBeInViewport({ ratio: 0.99 });
  const next = page.getByRole("button", { name: "Next question" });
  await expect(next).toBeFocused();
  await expect(next).toBeInViewport({ ratio: 1 });
  expect(
    await feedback.evaluate((el) => el.getBoundingClientRect().bottom),
  ).toBeLessThanOrEqual(
    await next.evaluate((el) => el.getBoundingClientRect().top),
  );
  await next.press("Enter");
  await expect(page.locator(".sample-reader h3")).toBeFocused();
});

test("the daily word opens its exact journal entry with an everyday example and practice", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-29T03:00:00Z"));
  await page.setViewportSize({ width: 390, height: 844 });
  await exploreAsGuest(page);
  await expect(page.locator(".vocabulary-word")).toHaveText("Solution");
  await page.getByRole("button", { name: "Reveal the meaning" }).click();
  const meanings = page.locator(".vocabulary-meaning p");
  await expect(meanings.first()).toContainText("salt dissolved in water");
  await expect(meanings.last()).toContainText("homogeneous mixture");
  await page.getByRole("button", { name: "Read its notes & sources" }).click();
  await expect(page.locator(".featured-word dt")).toBeFocused();
  await expect(page.locator(".featured-word")).toBeInViewport();
  await page
    .getByLabel("Jump to section")
    .selectOption({ label: "Check your thinking" });
  await expect(page.locator(".study-self-check h3")).toBeFocused();
  await page
    .getByRole("button", { name: "Practise Matter & Mixtures" })
    .click();
  await expect(page.locator(".difficulty-options")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".journal-practice")).toBeFocused();
});

test("only due questions surface on My lab and a review thought survives repeat taps, reload and editing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await exploreAsGuest(page);
  await page.evaluate(() => {
    const state: AppState = JSON.parse(localStorage.getItem("csl:state")!);
    const u = state.users.find((u) => u.id === "guest")!;
    u.review = [
      {
        questionId: "life.cells.e.002",
        deckId: "life.cells",
        due: "2026-01-01",
        box: 0,
        misconception: "life.cells.mixup.2.3",
      },
      {
        questionId: "life.cells.e.003",
        deckId: "life.cells",
        due: "2099-12-31",
        box: 1,
      },
    ];
    localStorage.setItem("csl:state", JSON.stringify(state));
  });
  await page.reload();
  const review = page.locator(".my-lab-next-step .primary");
  await expect(review).toHaveText("Review 1 missed question");
  await expect(review).toBeInViewport({ ratio: 1 });
  await review.click();
  await page.getByRole("link", { name: "Save ideas in My notebook" }).click();
  await page
    .getByRole("button", { name: "Keep this thought" })
    .first()
    .evaluate((b: HTMLButtonElement) => {
      b.click();
      b.click();
    });
  const tag = page.getByRole("button", {
    name: "Life Science · Cells",
    exact: true,
  });
  await expect(tag).toHaveCount(1);
  await page.reload();
  await expect(tag).toHaveCount(1);
  await expect(page.locator(".lab-note")).not.toContainText("life.cells");
  await tag.click();
  await expect(page.locator(".journal-intro h3")).toHaveText("Cells");
  await page.keyboard.press("Escape");
  await expect(tag).toBeFocused();
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await expect(page.getByLabel("Topic (optional)")).toHaveValue(
    "Life Science · Cells",
  );
  await page
    .getByLabel("Give your thought a title")
    .fill("Water moves across cell membranes");
  await page
    .locator(".writer")
    .getByRole("button", { name: "Keep this thought" })
    .click();
  await expect(tag).toHaveCount(1);
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("csl:state")!).users.find(
          (u: { id: string }) => u.id === "guest",
        ).notes[0].topic,
    ),
  ).toBe("life.cells");
});

test("landscape practice keeps both rows of choices visible beside the explanation and Next", async ({
  page,
}) => {
  await page.setViewportSize({ width: 568, height: 320 });
  await page.goto("/");
  await page.locator(".welcome-try").press("Enter");
  await page.evaluate(() => document.fonts.ready);
  const options = page.locator(".sample-options");
  const top = await options.evaluate((el) => el.getBoundingClientRect().top);
  await page
    .getByRole("button", { name: "Nucleus", exact: true })
    .press("Enter");
  await expect(options).toBeInViewport({ ratio: 1 });
  expect(await options.evaluate((el) => el.getBoundingClientRect().top)).toBe(
    top,
  );
  for (const [width, height] of [
    [568, 320],
    [844, 390],
    [640, 436],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(options).toBeInViewport({ ratio: 1 });
    await expect(page.locator(".sample-feedback")).toBeInViewport({ ratio: 1 });
    await expect(
      page.getByRole("button", { name: "Next question" }),
    ).toBeInViewport({ ratio: 1 });
    expect(
      await page
        .locator(".sample-reader")
        .evaluate((el) => el.scrollHeight - el.clientHeight),
    ).toBe(0);
  }
});

import { test, expect, exploreAsGuest } from "./fixtures";
import type { Question } from "../src/core/types";
import cells from "../src/data/questions/life/cells.json" with { type: "json" };

test("island pins stay over the artwork, open the matching stop and preserve navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await exploreAsGuest(page, "/#/island");
  const pins = page.locator(".landmark-pin");
  await expect(pins).toHaveCount(5);
  await expect(page.locator(".map-island.island-locked")).toContainText(
    "Opens at Level",
  );
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 700 });
    const valid = await pins.evaluateAll((items) => {
      const art = document
        .querySelector(".island-landscape")!
        .getBoundingClientRect();
      const bounds = items.map((el) => el.getBoundingClientRect());
      return bounds.every(
        (b, i) =>
          b.width >= 44 &&
          b.height >= 44 &&
          b.left >= art.left &&
          b.top >= art.top &&
          b.right <= art.right &&
          b.bottom <= art.bottom &&
          !bounds.some(
            (a, j) =>
              j !== i && Math.abs(b.x - a.x) < 44 && Math.abs(b.y - a.y) < 44,
          ),
      );
    });
    expect(valid).toBe(true);
    if (width === 320) {
      await pins.first().click();
      await expect(page).toHaveURL(/#\/branch\/life$/);
      await page.goBack();
      await expect(
        page.locator('.map-island[data-branch="life"]'),
      ).toBeFocused();
    }
  }
  const menu = page.locator("#lab-sidebar");
  const scroll = await menu.evaluate((el) => {
    el.scrollTop = 150;
    return el.scrollTop;
  });
  expect(scroll).toBeGreaterThan(0);
  await pins.nth(2).click();
  await expect(page).toHaveURL(/#\/branch\/physics$/);
  await expect(menu.locator('[aria-current="page"]')).toContainText(
    "Science Island",
  );
  await expect.poll(() => menu.evaluate((el) => el.scrollTop)).toBe(scroll);
});

test("one right answer stays distinct from completion and repeat recall, even on refresh", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await exploreAsGuest(page);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("Start Cells quiz · 5 min").click();
  await page.getByRole("button", { name: /Easy peasy/ }).click();
  await button("Let’s make a discovery").click();
  await expect(page).toHaveURL(/#\/play\//);
  const round = page.url();
  const title = await page.locator(".question-card > h2").innerText();
  const q = (cells as Question[]).find((card) => card.prompt === title)!;
  if (q.options) {
    const answer = q.options.find((o) => o.id === q.answer)!;
    await page
      .locator(".answer-option")
      .filter({ hasText: answer.text })
      .first()
      .click();
  } else await page.locator(".answer-area input").fill(String(q.answer));
  await button("Check my answer").click();
  await expect(page.locator(".answer-feedback > h3")).toContainText(
    "That’s right!",
  );
  const next = button("Next question");
  const position = await next.boundingBox();
  await button("Read feedback").press("Enter");
  await expect(page.locator(".answer-feedback > h3")).toBeFocused();
  await expect(next).toBeInViewport({ ratio: 1 });
  expect((await next.boundingBox())?.x).toBe(position?.x);
  await next.press("Enter");
  const second = page.locator(".question-card > h2");
  await expect(second).toBeFocused();
  const following = await second.innerText();
  await page.goto("/#/branch/life");
  await page.locator(".branch-page").waitFor();
  await page.reload();
  const card = page.locator(".deck-card").filter({ has: button("Open Cells") });
  await expect(card).toContainText("1 of 1 correct");
  await expect(card).toContainText("0 rounds finished");
  await expect(card).not.toContainText(/100%|understanding|recalled twice/);
  await button("Open Cells").click();
  await button("Resume Cells · 1 of 8").click();
  await expect(page).toHaveURL(round);
  await expect(second).toHaveText(following);
});

test("an empty Review Box offers a readable action outside the mascot column", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await exploreAsGuest(page, "/#/review");
  const start = page.getByRole("button", {
    name: "Discover a deck",
    exact: true,
  });
  await expect(start).toBeVisible();
  await expect(start).toHaveCSS("font-size", "16px");
  expect((await start.boundingBox())!.width).toBeGreaterThan(200);
  await start.press("Enter");
  await expect(page.locator(".island-landscape")).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  const search = page.getByLabel("Search all science decks");
  expect(
    await search.evaluate(
      (el) => getComputedStyle(el, "::placeholder").fontSize,
    ),
  ).toBe("16px");
  const link = page.locator('.sidebar a[href="#/island"]');
  const y = (await link.boundingBox())!.y;
  await page.locator('.sidebar .nav-link[href="#/"]').click();
  await expect(page.locator(".my-lab")).toBeVisible();
  expect((await link.boundingBox())!.y).toBe(y);
});

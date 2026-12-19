import { test, expect, exploreAsGuest } from "./fixtures";
import type { AppState, Question } from "../src/core/types";
import cells from "../src/data/questions/life/cells.json" with { type: "json" };

test("the welcome shortcut leaves space for feedback and returns keyboard focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  const start = page.getByRole("button", { name: "Try a 3-question quiz" });
  await expect(start).toBeInViewport({ ratio: 1 });
  await start.press("Enter");
  await expect(page.getByRole("dialog", { name: "Cells" })).toBeVisible();
  await page.getByRole("button", { name: "Nucleus" }).press("Enter");
  const feedback = page.locator(".sample-feedback");
  await expect(feedback).toContainText("Answer: Cell membrane");
  const next = page.getByRole("button", { name: "Next question" });
  await expect(next).toBeFocused();
  await expect(next).toBeInViewport({ ratio: 1 });
  await expect(feedback).toBeInViewport({ ratio: 0.99 });
  expect(
    await feedback.evaluate((el) => el.getBoundingClientRect().bottom),
  ).toBeLessThanOrEqual(
    await next.evaluate((el) => el.getBoundingClientRect().top),
  );
  await page.keyboard.press("Enter");
  await expect(page.locator(".sample-reader h3")).toBeFocused();
  await expect(page.locator(".sample-count")).toBeInViewport();
  await page.keyboard.press("Escape");
  await expect(start).toBeFocused();
  expect(
    await page.evaluate(() => sessionStorage.getItem("csl:session")),
  ).toBeNull();
});

test("Back returns to the same branch on Science Island", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await exploreAsGuest(page, "/#/island");
  const branch = page.locator('.map-island[data-branch="life"]');
  await branch.evaluate(async (el) => {
    await document.fonts.ready;
    el.scrollIntoView({ block: "center", behavior: "instant" });
  });
  await branch.focus();
  const top = await page.evaluate(() => scrollY);
  expect(top).toBeGreaterThan(0);
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("button", { name: "Open Cells", exact: true }),
  ).toBeVisible();
  await page.goBack();
  await expect(branch).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(top);
});

test("a student resumes the same Cells round and reviews only the due miss", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("Create account").click();
  await page.getByLabel("Your name", { exact: true }).fill("Mika Reyes");
  await page.getByLabel("Username", { exact: true }).fill("mika_cells");
  await page.getByLabel("Password", { exact: true }).fill("test-lab-2026");
  await page.getByRole("checkbox", { name: /I agree to the Terms/ }).check();
  await button("Make my little lab").click();
  const start = button("Start Cells quiz · 5 min");
  await expect(start).toBeInViewport({ ratio: 1 });
  await start.click();
  await page.getByRole("button", { name: /Easy peasy/ }).click();
  await button("Let’s make a discovery").click();
  const prompt = page.locator(".question-card > h2");
  const submit = async (wrong: boolean) => {
    const text = await prompt.innerText();
    const q = (cells as Question[]).find((card) => card.prompt === text)!;
    if (q.options) {
      const choice = q.options.find((o) => (o.id === q.answer) !== wrong)!;
      await page
        .locator(".answer-option")
        .filter({ hasText: choice.text })
        .first()
        .click();
    } else
      await page
        .locator(".answer-area input")
        .fill(wrong ? "unsure" : String(q.answer));
    if (wrong) {
      // A second immediate submit must not grade twice.
      await button("Check my answer").evaluate((el: HTMLButtonElement) => {
        el.form!.addEventListener("submit", () => el.form?.requestSubmit(), {
          once: true,
        });
      });
    }
    await button("Check my answer").click();
    const feedback = page.locator(".answer-feedback > h3");
    await expect(feedback).toBeFocused();
    await expect(feedback).toContainText(wrong ? "Answer:" : "That’s right!");
  };
  await expect(prompt).toBeFocused();
  const first = await prompt.innerText();
  const round = page.url();
  for (let i = 0; i < 8; i++) {
    await expect(page.locator(".play-counter strong")).toHaveText(
      String(i + 1),
    );
    if (i === 4) {
      const fifth = await prompt.innerText();
      await page.reload();
      await button("Save & leave").click();
      await button("Save & take a break").click();
      await expect(page).toHaveURL(/#\/branch\/life$/);
      await page.goto("/#/");
      const resume = button("Resume Cells · 4 of 8");
      await expect(resume).toBeInViewport({ ratio: 1 });
      await resume.click();
      await expect(prompt).toHaveText(fifth);
      await expect(page).toHaveURL(round);
    }
    // On long prompts the submit row must never cover the last choice.
    expect(
      await page
        .locator(".answer-controls")
        .evaluate(
          (controls) =>
            controls.getBoundingClientRect().top >=
            controls.previousElementSibling!.getBoundingClientRect().bottom,
        ),
    ).toBe(true);
    await submit(i === 0);
    const advance = button(i === 7 ? "See my discoveries" : "Next question");
    await expect(advance).toBeInViewport({ ratio: 1 });
    await advance.press("Enter");
    if (i < 7) await expect(prompt).toBeFocused();
  }
  const score = page.locator(".results-page .page-subtitle");
  await expect(score).toContainText("7 of 8 correct");
  const saved = () =>
    page.evaluate(() => {
      const state: AppState = JSON.parse(localStorage.getItem("csl:state")!);
      const user = state.users.find((u) => u.username === "mika_cells")!;
      return {
        completed: state.runs.filter((r) => r.userId === user.id && r.completed)
          .length,
        mastery: user.mastery["life.cells"].completed,
        xp: user.xp,
        merits: user.merits,
        daily: user.daily,
        badges: user.badges,
      };
    });
  const leaf = page.locator(".cells-leaf");
  await expect(leaf).toHaveText("Cells leaf saved to your garden");
  const initial = await saved();
  expect(initial.completed).toBe(1);
  expect(initial.mastery).toBe(1);
  await button("Back to my lab").click();
  const flowers = page.locator(".lab-garden .flower.in-bloom");
  await expect(flowers).toHaveCount(8);
  await expect(leaf).toHaveText("Cells leaf");
  await page.reload();
  await expect(leaf).toHaveText("Cells leaf");
  await expect(page.locator(".cells-leaf.fresh")).toHaveCount(0);
  const otherPromise = page.waitForEvent("popup");
  await page.evaluate(() => window.open(location.href, "_blank") && true);
  const other = await otherPromise;
  await expect(other.locator(".cells-leaf")).toHaveCount(1);
  await expect(other.locator(".cells-leaf.fresh")).toHaveCount(0);
  await other.close();
  await expect(flowers).toHaveCount(8);
  await page.goto(round);
  await expect(score).toContainText("7 of 8 correct");
  expect(await saved()).toEqual(initial);
  await button("Retry missed questions").click();
  await expect(prompt).toHaveText(first);
  await expect(page.locator(".play-counter")).toContainText("1 / 1");
  await submit(true);
  await button("See my discoveries").click();
  await expect(score).toContainText("0 of 1 correct");
  await expect(leaf).toHaveCount(0);
  await page.goto(round);
  await expect(score).toContainText("7 of 8 correct");
  await expect(button("Retry missed questions")).toHaveCount(0);
});

test("matching answers stay incomplete on refocus and checked feedback survives reload exactly once", async ({
  page,
}) => {
  await exploreAsGuest(page);
  const match = (cells as Question[]).find((q) => q.type === "match")!;
  const next = (cells as Question[]).find(
    (q) => q.level === match.level && q.type === "mcq",
  )!;
  await page.evaluate(
    ({ match, next }) => {
      const state = JSON.parse(localStorage.getItem("csl:state")!) as AppState;
      for (const id of ["match-first", "retry-choice"])
        state.runs.push({
          id,
          userId: "guest",
          deckId: match.deckId,
          level: match.level,
          mode: "practice",
          ids: id === "match-first" ? [match.id, next.id] : [next.id],
          answers: [],
          completed: false,
          created: Date.now(),
        });
      state.rev++;
      localStorage.setItem("csl:state", JSON.stringify(state));
    },
    { match, next },
  );
  await page.goto("/#/play/match-first");
  await page.reload();
  const selects = page.locator(".answer-area select");
  const check = page.getByRole("button", { name: "Check my answer" });
  await selects.first().selectOption({ index: 1 });
  await expect(check).toBeDisabled();
  const first = await selects.first().elementHandle();
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect.poll(() => first.evaluate((el) => el.isConnected)).toBe(false);
  await expect(check).toBeDisabled();
  for (const [key, value] of Object.entries(
    match.answer as Record<string, string>,
  ))
    await page.getByLabel("Match " + key, { exact: true }).selectOption(value);
  await check.press("Enter");
  const feedback = page.locator(".answer-feedback > h3");
  await expect(feedback).toContainText("That’s right!");
  await page.reload();
  await expect(feedback).toBeFocused();
  await expect(selects.first()).toBeDisabled();
  for (const [key, value] of Object.entries(
    match.answer as Record<string, string>,
  ))
    await expect(page.getByLabel("Match " + key, { exact: true })).toHaveValue(
      value,
    );
  await page.getByRole("button", { name: "Next question" }).press("Enter");
  await expect(page.locator(".question-card h2")).toHaveText(next.prompt);
  await page.reload();
  await expect(page.locator(".question-card h2")).toHaveText(next.prompt);
  await page.getByRole("button", { name: "A little hint?" }).click();
  const choices = page.locator(".answer-option");
  await expect(choices).toHaveCount(next.options!.length - 1);
  await page.goto("/#/play/retry-choice");
  await expect(choices).toHaveCount(next.options!.length);
  await expect(
    page.getByRole("button", { name: "A little hint?" }),
  ).toBeEnabled();
  expect(
    await page.evaluate(
      () =>
        (JSON.parse(localStorage.getItem("csl:state")!) as AppState).runs.find(
          (r) => r.id === "match-first",
        )!.answers.length,
    ),
  ).toBe(1);
});

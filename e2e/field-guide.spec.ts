import { test, expect, exploreAsGuest } from "./fixtures";
for (const narrow of [true, false])
  test(`field guide login and Cells with keyboard · ${narrow ? "narrow, calm" : "desktop, motion"}`, async ({
    page,
    context,
  }) => {
    await page.setViewportSize(
      narrow ? { width: 320, height: 568 } : { width: 1366, height: 850 },
    );
    await page.emulateMedia({
      reducedMotion: narrow ? "reduce" : "no-preference",
    });
    const btn = (name: string) =>
      page.getByRole("button", { name, exact: true });
    const credentials = async (pw: string) => {
      await page.getByLabel("Username", { exact: true }).fill("cozy_mika");
      await page.getByLabel("Password", { exact: true }).fill(pw);
    };
    await page.goto("/");
    await btn("Create account").click();
    await page.getByLabel("Your name", { exact: true }).fill("Mika Reyes");
    await credentials("cozy_test_42");
    await page.getByRole("checkbox", { name: /I agree to the Terms/ }).check();
    await btn("Make my little lab").click();
    await expect(page.locator(".my-lab")).toBeVisible();
    await btn("Log out").click();
    await btn("Log out now").click();
    await expect(btn("Explore as guest")).toBeVisible();
    await expect(page.locator(".my-lab")).toHaveCount(0);
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 250,
      downloadThroughput: 280000,
      uploadThroughput: 125000,
    });
    await page.reload();
    await btn("Sign in").press("Enter");
    await expect(page.locator(".auth-fields h3")).toBeFocused();
    const submit = btn("Welcome back");
    if (narrow) await expect(submit).toBeInViewport({ ratio: 1 });
    await credentials("wrong_example");
    await submit.scrollIntoViewIfNeeded();
    const y = await submit.evaluate((el: HTMLElement) => el.offsetTop);
    await submit.press("Enter");
    await expect(page.locator(".signin-form .form-error")).not.toBeEmpty();
    expect(await submit.evaluate((el: HTMLElement) => el.offsetTop)).toBe(y);
    await expect(page.getByLabel("Username", { exact: true })).toHaveValue(
      "cozy_mika",
    );
    await expect(page.locator(".my-lab")).toHaveCount(0);
    await page.getByLabel("Password", { exact: true }).fill("cozy_test_42");
    await page.getByLabel("Password", { exact: true }).press("Enter");
    await expect(page.locator(".my-lab h1")).toBeFocused();
    await btn("Start Cells quiz · 5 min").press("Enter");
    await page.getByRole("button", { name: /Easy peasy/ }).press("Enter");
    await btn("Let’s make a discovery").press("Enter");
    const prompt = page.locator(".question-card > h2");
    await expect(prompt).toBeFocused();
    const choice = page.locator(".answer-option").first();
    if (await choice.count()) await choice.press("Space");
    else await page.locator(".answer-area input").fill("plant");
    const check = btn("Check my answer");
    await check.scrollIntoViewIfNeeded();
    await check.focus();
    const before = await prompt.boundingBox();
    await check.press("Enter");
    await expect(page.locator(".answer-feedback > h3")).toBeFocused();
    expect(Math.abs((await prompt.boundingBox())!.y - before!.y)).toBeLessThan(
      2,
    );
    if (narrow)
      expect(
        await page
          .locator(".question-card")
          .evaluate((e) => e.getAnimations({ subtree: true }).length),
      ).toBe(0);
    await btn("Next question").press("Enter");
    await expect(prompt).toBeFocused();
    await expect(page.locator(".play-counter strong")).toHaveText("2");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(narrow ? 320 : 1366);
    await btn("Log out").press("Enter");
    await btn("Log out now").press("Enter");
    await expect(btn("Explore as guest")).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/#\/welcome/);
    await expect(btn("Explore as guest")).toBeVisible();
    await expect(
      page.locator(".question-card, .my-lab, .app-layout"),
    ).toHaveCount(0);
  });

test("Back during a landmark transition restores the chosen trail, scroll and focus without waiting for art", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 720 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.route("**/island-view.webp", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    await route.continue().catch(() => undefined);
  });
  await exploreAsGuest(page, "/#/island/activities?topic=life");
  const cards = page.getByRole("link", {
    name: "Open Flashcards",
    exact: true,
  });
  await cards.evaluate(async (el) => {
    await document.fonts.ready;
    el.scrollIntoView({ block: "center", behavior: "instant" });
  });
  await cards.focus();
  const y = await page.evaluate(() => scrollY);
  expect(y).toBeGreaterThan(0);
  await cards.press("Enter");
  await page.locator(".arrival-landmark").waitFor();
  await page.goBack();
  await expect(cards).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(y);
  await expect(page.getByLabel("Activity science branch")).toHaveValue("life");
});

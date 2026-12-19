import { test, expect, signIn, signOut, users } from "./community-fixtures";
import AxeBuilder from "@axe-core/playwright";

test("Together opens the real friend directory before delivery is installed and never simulates sends", async ({
  page,
  social,
  backend,
}, info) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (/\/(?:letters|csl_(?:classroom_)?messages)$/.test(path))
      requests.push(path);
  });
  social.links.push({
    a: users[0].id,
    b: users[1].id,
    by: users[0].id,
    status: "accepted",
    version: 2,
    updated: Date.now(),
  });
  await page.goto("./");
  await signIn(page);
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  const entry = nav.getByRole("link", { name: "Messages", exact: true });
  await expect(nav.getByText("Together", { exact: true })).toBeVisible();
  await entry.press("Enter");
  const desk = page.locator(".message-desk");
  const action = desk.getByRole("button", { name: /Student Two/ });
  await expect(action).toBeVisible();
  await expect(
    desk.getByRole("heading", { name: "Messages", exact: true }),
  ).toBeFocused();
  await expect(desk.getByRole("status").first()).toContainText(
    "delivery isn’t connected",
  );
  await action.press("Enter");
  await expect(page.getByRole("dialog")).toContainText("Nothing has been sent");
  await page.keyboard.press("Escape");
  await desk.getByRole("button", { name: "Privacy", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Message privacy" });
  await expect(dialog).toContainText("30 days");
  await expect(dialog).toContainText("90 days");
  await page.keyboard.press("Escape");
  await page.evaluate(
    ({ owner, peer }) =>
      history.replaceState(
        { owner, peer, composeFor: peer },
        "",
        "#/messages?preview=true",
      ),
    { owner: users[0].id, peer: users[1].id },
  );
  await page.reload();
  await expect(action).toBeVisible();
  await expect(page.locator(".letter-compose,.letter-feed")).toHaveCount(0);
  await desk.getByRole("link", { name: "My lab" }).click();
  await page.getByRole("button", { name: "Ask JERRY", exact: true }).click();
  const ask = page.getByLabel("Ask JERRY a question", { exact: true });
  await ask.fill("How can I message a friend?");
  await ask.press("Enter");
  await expect(page.getByRole("log")).toContainText("Together → Messages");
  await page
    .getByRole("button", { name: "Open Messages", exact: true })
    .click();
  await expect(action).toBeVisible();
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 850 });
    if (width === 320) {
      await desk.getByRole("link", { name: "My lab" }).click();
      await page.getByRole("button", { name: "Toggle navigation" }).click();
      await expect(entry).toBeVisible();
      await entry.press("Enter");
      await expect(action).toBeVisible();
    }
    for (const theme of ["meadow", "aurora", "sunset"])
      for (const dark of [false, true]) {
        await page.evaluate(
          ({ theme, dark }) => {
            const root = document.documentElement;
            root.dataset.theme = theme;
            root.dataset.colorMode = dark ? "dark" : "light";
            root.style.fontSize = dark ? "150%" : "100%";
          },
          { theme, dark },
        );
        await page.emulateMedia({
          reducedMotion: dark ? "reduce" : "no-preference",
        });
        await page.evaluate(() =>
          window.scrollTo({ top: 0, behavior: "instant" }),
        );
        if (width === 320) {
          if (theme === "meadow" && !dark)
            await page.screenshot({
              path: info.outputPath("messages-start.png"),
              animations: "disabled",
              fullPage: true,
            });
          await action.scrollIntoViewIfNeeded();
        }
        await expect(action).toBeInViewport({ ratio: 1 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
        if (theme === "meadow" && (width === 320 || width === 1440)) {
          await page.screenshot({
            path: info.outputPath(
              "messages-" + width + "-" + (dark ? "dark" : "light") + ".png",
            ),
            animations: "disabled",
          });
          const audit = await new AxeBuilder({ page })
            .include(".message-desk")
            .analyze();
          expect(audit.violations).toEqual([]);
        }
      }
  }
  expect(requests).toEqual([]);
  // A fresh capability check activates the same build. No second deployment.
  backend.messagesReady = true;
  await page.route("**/rpc/csl_classroom_messages", (route) =>
    route.fulfill({ json: { actor: users[0].id, friends: [] } }),
  );
  await desk.getByRole("button", { name: "Check again", exact: true }).click();
  await expect(
    page.getByRole("link", { name: "Open Science friends" }),
  ).toBeVisible();
  expect(requests.length).toBeGreaterThan(0);
  expect(
    requests.every((path) => path.endsWith("/csl_classroom_messages")),
  ).toBe(true);
});
test("guest, teacher and signed-out history never open a student inbox", async ({
  page,
}) => {
  await page.goto("./");
  await page
    .getByRole("button", { name: "Explore as guest", exact: true })
    .click();
  await expect(page.locator(".my-lab")).toBeVisible();
  const hidden = async () => {
    await page.goto("#/messages");
    await expect(page.getByText("A little detour.")).toBeVisible();
    await expect(
      page.locator('a[href="#/messages"],.message-desk'),
    ).toHaveCount(0);
  };
  await hidden();
  await signOut(page);
  await signIn(page, "teacher");
  await hidden();
  await signOut(page);
  await signIn(page);
  await page.goto("#/messages");
  await expect(page.locator(".message-desk")).toBeVisible();
  await page.getByRole("link", { name: "My lab", exact: true }).click();
  await signOut(page);
  await page.goBack();
  await expect(page.locator(".welcome-hub")).toBeVisible();
  await expect(page.locator(".message-desk")).toHaveCount(0);
});

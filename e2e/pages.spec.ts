import { test, expect, exploreAsGuest } from "./fixtures";
import { editor, closeProfile } from "./profile-design-helpers";
import { profileBorders } from "../src/data/profile-borders";
test("GitHub Pages loads styles, fonts, decks and offline assets under the repository path", async ({
  page,
  context,
}) => {
  const site = String(test.info().project.use.baseURL);
  const prefix = new URL(site).pathname;
  await exploreAsGuest(page, site);
  await expect(
    page.getByRole("heading", { name: "Hey, curious mind!" }),
  ).toBeVisible();
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  expect(
    await page.evaluate(() =>
      [...document.fonts].some(
        (font) => font.family.includes("Fredoka") && font.status === "loaded",
      ),
    ),
  ).toBe(true);
  expect(
    await page.evaluate(async () => {
      const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')!;
      const image = new Image();
      image.src = icon.href;
      await image.decode();
      return image.naturalWidth > 0 && image.naturalHeight > 0;
    }),
  ).toBe(true);
  await expect(page.locator(".startup-screen")).toHaveCount(0);
  await page.screenshot({
    path: "/tmp/cozy-pages-desktop.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(
    page.getByRole("heading", { name: "Hey, curious mind!" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({ path: "/tmp/cozy-pages-mobile.png", fullPage: true });
  await page
    .locator(".footer")
    .getByRole("button", { name: "About us", exact: true })
    .click();
  const about = page.getByRole("dialog", { name: "About us", exact: true });
  const portrait = about.locator(".researcher-photo").first();
  await portrait.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      portrait.evaluate(
        (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
      ),
    )
    .toBe(true);
  await expect(portrait).toHaveAttribute(
    "src",
    `${prefix}researchers/tristan-andales.jpg`,
  );
  await expect(
    about.locator(".researcher-portrait-frame").first(),
  ).toHaveAttribute("src", `${prefix}researchers/moon-garden-frame.svg`);
  await about
    .getByRole("button", { name: "Close and return to page", exact: true })
    .click();
  const design = await editor(page);
  await expect(
    design.getByLabel("Upload your banner", { exact: true }),
  ).toBeVisible();
  await expect(design.locator(".design-border-option")).toHaveCount(0);
  await design.getByRole("button", { name: "Cancel", exact: true }).click();
  await closeProfile(page);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.getByRole("link", { name: "Science Island", exact: true }).click();
  await page.getByRole("button", { name: /Life Science/ }).click();
  await page.getByRole("button", { name: "Open Cells", exact: true }).click();
  await page.getByRole("button", { name: "Let’s make a discovery" }).click();
  await expect(page.locator(".question-card")).toBeVisible();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller)
      await new Promise<void>((resolve) =>
        navigator.serviceWorker.addEventListener(
          "controllerchange",
          () => resolve(),
          { once: true },
        ),
      );
  });
  expect(
    await page.evaluate(
      () => new URL(navigator.serviceWorker.controller!.scriptURL).pathname,
    ),
  ).toBe(`${prefix}sw.js`);
  const cachedPaths = await page.evaluate(async () => {
    const names = await caches.keys();
    const cache = await caches.open(
      names.find((name) => name.startsWith("cozy-science-"))!,
    );
    return (await cache.keys()).map((request) => new URL(request.url).pathname);
  });
  expect(cachedPaths.length).toBeGreaterThan(30);
  for (const name of [
    "illustrations/living-guide.webp",
    "illustrations/island-view.webp",
    "fonts/fraunces.woff2",
  ])
    expect(cachedPaths).toContain(prefix + name);
  expect(
    cachedPaths.filter((name) => /\/(messages|postcards)-/.test(name)),
  ).toEqual([]);
  expect(cachedPaths.every((path) => path.startsWith(prefix))).toBe(true);
  expect(cachedPaths).toContain(`${prefix}cozy-logo.webp`);
  expect(cachedPaths).toContain(`${prefix}cozy-mark.webp`);
  expect(cachedPaths).toContain(`${prefix}badge-buddies/science-buddies.webp`);
  expect(cachedPaths).toContain(`${prefix}badge-buddies/cozy-crew.webp`);
  expect(cachedPaths).toContain(`${prefix}diary-buddies/science-diary.webp`);
  for (const border of profileBorders)
    expect(cachedPaths).toContain(`${prefix}profile-borders/${border.id}.jpg`);
  const entryPath = await page
    .locator('script[type="module"][src]')
    .first()
    .evaluate((script: HTMLScriptElement) => new URL(script.src).pathname);
  for (const [path, status] of [
    [`${prefix}cozy-mark.webp`, 503],
    [entryPath, 404],
  ] as const) {
    expect(cachedPaths).toContain(path);
    let failedNetworkRequests = 0;
    await context.route(new URL(path, site).href, (route) => {
      failedNetworkRequests++;
      return route.fulfill({
        status,
        contentType: "text/plain",
        body: "Temporary asset delivery failure",
      });
    });
    const recovered = await page.evaluate(async (path) => {
      const response = await fetch(path, { cache: "reload" });
      return {
        status: response.status,
        type: response.headers.get("content-type"),
        bytes: (await response.arrayBuffer()).byteLength,
      };
    }, path);
    expect(failedNetworkRequests).toBeGreaterThan(0);
    expect(recovered.status).toBe(200);
    expect(recovered.type).toContain(
      path.endsWith(".webp") ? "image/" : "javascript",
    );
    expect(recovered.bytes).toBeGreaterThan(100);
    await context.unroute(new URL(path, site).href);
  }
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator(".question-card")).toBeVisible();
  await expect(page.locator(".topbar .school-logo")).toBeVisible();
  expect(
    await page
      .locator(".topbar .school-logo")
      .evaluate(
        (image: HTMLImageElement) => image.complete && image.naturalWidth > 0,
      ),
  ).toBe(true);
  await page.goto(`${site}#/branch/chemistry`);
  await page
    .getByRole("button", {
      name: "Open Atoms & the Periodic Table",
      exact: true,
    })
    .click();
  await page.getByRole("button", { name: "Let’s make a discovery" }).click();
  await expect(page.locator(".question-card")).toBeVisible();
  await page.goto(`${site}#/island/activities/words?topic=chemistry`);
  await expect(page.locator("[data-letter-index]")).toHaveCount(100);
  await page
    .getByRole("button", { name: "A little hint", exact: true })
    .click();
  await expect(page.locator(".word-cell.is-hinted")).toHaveCount(1);
  await page.reload();
  await expect(page.locator(".word-cell.is-hinted")).toHaveCount(1);
  await page.goto(`${site}#/growth`);
  await expect(page.locator(".growth-page")).toBeVisible();
  const buddy = page.locator(".growth-badge-card .growth-buddy img").first();
  await expect(buddy).toHaveAttribute(
    "src",
    `${prefix}badge-buddies/cozy-crew.webp`,
  );
  await buddy.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      buddy.evaluate(
        (image: HTMLImageElement) => image.complete && image.naturalWidth > 0,
      ),
    )
    .toBe(true);
  await page.goto(`${site}#/`);
  const diaryArt = page.locator(".my-lab-art .science-diary-sticker img");
  await expect(diaryArt).toHaveAttribute(
    "src",
    `${prefix}diary-buddies/science-diary.webp`,
  );
  await expect
    .poll(() =>
      diaryArt.evaluate(
        (image: HTMLImageElement) =>
          image.complete && image.naturalWidth === 1448,
      ),
    )
    .toBe(true);
  await page
    .getByRole("button", { name: "Open learning history", exact: true })
    .click();
  const calendarArt = page.locator(
    ".calendar-buddy-seal .science-diary-sticker:visible img",
  );
  await expect
    .poll(() =>
      calendarArt.evaluate(
        (image: HTMLImageElement) =>
          image.complete && image.naturalWidth === 1448,
      ),
    )
    .toBe(true);
  await page.keyboard.press("Escape");
  await page.goto(`${site}#/daily-rewards`);
  await expect(page.getByRole("gridcell")).toHaveCount(49);
  await expect(
    page.getByRole("button", { name: "Calendar preview", exact: true }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Log out", exact: true }).click();
  await page.getByRole("button", { name: "Log out now" }).click();
  await expect(
    page.getByRole("heading", { name: "A little curiosity starts here." }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "A little curiosity starts here." }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => sessionStorage.getItem("csl:session")),
  ).toBeNull();
  const hero = page.locator(".welcome-art");
  await expect(hero).toHaveAttribute(
    "src",
    prefix + "illustrations/red-panda-print.webp",
  );
  await hero.evaluate((el: HTMLImageElement) => el.decode());
  expect(cachedPaths).toContain(prefix + "illustrations/subject-prints.webp");
  expect(cachedPaths).toContain(prefix + "illustrations/credits.txt");
  expect(cachedPaths.some((path) => path.includes("field-notes/"))).toBe(false);
  await page.getByRole("button", { name: "Try Physics questions" }).click();
  await expect(page.locator(".sample-options button")).toHaveCount(4);
  await context.setOffline(false);
});

test("an interrupted update cannot replace the last working offline shell or cache private URLs", async ({
  page,
  context,
}) => {
  const base = String(test.info().project.use.baseURL);
  await page.goto(base);
  await page.locator(".welcome-try").waitFor();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller)
      await new Promise<void>((resolve) =>
        navigator.serviceWorker.addEventListener(
          "controllerchange",
          () => resolve(),
          { once: true },
        ),
      );
  });
  const incoming =
    '<!doctype html><link rel="icon" href="data:,"><title>Updating</title><p>Next release</p>';
  await context.route(base + "**", (route) => {
    const target = new URL(route.request().url());
    if (target.pathname !== new URL(base).pathname) return route.continue();
    return route.fulfill({
      contentType: "text/html",
      status: 200,
      body: incoming,
    });
  });
  // A successful network response is not proof the rest of that release installed.
  await page.goto(base + "?flow=recovery&code=fictional-test-code");
  await expect(page).toHaveTitle("Updating");
  await page.goto(base);
  await expect(page).toHaveTitle("Updating");
  const cached = await page.evaluate(async () => {
    const result = [];
    for (const key of await caches.keys()) {
      for (const request of await (await caches.open(key)).keys())
        result.push(request.url);
    }
    return result;
  });
  expect(cached.some((url) => url.includes("fictional-test-code"))).toBe(false);
  await context.unroute(base + "**");
  await context.setOffline(true);
  await page.reload();
  await page.getByRole("button", { name: "Try a 3-question quiz" }).click();
  await page.getByRole("button", { name: "Nucleus", exact: true }).click();
  await expect(page.locator(".sample-feedback")).toContainText("Cell membrane");
});

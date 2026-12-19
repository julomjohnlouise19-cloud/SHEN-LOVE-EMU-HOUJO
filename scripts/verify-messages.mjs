// Exercise the isolated preview with real browser contexts and temporary SQLite.
import { chromium, expect } from "@playwright/test";
import { URL } from "node:url";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { startPreview } from "./messages-preview.mjs";
import process from "node:process";
import { mkdir } from "node:fs/promises";

const dest = process.argv[3] ?? "test-results/letters";
await mkdir(dest, { recursive: true });
const { server, links, url } = await startPreview(
  process.argv[2] ?? "dist",
  ":memory:",
);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const errors = [];
const log = (t) => process.stdout.write(t + "\n");
const btn = (page, name) => page.getByRole("button", { name, exact: true });
const snap = (page, name) =>
  page.screenshot({ path: dest + "/" + name + ".png" });
const rpc = async (page, body) =>
  page.request.post(url + "letters", {
    data: body,
    headers: { origin: new URL(url).origin },
  });
const visit = async (key, width) => {
  const page = await browser.newPage({
    viewport: { width, height: 844 },
    reducedMotion: width === 320 ? "reduce" : "no-preference",
  });
  page.setDefaultTimeout(9000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  await page.goto(links[key]);
  await btn(page, "Explore as guest").click();
  await page.locator(".message-desk").waitFor();
  await expect(page.locator(".qa-label")).toContainText("Preview · ");
  return page;
};
const msg = (page) =>
  page.getByRole("textbox", { name: "Message", exact: true });
const text =
  "Should we look for chloroplasts in the leaf or in the roots? I remember the green pigment captures light during photosynthesis.";
try {
  const [mika, lea, noel] = await Promise.all([
    visit("mika", 390),
    visit("lea", 1440),
    visit("noel", 320),
  ]);
  await expect(noel.getByText("No accepted friends yet")).toBeVisible();
  await snap(mika, "empty");
  await btn(mika, "New message").press("Enter");
  const query = mika.getByRole("searchbox");
  await expect(query).toBeFocused();
  await query.fill("Lea");
  const friend = mika.locator('[data-friend="lea"]');
  await friend.press("Enter");
  await msg(mika).fill(text);
  await msg(mika).press("Enter");
  await expect(mika.locator(".letter small").first()).toContainText("Sent");
  const other = lea.locator('[data-friend="mika"]');
  await expect(other.locator(".letter-meta strong")).toHaveText("1", {
    timeout: 9000,
  });
  await lea.setViewportSize({ width: 390, height: 844 });
  await snap(lea, "unread");
  await lea.setViewportSize({ width: 1440, height: 844 });
  await other.click();
  await expect(lea.locator(".letter-feed")).toContainText(text);
  await expect(other.locator(".letter-meta strong")).toHaveCount(0, {
    timeout: 9000,
  });
  await msg(lea).fill("Try the leaf. See the tiny green structures?");
  await btn(lea, "Send").click();
  await btn(lea, "Add postcard").click();
  await btn(lea, "Send Cells postcard").click();
  await expect(lea.locator(".letter-postcard")).toBeVisible();
  await expect(mika.locator(".letter-postcard")).toBeVisible({ timeout: 9500 });
  await snap(lea, "split");
  await snap(mika, "postcard");
  await mika.evaluate(
    () => (globalThis.document.documentElement.dataset.colorMode = "dark"),
  );
  await msg(mika).fill("I think I know it!");
  await msg(mika).focus();
  await mika.setViewportSize({ width: 390, height: 505 });
  await expect(msg(mika)).toBeInViewport({ ratio: 1 });
  for (const label of ["Send", "Try it"]) {
    const control = btn(mika, label);
    await expect(control).toHaveCSS("background-color", "rgb(169, 228, 200)");
    await expect(control).toHaveCSS("color", "rgb(16, 45, 35)");
  }
  await snap(mika, "keyboard-viewport");
  await mika.setViewportSize({ width: 390, height: 844 });
  await snap(mika, "postcard-dark");
  await btn(mika, "Try it").press("Enter");
  await expect(mika.locator(".sample-reader h3")).toContainText(
    /plant|food|sunlight|photo/i,
  );
  await mika.waitForTimeout(250);
  await snap(mika, "activity");
  for (const width of [320, 390]) {
    await mika.setViewportSize({ width, height: 640 });
    const back = btn(mika, "Back to conversation");
    await expect(back).toBeInViewport({ ratio: 1 });
    assert.ok(
      await back.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    );
  }
  await mika.setViewportSize({ width: 390, height: 844 });
  await mika.goBack();
  await expect(mika.locator(".sample-dialog")).toHaveCount(0);
  await expect(msg(mika)).toHaveValue("I think I know it!");
  await btn(mika, "Try it").click();
  await btn(mika, "Back to conversation").click();
  await expect(btn(mika, "Try it")).toBeFocused();
  await mika.reload();
  await expect(mika.locator(".letter-feed")).toContainText(text);
  await expect(btn(mika, "Try it")).toBeVisible();
  log(
    "PASS · two fictional accounts, search, text, unread, postcard round trip, browser Back, keyboard viewport, reload",
  );
  await mika.context().setOffline(true);
  await msg(mika).fill("The pigment is chlorophyll.");
  await btn(mika, "Send").click();
  const retry = btn(mika, "Retry");
  await expect(retry).toBeVisible();
  await expect(mika.locator(".letter-status")).toContainText("Offline");
  await expect(mika.locator("[data-connection-notice]")).toBeHidden();
  await expect(mika.locator("#toasts")).not.toContainText("You’re offline");
  await expect(retry).toBeInViewport({ ratio: 1 });
  await snap(mika, "retry");
  await mika.context().setOffline(false);
  await retry.evaluate((el) => {
    el.click();
    el.click();
  });
  await expect(
    mika.locator(".letter-feed").getByText("The pigment is chlorophyll."),
  ).toHaveCount(1);
  const body = {
    actor: "mika",
    peer: "lea",
    action: "send",
    text: "One more question",
    request: randomUUID(),
  };
  const [one, two] = await Promise.all([rpc(mika, body), rpc(mika, body)]);
  assert.equal(one.status(), 200);
  assert.deepEqual(await one.json(), await two.json());
  assert.equal((await rpc(mika, { ...body, text: "Changed" })).status(), 400);
  assert.equal(
    (
      await rpc(mika, {
        ...body,
        request: randomUUID(),
        text: null,
        score: 100,
      })
    ).status(),
    400,
  );
  for (let i = 1; i <= 36; i++) {
    const sent = await rpc(lea, {
      ...body,
      actor: "lea",
      peer: "mika",
      text: "Question " + i + " · " + text,
      request: randomUUID(),
    });
    assert.equal(sent.status(), 200);
  }
  await expect(mika.locator(".letter-feed .letter")).toHaveCount(41, {
    timeout: 10000,
  });
  await mika.reload();
  const feed = mika.locator(".letter-feed");
  await btn(mika, "Load earlier messages").waitFor();
  await feed.evaluate((el) => (el.scrollTop = 0));
  const anchor = feed.locator(".letter").first();
  const id = await anchor.getAttribute("data-id"),
    y = (await anchor.boundingBox()).y;
  await btn(mika, "Load earlier messages").click();
  await expect(feed).toContainText("The pigment is chlorophyll.");
  assert.ok(
    Math.abs(
      (await feed.locator('[data-id="' + id + '"]').boundingBox()).y - y,
    ) < 2,
  );
  const savedScroll = await feed.evaluate((el) => el.scrollTop);
  await msg(lea).fill("Which cells have a cell wall?");
  await btn(lea, "Send").click();
  await btn(mika, "New messages").waitFor();
  assert.equal(await feed.evaluate((el) => el.scrollTop), savedScroll);
  await btn(mika, "New messages").click();
  await expect(
    feed.getByText("Which cells have a cell wall?"),
  ).toBeInViewport();
  await btn(mika, "Back to inbox").click();
  await btn(mika, "New message").click();
  const list = mika.locator(".letter-list");
  await list.evaluate((el) => (el.scrollTop = el.scrollHeight));
  const oldY = await list.evaluate((el) => el.scrollTop);
  assert.ok(oldY > 0);
  await mika.locator(".letter-row").last().click();
  await mika.goBack();
  await list.waitFor();
  assert.equal(await list.evaluate((el) => el.scrollTop), oldY);
  await friend.click();
  log(
    "PASS · offline retry, duplicate requests, restricted postcard, pagination, reader position, inbox Back",
  );
  for (const width of [320, 390, 768, 1440]) {
    await mika.setViewportSize({ width, height: 710 });
    for (const mode of ["light", "dark"]) {
      await mika.evaluate((mode) => {
        globalThis.document.documentElement.dataset.colorMode = mode;
        globalThis.document.documentElement.style.fontSize =
          mode === "dark" ? "125%" : "100%";
      }, mode);
      await expect(msg(mika)).toBeInViewport({ ratio: 1 });
      assert.ok(
        await mika
          .locator(".thread")
          .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      );
    }
  }
  await mika.setViewportSize({ width: 390, height: 844 });
  await btn(mika, "Conversation settings").click();
  await btn(mika, "Mute").click();
  await btn(mika, "Conversation settings").click();
  await expect(btn(mika, "Unmute")).toBeVisible();
  await btn(mika, "Report message").click();
  await expect(mika.getByText(/Report stored locally/)).toBeVisible();
  await mika.keyboard.press("Escape");
  const denied = async (page, actor, peer) => {
    for (const action of [
      "history",
      "since",
      "send",
      "mute",
      "seen",
      "report",
      "block",
    ]) {
      const response = await rpc(page, {
        ...body,
        action,
        actor,
        peer,
        request: randomUUID(),
        cursor: 1,
      });
      assert.equal(response.status(), 403, actor + " " + action);
    }
  };
  await denied(noel, "noel", "lea");
  await denied(noel, "mika", "lea");
  await btn(mika, "Conversation settings").click();
  await btn(mika, "Block friend").click();
  await expect(friend).toHaveCount(0);
  await expect(other).toHaveCount(0, { timeout: 9000 });
  await expect(lea.locator(".letter-feed")).toHaveCount(0);
  await denied(mika, "mika", "lea");
  await denied(lea, "lea", "mika");
  log(
    "PASS · 8 viewport/theme combinations, mute, local report, block, third-party and blocked access denial",
  );
  assert.deepEqual(errors, []);
  log("PASS · no page or console errors");
} catch (e) {
  for (const [i, c] of browser.contexts().entries())
    for (const p of c.pages()) {
      log((await p.locator("body").innerText()).slice(-250));
      await snap(p, "failure" + i);
    }
  log(errors.join("\n"));
  throw e;
} finally {
  await browser.close();
  server.close();
}

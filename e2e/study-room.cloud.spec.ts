import type { WebSocketRoute } from "@playwright/test";
import { test, expect, signIn } from "./cloud-fixtures";

// Exercise the real Supabase client and CSP against a local Realtime relay.
// The relay acknowledges Phoenix v2 packets and sees only encrypted messages.
test("signed-in rooms use encrypted Realtime broadcasts without writing classroom records", async ({
  page,
  context,
}) => {
  const channels = new Map<WebSocketRoute, string>();
  const frames: string[] = [];
  await context.routeWebSocket(
    "wss://cozy-backend-test.supabase.co/realtime/v1/**",
    (socket) => {
      socket.onMessage((message) => {
        if (typeof message === "string") {
          const [join, ref, topic, event] = JSON.parse(message);
          if (event === "phx_join") channels.set(socket, topic);
          if (event === "phx_leave") channels.delete(socket);
          if (ref)
            socket.send(
              JSON.stringify([
                join,
                ref,
                topic,
                "phx_reply",
                { status: "ok", response: {} },
              ]),
            );
          return;
        }
        const [type, joinLen, refLen, topicLen, eventLen, metaLen, encoding] =
          message;
        expect(type).toBe(3);
        let cursor = 7;
        const read = (size: number) =>
          message.subarray(cursor, (cursor += size)).toString("utf8");
        const join = read(joinLen),
          ref = read(refLen),
          topic = read(topicLen);
        frames.push(message.toString("utf8"));
        const relay = Buffer.concat([
          Buffer.from([4, topicLen, eventLen, metaLen, encoding]),
          message.subarray(7 + joinLen + refLen),
        ]);
        socket.send(
          JSON.stringify([
            join,
            ref,
            topic,
            "phx_reply",
            { status: "ok", response: {} },
          ]),
        );
        for (const [other, channel] of channels)
          if (socket !== other && channel === topic) other.send(relay);
      });
    },
  );
  await page.goto("./");
  await signIn(page);
  const other = await context.newPage();
  await other.goto("./");
  for (const p of [page, other]) {
    await p.getByRole("button", { name: "Chat & games", exact: true }).click();
    await expect(p.locator(".room-intro")).toContainText("privately");
  }
  await page.getByRole("button", { name: "Create room" }).click();
  const code = await page.locator(".room-code code").innerText();
  await other.getByLabel("Room code").fill(code);
  await other.getByRole("button", { name: "Join room" }).click();
  const text = "What does the nucleus do?";
  await page.getByLabel("Message your classmate").fill(text);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(other.getByRole("log")).toContainText(text);
  expect(frames.length).toBeGreaterThanOrEqual(3);
  expect(frames.join("")).not.toContain(text);
  expect(frames.join("")).not.toContain(code);
  await other.getByRole("button", { name: "Leave room" }).click();
  await expect(page.getByRole("alert")).toContainText("partner left");
  await other.close();
});

test("JERRY routes classmates to the available chat and distinguishes private Messages", async ({
  page,
}) => {
  await page.goto("./");
  await signIn(page);
  await page.getByRole("button", { name: "Ask JERRY", exact: true }).click();
  const ask = page.getByLabel("Ask JERRY a question", { exact: true });
  await ask.fill("How do I chat?");
  await ask.press("Enter");
  const log = page.getByRole("log");
  await expect(log).toContainText("The chat ends when you leave.");
  await expect(log).toContainText(
    "Private Messages is limited to test accounts",
  );
  await log.getByRole("button", { name: "Open chat & games" }).press("Enter");
  await expect(page.locator(".room-intro")).toContainText("privately");
});

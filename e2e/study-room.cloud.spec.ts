import { test, expect, signIn } from "./cloud-fixtures";

test("classroom and guest views no longer offer room games or open a relay", async ({
  page,
  context,
}) => {
  const sockets: string[] = [];
  await context.routeWebSocket(
    "wss://cozy-backend-test.supabase.co/realtime/v1/**",
    (socket) => {
      sockets.push(socket.url());
      socket.close();
    },
  );
  await page.goto("./");
  await signIn(page);
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(
      page.getByRole("button", {
        name: /Chat & games|Partner games|Create room|Join room/,
      }),
    ).toHaveCount(0);
    await expect(page.locator(".room-dialog")).toHaveCount(0);
  }
  expect(sockets).toEqual([]);
});

test("JERRY directs students without an inbox to Science friends and never suggests a room", async ({
  page,
}) => {
  await page.goto("./");
  await signIn(page);
  await page.getByRole("button", { name: "Ask JERRY", exact: true }).click();
  const ask = page.getByLabel("Ask JERRY a question", { exact: true });
  await ask.fill("How do I chat?");
  await ask.press("Enter");
  const log = page.getByRole("log");
  await expect(log).toContainText(
    "Private Messages is limited to test accounts",
  );
  await expect(log).not.toContainText("Create room");
  await log
    .getByRole("button", { name: "Science friends", exact: true })
    .press("Enter");
  await expect(page).toHaveURL(/#\/friends$/);
});

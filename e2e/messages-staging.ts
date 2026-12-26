import { screening } from "../supabase/functions/screen-message/index";
// The browser uses the Supabase client and fixture sign-in. Only the HTTP-to-SQL
// boundary is substituted for the messages RPC. PostgreSQL enforces every decision.
import AxeBuilder from "@axe-core/playwright";
import { messagesSetup } from "../scripts/messages-setup";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import type { BrowserContext, Page } from "@playwright/test";
import {
  test,
  expect,
  host,
  users,
  signIn,
  installBackend,
} from "./cloud-fixtures";

const db = "cozy-letters-" + randomUUID();
const [mika, lea, teacher] = users.map((u) => u.id);
const noel = "00000000-0000-4000-8000-000000000004";
const docker = (args: string[], input?: string) =>
  execFileSync("docker", ["--host=unix:///var/run/docker.sock", ...args], {
    encoding: "utf8",
    input,
    maxBuffer: 4 * 1024 * 1024,
    stdio: ["pipe", "pipe", "pipe"],
  }).trim();
const sql = (query: string) =>
  docker(
    [
      "exec",
      "-i",
      db,
      "psql",
      "-U",
      "postgres",
      "-X",
      "-qAt",
      "-v",
      "ON_ERROR_STOP=1",
    ],
    query,
  );
const file = (name: string) => readFileSync(name, "utf8");
const classroom = process.env.CSL_CLASSROOM === "true";
const messagesRPC = classroom ? "csl_classroom_messages" : "csl_messages";
const classroomInstall = () => sql(file("supabase/messages-classroom-v1.sql"));
const classroomUpgrade = () => sql(file("supabase/messages-classroom-v2.sql"));
const upgrade = () => sql(file("supabase/messages-staging.sql"));
// Explicit test allowlist. Only arguments (encoded as JSON) come from the browser.
const endpoints = new Map([
  [
    "csl_classroom_messages",
    "p_owner uuid,p_action text,p_peer uuid,p_data jsonb",
  ],
  ["csl_messages", "p_owner uuid,p_action text,p_peer uuid,p_data jsonb"],
  ["csl_social_home", ""],
  ["csl_scientist_card", "p_user_id uuid"],
  ["csl_touch_social_activity", ""],
  [
    "csl_classmate_directory",
    "p_query text,p_active_only boolean,p_offset integer",
  ],
  ["csl_friend_list", "p_kind text,p_offset integer"],
  [
    "csl_social_action",
    "p_action text,p_target uuid,p_username text,p_version bigint,p_request_id uuid",
  ],
]);
const call = (uid: string, payload: unknown, name = "csl_messages") => {
  expect([mika, lea, teacher, noel]).toContain(uid);
  const args = endpoints.get(name);
  if (args === undefined) throw Error("Unsupported test call");
  const hex = Buffer.from(JSON.stringify(payload ?? {})).toString("hex");
  const columns = args
    ? args
        .split(",")
        .map((x) => x.split(" ")[0])
        .join(",")
    : "";
  const source = args
    ? `from jsonb_to_record(convert_from(decode('${hex}','hex'),'UTF8')::jsonb) as r(${args})`
    : "";
  const result = sql(
    `set role authenticated;set request.jwt.claim.sub='${uid}';select public.${name}(${columns}) ${source};`,
  );
  return result ? JSON.parse(result) : null;
};
const rpcFor =
  (endpoint: string) =>
  (
    uid: string,
    action: string,
    peer: string | null = null,
    data: unknown = {},
    owner = uid,
  ) =>
    call(
      uid,
      { p_owner: owner, p_peer: peer, p_action: action, p_data: data },
      endpoint,
    );
const rpc = rpcFor(messagesRPC);
const btn = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const input = (page: Page) =>
  page.getByRole("textbox", { name: "Message", exact: true });
const friend = (page: Page, id: string) =>
  page.locator('[data-friend="' + id + '"]');
const denyPair = (uid: string, peer: string, owner = uid) => {
  for (const action of [
    "history",
    ...(classroom ? ["unsend", "react", "photo", "changes", "customize"] : []),
    "since",
    "send",
    "seen",
    "mute",
    "report",
    "block",
  ]) {
    expect(rpc(uid, action, peer, { cursor: 1 }, owner).denied, action).toBe(
      true,
    );
  }
};
function startDatabase() {
  docker([
    "run",
    "--detach",
    "--name",
    db,
    "--network",
    "none",
    "-e",
    "POSTGRES_HOST_AUTH_METHOD=trust",
    "postgres:17-alpine",
  ]);
}
async function installBase() {
  for (let i = 0; i < 60; i++) {
    try {
      docker(["exec", db, "pg_isready", "-h", "127.0.0.1", "-U", "postgres"]);
      break;
    } catch {
      if (i === 59) throw Error("PostgreSQL did not start");
      await wait(250);
    }
  }
  sql(file("scripts/test-supabase.sql"));
  sql(file("supabase/setup.sql"));
}
async function initializeClassroom(legacy = true) {
  await installBase();
  sql(`alter table auth.users add column email_confirmed_at timestamptz;
    insert into auth.users(id,email,email_confirmed_at) values
    ('${mika}','mika@example.org',now()),
    ('${lea}','lea@example.org',now()),
    ('${teacher}','teacher@example.org',now()),
    ('${noel}','noel@example.org',null);
    insert into public.csl_teachers(user_id) values('${teacher}');
    update public.csl_profiles set display_name='Mika Reyes' where user_id='${mika}';
    update public.csl_profiles set display_name='Lea Santos' where user_id='${lea}';`);
  // The stock postgres image has no pg_cron. Record the actual scheduled
  // command locally, then execute it against real rows in the retention test.
  sql(`create schema cron;
    create table cron.job(jobname text primary key, schedule text, command text, active boolean default true);
    create function cron.schedule(text,text,text) returns bigint language sql as $$
      insert into cron.job(jobname,schedule,command) values($1,$2,$3)
      on conflict(jobname) do update set command=excluded.command, schedule=excluded.schedule returning 1::bigint
    $$;`);
  expect(classroomInstall()).toContain("1|t");
  if (legacy) expect(classroomUpgrade()).toContain("2|t");
  expect(upgrade).toThrow(/separate projects/);
  expect(rpc(mika, "inbox").friends).toEqual([]);
  denyPair(mika, lea);
  for (const role of ["anon", "authenticated"]) {
    for (const table of [
      "dm_pairs",
      "dm_messages",
      "dm_member_state",
      "dm_reports",
    ]) {
      expect(
        sql(
          `select relrowsecurity and not has_table_privilege('${role}',oid,'SELECT,INSERT,UPDATE,DELETE') from pg_class where oid='csl_private.${table}'::regclass`,
        ),
      ).toBe("t");
    }
  }
  expect(
    sql(
      "select has_function_privilege('anon','public.csl_classroom_messages(uuid,text,uuid,jsonb)','execute')",
    ),
  ).toBe("f");
  expect(rpc(teacher, "inbox").denied).toBe(true);
  expect(rpc(noel, "inbox").denied).toBe(true);
  sql(`update auth.users set email_confirmed_at=now() where id='${noel}'`);
  expect(rpc(noel, "inbox").friends).toEqual([]);
  denyPair(mika, lea);
  denyPair(noel, lea, mika);
}

async function initialize() {
  await installBase();
  upgrade();
  sql(`insert into auth.users values
   ('${mika}','student1@example.test','{}'),
   ('${lea}','student2@example.test','{}'),
   ('${teacher}','teacher@example.test','{"display_name":"Teacher","grade":9}'),
   ('${noel}','noel@example.test','{}');
   insert into public.csl_teachers(user_id) values('${teacher}');`);
  sql(`update auth.users set email='unrelated@example.org' where id='${noel}'`);
  expect(upgrade).toThrow(/separate test project/);
  expect(() => sql(file("supabase/messages-testers.sql"))).toThrow(
    /test project/,
  );
  sql(`update auth.users set email='noel@example.test' where id='${noel}'`);
  expect(rpc(mika, "inbox").denied).toBe(true);
  expect(sql("select count(*) from csl_private.dm_testers")).toBe("0");
  for (const role of ["anon", "authenticated"]) {
    for (const table of [
      "dm_pairs",
      "dm_messages",
      "dm_member_state",
      "dm_reports",
      "dm_testers",
    ]) {
      expect(
        sql(`select relrowsecurity and not has_table_privilege('${role}',oid,'SELECT,INSERT,UPDATE,DELETE')
        from pg_class where oid='csl_private.${table}'::regclass`),
      ).toBe("t");
    }
  }
  expect(
    sql(
      "select has_function_privilege('anon','public.csl_messages(uuid,text,uuid,jsonb)','execute')",
    ),
  ).toBe("f");
  expect(sql(file("supabase/messages-testers.sql"))).toBe("3");
  expect(sql(file("supabase/messages-testers.sql"))).toBe("3");
  expect(
    sql(`select string_agg(display_name, ',' order by display_name)
      from public.csl_profiles join csl_private.dm_testers using(user_id)`),
  ).toBe("Lea Santos,Mika Reyes,Noel Diaz");
  // Even accidental enrollment must not override a teacher role.
  sql(`insert into csl_private.dm_testers values ('${teacher}')`);
  expect(rpc(teacher, "inbox").denied).toBe(true);
  expect(rpc(noel, "inbox").friends).toEqual([]);
  expect(rpc(mika, "history", lea).denied).toBe(true);
  denyPair(noel, lea);
  denyPair(noel, lea, mika);
}
function checkMembership() {
  expect(rpc(lea, "inbox").friends).toHaveLength(1);
  if (classroom) {
    sql(`update auth.users set email_confirmed_at=null where id='${lea}'`);
    expect(rpc(mika, "inbox").friends).toEqual([]);
    expect(rpc(lea, "inbox").denied).toBe(true);
    denyPair(mika, lea);
    denyPair(lea, mika);
    sql(`update auth.users set email_confirmed_at=now() where id='${lea}'`);
    expect(rpc(lea, "inbox").friends).toHaveLength(1);
  }
  expect(
    rpc(mika, "send", lea, { request: randomUUID(), text: null, score: 100 })
      .invalid,
  ).toBe(true);
  expect(rpc(mika, "send", lea, { request: randomUUID() }).invalid).toBe(true);
  expect(
    rpc(mika, "send", lea, { request: randomUUID(), text: "a".repeat(1201) })
      .invalid,
  ).toBe(true);
  expect(
    rpc(mika, "send", lea, { request: randomUUID(), text: "   " }).invalid,
  ).toBe(true);
  sql(
    `update public.csl_social_profiles set listed=false where user_id='${lea}'`,
  );
  expect(rpc(mika, "history", lea).denied).toBe(true);
  sql(`update public.csl_social_profiles set listed=true where user_id='${lea}';
      update public.csl_profiles set active=false where user_id='${lea}'`);
  expect(rpc(lea, "inbox").denied).toBe(true);
  expect(rpc(mika, "inbox").friends).toEqual([]);
  sql(`update public.csl_profiles set active=true where user_id='${lea}'`);
}

async function connect(context: BrowserContext, uid: string) {
  const requests: string[] = [];
  let lose: "retry" | "sync" | undefined;
  let lost:
    | { request: string; untilRetry: Promise<void>; release: () => void }
    | undefined;
  await context.route(host + "/rest/v1/rpc/*", async (route) => {
    const req = route.request();
    const name = new URL(req.url()).pathname.split("/").at(-1)!;
    if (!endpoints.has(name)) return route.fallback();
    if (req.method() === "OPTIONS") return route.fallback();
    expect(req.method()).toBe("POST");
    const subject = JSON.parse(
      Buffer.from(
        req.headers().authorization.split(".")[1],
        "base64url",
      ).toString(),
    ).sub;
    expect(subject).toBe(uid);
    const body = req.postDataJSON();
    if (name === messagesRPC) expect(body.p_owner).toBe(uid);
    let response = call(subject, body, name);
    if (name === messagesRPC && body.p_action === "send") {
      const request = body.p_data.request;
      requests.push(request);
      if (lost && lost.request === request) {
        lost.release();
        lost = undefined;
      }
      if (lose) {
        if (lose === "retry") {
          // The database has saved the row. Delay only this sender's matching
          // background receipt until the retry reaches PostgreSQL. Otherwise
          // the normal poll can acknowledge it before the button is clicked.
          let release!: () => void;
          const untilRetry = new Promise<void>((resolve) => {
            release = resolve;
          });
          lost = { request, untilRetry, release };
        }
        lose = undefined;
        response = null;
      }
    }
    if (
      lost &&
      name === messagesRPC &&
      body.p_action === "since" &&
      response?.rows?.some(
        (r: { request: string }) => r.request === lost?.request,
      )
    ) {
      await Promise.race([lost.untilRetry, wait(5000)]);
    }
    await route.fulfill({
      json: response,
      headers: { "access-control-allow-origin": "*" },
    });
  });
  return {
    requests,
    dropReceipt: (recovery: "retry" | "sync" = "retry") => {
      lose = recovery;
    },
  };
}

test("combined test install checks confirmation and rolls back on failure", async () => {
  startDatabase();
  try {
    await installBase();
    const rpc = rpcFor("csl_messages");
    const install = () => sql(messagesSetup());
    sql(`alter table auth.users add column email_confirmed_at timestamptz;
    insert into auth.users(id,email,email_confirmed_at) values
      ('${mika}','student1@example.test',now()),
      ('${lea}','student2@example.test',now()),
      ('${noel}','noel@example.test',null);`);
    expect(install).toThrow(/three confirmed test users/);
    sql(`update auth.users set email_confirmed_at=now();
    insert into public.csl_teachers(user_id) values ('${noel}')`);
    expect(install).toThrow(/three active fictional student accounts/);
    expect(sql("select to_regclass('csl_private.dm_messages') is null")).toBe(
      "t",
    );
    sql(`delete from public.csl_teachers where user_id='${noel}'`);
    expect(install()).toBe("3|t");
    expect(classroomInstall).toThrow(/separate projects/);
    expect(rpc(mika, "history", lea).denied).toBe(true);
    sql(`set role authenticated;set request.jwt.claim.sub='${mika}';
      select public.csl_social_action('send','${lea}',null,0,gen_random_uuid());
      set request.jwt.claim.sub='${lea}';
      select public.csl_social_action('accept','${mika}',null,1,gen_random_uuid());`);
    const msg = { request: randomUUID(), text: "What do chloroplasts do?" };
    expect(rpc(mika, "send", lea, msg).row.text).toBe(msg.text);
    expect(install()).toBe("3|t");
    expect(rpc(lea, "history", mika).rows).toHaveLength(1);
    expect(rpc(noel, "history", lea).denied).toBe(true);
    sql(
      `insert into auth.users(id,email) values ('${teacher}','other@example.org')`,
    );
    expect(install).toThrow(/three confirmed test users/);
  } finally {
    docker(["rm", "--force", db]);
  }
});

if (classroom)
  test("ordinary messages expire at 30 days, report evidence at 90 days and no student can run maintenance", async () => {
    startDatabase();
    try {
      await initializeClassroom();
      sql(`set role authenticated;set request.jwt.claim.sub='${mika}';
      select public.csl_social_action('send','${lea}',null,0,gen_random_uuid());
      set request.jwt.claim.sub='${lea}';
      select public.csl_social_action('accept','${mika}',null,1,gen_random_uuid());`);
      expect(classroomInstall).toThrow(/v2 is already installed/);
      expect(sql("select public.csl_backend_status()->>'message_tools'")).toBe(
        "2",
      );
      for (const text of [
        "G@GO!",
        "b0bo",
        "g.a.g.o",
        "N1GG4",
        "n i g g e r",
        "putaNg ina",
        "fuCk",
        "TANGA",
        "Ｂｉｔｃｈ",
        "sh\u200bit",
      ]) {
        expect(
          rpc(mika, "send", lea, { request: randomUUID(), text }).revise,
          text,
        ).toBe(true);
      }
      const message = rpc(mika, "send", lea, {
        request: randomUUID(),
        text: "Cell membranes regulate transport.",
      }).row;
      expect(rpc(lea, "report", mika, { cursor: message.id }).ok).toBe(true);
      expect(rpc(mika, "report", lea, { cursor: message.id }).invalid).toBe(
        true,
      );
      const other = rpc(mika, "send", lea, {
        request: randomUUID(),
        text: null,
      }).row;
      sql(
        "update csl_private.dm_messages set sent_at=now()-interval '31 days';update csl_private.dm_reports set sent_at=now()-interval '31 days'",
      );
      expect(rpc(lea, "history", mika).rows).toEqual([]);
      expect(rpc(lea, "since", mika, { cursor: 0 }).rows).toEqual([]);
      expect(rpc(lea, "report", mika, { cursor: other.id }).invalid).toBe(true);
      expect(rpc(lea, "inbox").friends[0]).toMatchObject({
        last: null,
        unread: 0,
      });
      const job = sql(
        "select command from cron.job where active and jobname='cozy-messages-retention-v1'",
      );
      expect(job).toBe("select csl_private.purge_classroom_messages()");
      expect(() => sql("set role authenticated;" + job)).toThrow(
        /permission denied/,
      );
      sql(job);
      expect(sql("select count(*) from csl_private.dm_messages")).toBe("0");
      expect(sql("select body from csl_private.dm_reports")).toBe(message.text);
      sql(
        "update csl_private.dm_reports set sent_at=now()-interval '91 days';" +
          job,
      );
      expect(sql("select count(*) from csl_private.dm_reports")).toBe("0");
    } finally {
      docker(["rm", "--force", db]);
    }
  });
test("private Cells thread uses the signed-in Supabase RPC and survives reconnect", async ({
  browser,
  context,
  page,
  baseURL,
  backend,
}, info) => {
  test.setTimeout(150000);
  startDatabase();
  const other = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    baseURL,
  });
  try {
    await test.step("Verified accounts, no table grants, accepted friends only", () =>
      classroom ? initializeClassroom() : initialize());
    await installBackend({ context: other }, async (secondBackend) => {
      backend.communityReady = secondBackend.communityReady = true;
      backend.messagesReady = secondBackend.messagesReady = classroom;
      const student = await connect(context, mika);
      await connect(other, lea);
      const second = await other.newPage();
      const shot = (p: Page, name: string) =>
        p.screenshot({ path: info.outputPath(name + ".png") });
      await test.step("Two independent signed-in students find each other", async () => {
        for (const [p, login] of [
          [page, "student1"],
          [second, "student2"],
        ] as const) {
          await p.goto("./");
          await signIn(p, login);
          await expect(
            p.getByRole("link", { name: "Messages", exact: true }),
          ).toBeVisible();
        }
        const endpoint = host + "/rest/v1/rpc/" + messagesRPC;
        let outage = true;
        let installed = false;
        await page.route(endpoint, async (route) => {
          if (route.request().method() !== "POST") return route.fallback();
          if (!installed)
            return route.fulfill({
              status: 404,
              json: {
                code: "PGRST202",
                message: "Could not find the function",
              },
            });
          if (outage)
            return route.fulfill({
              status: 503,
              json: { message: "Unavailable" },
            });
          return route.fallback();
        });
        await page.getByRole("link", { name: "Messages", exact: true }).click();
        await expect(
          page.getByText(
            classroom
              ? /Messaging is unavailable at your school/
              : /can’t find Messages/,
          ),
        ).toBeVisible();
        await shot(page, "missing");
        installed = true;
        await btn(page, "Check again").press("Enter");
        await expect(btn(page, "Retry now")).toBeVisible();
        outage = false;
        await btn(page, "Retry now").press("Enter");
        const findFriend = page.getByRole("link", {
          name: "Open Science friends",
        });
        await expect(findFriend).toBeVisible();
        await page.setViewportSize({ width: 320, height: 640 });
        await page.evaluate(
          () => (document.documentElement.style.fontSize = "125%"),
        );
        await expect(findFriend).toBeInViewport({ ratio: 1 });
        await expect(page.getByRole("searchbox")).toBeHidden();
        await expect(page.locator(".letter-list .letter-empty p")).toHaveCSS(
          "font-size",
          "20px",
        );
        await shot(page, "first-friend");
        await page.evaluate(
          () => (document.documentElement.style.fontSize = ""),
        );
        await page.setViewportSize({ width: 1280, height: 850 });
        await findFriend.press("Enter");
        await page
          .locator(".friend-card")
          .filter({ hasText: "Lea Santos" })
          .getByRole("button", { name: "Add friend", exact: true })
          .click();
        await expect(btn(page, "Sent (1)")).toBeVisible();
        expect(
          rpc(mika, "send", lea, {
            text: "No access yet",
            request: randomUUID(),
          }).denied,
        ).toBe(true);
        await second
          .getByRole("link", { name: "Science friends", exact: true })
          .click();
        await btn(second, "Invitations (1)").click();
        await expect(btn(second, "Message Mika Reyes")).toHaveCount(0);
        await btn(second, "Accept invitation").click();
        await expect(btn(second, "My friends (1)")).toBeVisible();
        checkMembership();
        await btn(second, "My friends (1)").click();
        const shortcut = btn(second, "Message Mika Reyes");
        await expect(shortcut).toBeVisible();
        await second.evaluate(() =>
          window.scrollTo({ top: 0, behavior: "instant" }),
        );
        await shot(second, "friends");
        for (const [width, theme] of [
          [320, "meadow"],
          [390, "sunset"],
          [768, "aurora"],
        ] as const) {
          await second.setViewportSize({ width, height: 740 });
          await second.evaluate((t) => {
            const el = document.documentElement;
            el.dataset.colorMode = "dark";
            el.dataset.theme = t;
            el.style.fontSize = "125%";
          }, theme);
          await expect(shortcut).toBeVisible();
          await shortcut.scrollIntoViewIfNeeded();
          expect(
            await second.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
          ).toBe(true);
          if (width === 390) await shot(second, "friends-phone");
        }
        await second.setViewportSize({ width: 1440, height: 900 });
        await second.evaluate(() => {
          document.documentElement.style.fontSize = "";
          document.documentElement.dataset.colorMode = "light";
          document.documentElement.dataset.theme = "meadow";
        });
        // A cached friend card must not authorize reading after visibility changes.
        sql(
          `update public.csl_social_profiles set listed=false where user_id='${mika}'`,
        );
        await shortcut.click();
        await expect(
          second.getByText("This conversation is no longer available."),
        ).toBeVisible();
        await expect(input(second)).toHaveCount(0);
        sql(
          `update public.csl_social_profiles set listed=true where user_id='${mika}'`,
        );
        await second.goBack();
        await expect(shortcut).toBeVisible();
        await shortcut.press("Enter");
        await expect(second).toHaveURL(/#\/messages$/);
        await expect(
          second.getByRole("heading", { name: "Mika Reyes" }),
        ).toBeFocused();
        await expect(input(second)).toBeVisible();
        await expect(second.getByText("Send the first message.")).toBeVisible();
        await btn(second, "Back to inbox").click();
        await expect(friend(second, mika)).toBeFocused();
        await second.goBack();
        await expect(shortcut).toBeVisible();
        for (const p of [page, second]) {
          await p.getByRole("link", { name: "Messages", exact: true }).click();
          await expect(btn(p, "Message a friend")).toBeVisible();
        }
        await page.setViewportSize({ width: 390, height: 844 });
        await btn(page, "New message").press("Enter");
        await page.getByRole("searchbox").press("Escape");
        await expect(btn(page, "Message a friend")).toBeVisible();
        await btn(page, "New message").press("Enter");
        await btn(page, "Clear friend search").click();
        await expect(btn(page, "Message a friend")).toBeVisible();
        await btn(page, "New message").press("Enter");
        await page.getByRole("searchbox").fill("Noel");
        await btn(page, "Clear search").press("Enter");
        await expect(page.getByRole("searchbox")).toBeFocused();
        await page.getByRole("searchbox").fill("Lea");
        await friend(page, lea).press("Enter");
        await expect(input(page)).toBeVisible();
        const oneLine = await input(page).evaluate((el) => el.clientHeight);
        await input(page).fill(
          "How does the cell membrane control which molecules move between the cytoplasm and the surrounding solution?",
        );
        await expect(input(page)).toBeInViewport({ ratio: 1 });
        expect(
          await input(page).evaluate((el) => el.clientHeight),
        ).toBeGreaterThan(oneLine);
        await input(page).fill("");
        expect(
          await input(page).evaluate((el) =>
            parseFloat(getComputedStyle(el, "::placeholder").fontSize),
          ),
        ).toBeGreaterThanOrEqual(16);
      });
      const question =
        "Does the cell membrane control what enters and leaves a plant cell?";
      await test.step("Revise a rejected draft, lose a receipt, retry without duplication", async () => {
        expect(
          rpc(mika, "send", lea, { request: randomUUID(), text: "gago" })
            .revise,
        ).toBe(true);
        await input(page).fill("gago");
        await input(page).press("Enter");
        await btn(page, "Edit").click();
        await expect(input(page)).toHaveValue("gago");
        student.dropReceipt();
        await input(page).fill(question);
        await input(page).press("Enter");
        await btn(page, "Retry").click();
        await expect(page.locator(".letter")).toHaveCount(1);
        expect(student.requests).toHaveLength(classroom ? 2 : 3);
        expect(student.requests.at(-1)).toBe(student.requests.at(-2));
        expect(
          rpc(mika, "send", lea, {
            request: student.requests[1],
            text: "different",
          }).invalid,
        ).toBe(true);
        await expect(
          friend(second, mika).locator("strong[aria-label]"),
        ).toHaveText("1", { timeout: 9000 });
        await second.setViewportSize({ width: 390, height: 844 });
        await shot(second, "inbox");
        await second.setViewportSize({ width: 1440, height: 900 });
        await friend(second, mika).click();
        await expect(second.locator(".letter-feed")).toContainText(question);
        await expect.poll(() => rpc(lea, "inbox").friends[0].unread).toBe(0);
      });
      await test.step("Reply, postcard, reduced keyboard area, Back, reconnect and reload", async () => {
        await input(second).fill(
          "Yes. The membrane regulates transport. Try this plant cell question.",
        );
        await btn(second, "Send").click();
        await btn(second, "Add postcard").click();
        await btn(second, "Send Cells postcard").click();
        await expect(btn(page, "Try it")).toBeVisible({ timeout: 9000 });
        await shot(second, "split");
        await page.evaluate(
          () => (document.documentElement.dataset.colorMode = "dark"),
        );
        await input(page).fill("Is it a chloroplast?");
        await input(page).focus();
        await page.setViewportSize({ width: 390, height: 505 });
        await expect(input(page)).toBeInViewport({ ratio: 1 });
        await shot(page, "composer");
        await page.setViewportSize({ width: 390, height: 844 });
        await shot(page, "thread");
        await btn(page, "Try it").click();
        await expect(page.locator(".sample-reader h3")).toBeVisible();
        await page.goBack();
        await expect(input(page)).toHaveValue("Is it a chloroplast?");
        await expect(btn(page, "Try it")).toBeFocused();
        await context.setOffline(true);
        await btn(page, "Send").click();
        await expect(btn(page, "Retry")).toBeVisible();
        await shot(page, "retry");
        await context.setOffline(false);
        await btn(page, "Retry").click();
        await expect(page.locator(".letter")).toHaveCount(4);
        if (classroom) classroomUpgrade();
        else upgrade();
        await page.reload();
        await expect(page.locator(".letter")).toHaveCount(4);
        await expect(btn(page, "Try it")).toHaveCount(1);
        // Reloading an activity must not leave an invisible Back step.
        await btn(page, "Try it").click();
        await expect(page.locator(".sample-reader h3")).toBeVisible();
        await page.reload();
        await expect(page.locator(".letter")).toHaveCount(4);
        await btn(page, "Back to inbox").click();
        await expect(friend(page, lea)).toBeFocused();
        await friend(page, lea).press("Enter");
        await expect(page.locator(".letter")).toHaveCount(4);
        await expect(second.locator(".letter")).toHaveCount(4, {
          timeout: 9000,
        });
      });

      await test.step("Older messages, unread updates and scrolling stay in order", async () => {
        const first = rpc(mika, "history", lea).rows[0].id;
        for (let i = 0; i < 30; i++) {
          const data = rpc(lea, "send", mika, {
            request: randomUUID(),
            text: "Cell organelle discussion " + (i + 1),
          });
          expect(data.row).toBeTruthy();
        }
        const batch = rpc(mika, "since", lea, { cursor: first });
        expect(batch.more).toBeTruthy();
        expect(batch.rows).toHaveLength(25);
        await page.setViewportSize({ width: 320, height: 568 });
        await page.reload();
        await expect(page.locator(".letter")).toHaveCount(25);
        const feed = page.locator(".letter-feed");
        await feed.evaluate((el) => {
          el.scrollTop = 0;
        });
        await btn(page, "Load earlier messages").click();
        await expect(page.locator(".letter")).toHaveCount(34);
        const offset = await feed.evaluate((el) => el.scrollTop);
        expect(offset).toBeGreaterThan(0);
        await input(second).fill("Can we compare the cell wall next?");
        await btn(second, "Send").click();
        await expect(btn(page, "New messages")).toBeVisible({ timeout: 9500 });
        expect(await feed.evaluate((el) => el.scrollTop)).toEqual(offset);
        expect(rpc(mika, "inbox").friends[0].unread).toBeGreaterThan(0);
        await btn(page, "New messages").click();
        await expect.poll(() => rpc(mika, "inbox").friends[0].unread).toBe(0);
        expect(rpc(mika, "seen", lea, { cursor: first }).ok).toBe(true);
        expect(rpc(mika, "inbox").friends[0].unread).toBe(0);
        expect(rpc(mika, "report", lea, { cursor: first }).invalid).toBe(true);
      });
      await test.step("Mute, report, block, revocation and denied requests", async () => {
        await btn(page, "Conversation settings").click();
        await btn(page, "Mute").click();
        await page.reload();
        await expect(page.locator(".letter")).toHaveCount(25);
        await btn(page, "Conversation settings").click();
        await expect(btn(page, "Unmute")).toBeVisible();
        await btn(page, "Report message").click();
        await expect(
          page.getByText(
            classroom ? /Report recorded/ : /Report saved in the test database/,
          ),
        ).toBeVisible();
        await btn(page, "Report message").click();
        if (classroom) {
          classroomUpgrade();
          expect(rpc(mika, "history", lea).rows).toHaveLength(25);
          denyPair(noel, mika);
          denyPair(noel, lea, mika);
        }
        expect(sql("select count(*) from csl_private.dm_reports")).toBe("1");
        await btn(page, "Block friend").click();
        await expect(page.locator(".letter-feed")).toHaveCount(0);
        await expect(second.locator(".letter-feed")).toHaveCount(0, {
          timeout: 9500,
        });
        denyPair(mika, lea);
        denyPair(lea, mika);
        expect(sql("select count(*) from csl_private.dm_pairs")).toBe("1");
        expect(sql("select count(*) from csl_private.dm_messages")).toBe("35");
        sql(
          classroom
            ? "update auth.users set email_confirmed_at=null"
            : "delete from csl_private.dm_testers",
        );
        await expect(second.getByText("Messages unavailable")).toBeVisible({
          timeout: 9000,
        });
        await expect(
          second.getByRole("heading", { name: "Messages unavailable" }),
        ).toBeFocused();
        await expect(
          second.getByRole("link", { name: "Open Science friends" }),
        ).toBeVisible();
        await shot(second, "access");
      });
    });
  } finally {
    await other.close();
    docker(["rm", "--force", db]);
  }
});

if (classroom)
  test("friends see only shared profiles, send four activities and a private photo, reply, react and unsend", async ({
    browser,
    context,
    page,
    baseURL,
    backend,
  }, info) => {
    test.setTimeout(150000);
    startDatabase();
    const other = await browser.newContext({
      baseURL,
      viewport: { width: 1440, height: 900 },
    });
    try {
      await initializeClassroom();
      sql(
        "set role authenticated;set request.jwt.claim.sub='" +
          mika +
          "';select public.csl_social_action('send','" +
          lea +
          "',null,0,gen_random_uuid());set request.jwt.claim.sub='" +
          lea +
          "';select public.csl_social_action('accept','" +
          mika +
          "',null,1,gen_random_uuid());",
      );
      const path = lea + "/avatar.webp";
      sql(
        "update public.csl_profiles set photo_path='" +
          path +
          "',grade=9 where user_id='" +
          lea +
          "';update public.csl_social_profiles set share_grade=false,share_bio=true,share_photo=true where user_id='" +
          lea +
          "';insert into public.csl_preferences(user_id,theme,bio) values('" +
          lea +
          "','meadow','I study tide pools and coral reefs.') on conflict(user_id) do update set bio=excluded.bio;",
      );
      await installBackend({ context: other }, async (remote) => {
        backend.communityReady = remote.communityReady = true;
        backend.messagesReady = remote.messagesReady = true;
        backend.sharedPhotoPaths.push(path);
        await page.route("**/storage/v1/object/sign/csl-avatars/**", (route) =>
          route.request().method() === "GET"
            ? route.fulfill({
                body: readFileSync("public/illustrations/red-panda-print.webp"),
                contentType: "image/webp",
              })
            : route.fallback(),
        );
        const first = await connect(context, mika);
        await connect(other, lea);
        const second = await other.newPage();
        const errors: string[] = [];
        for (const [p, login] of [
          [page, "student1"],
          [second, "student2"],
        ] as const) {
          p.on("pageerror", (e) => errors.push(e.message));
          await p.goto("./");
          await signIn(p, login);
          await p.getByRole("link", { name: "Messages", exact: true }).click();
          await btn(p, "New message").click();
        }
        const shot = (p: Page, name: string) =>
          p.screenshot({
            path: info.outputPath(name + ".png"),
            animations: "disabled",
          });
        await page.setViewportSize({ width: 390, height: 844 });
        await btn(page, "View Lea Santos profile").click();
        const profile = page.getByRole("dialog", { name: "Science friend" });
        await expect(profile).toContainText("tide pools");
        await expect(profile).not.toContainText("Grade 9");
        await expect(profile.locator(".pen-pal img")).toBeVisible();
        const audit = async (p: Page, selector: string) => {
          const result = await new AxeBuilder({ page: p })
            .include(selector)
            .analyze();
          expect(
            result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
          ).toEqual([]);
        };
        await shot(page, "friend");
        await audit(page, ".friend-sheet");
        await page.goBack();
        await expect(profile).toHaveCount(0);
        await friend(page, lea).press("Enter");
        await friend(second, mika).click();
        const header = page.locator(".thread-profile");
        await input(page).fill("A draft before checking a profile");
        await header.click();
        await expect(profile).toContainText("tide pools");
        await page.keyboard.press("Escape");
        await expect(header).toBeFocused();
        await expect(input(page)).toHaveValue(
          "A draft before checking a profile",
        );
        await btn(second, "Mika Reyes View profile").click();
        await expect(second.locator(".friend-name")).toContainText(
          "Mika Reyes",
        );
        await second.keyboard.press("Escape");
        sql(
          "update public.csl_social_profiles set share_photo=false,share_bio=false,share_grade=true where user_id='" +
            lea +
            "';",
        );
        await header.click();
        await expect(profile).toContainText("Grade 9");
        await expect(profile).not.toContainText("tide pools");
        await expect(profile.locator(".pen-pal img")).toHaveCount(0);
        await page.goBack();
        await expect(header.locator("img")).toHaveCount(0);
        await input(page).fill("How do the planets orbit the Sun?");
        await btn(page, "Send").click();
        const last = (p: Page) => p.locator(".letter").last();
        const menu = (p: Page) =>
          last(p).getByRole("button", { name: "Message options" }).click();
        await expect(last(second)).toContainText("planets", { timeout: 9500 });
        await menu(second);
        await btn(second, "React with Great idea").click();
        await expect(
          page.getByRole("img", { name: "Friend reacted with Great idea" }),
        ).toBeVisible({ timeout: 9500 });
        await menu(second);
        await btn(second, "Reply").click();
        await input(second).fill("Gravity keeps them in orbit.");
        await btn(second, "Send").click();
        await expect(last(page).locator(".quoted-line")).toContainText(
          "planets",
          { timeout: 9500 },
        );
        await menu(page);
        await expect(btn(page, "Unsend")).toHaveCount(0);
        await shot(page, "menu");
        await btn(page, "React with Heart").click();
        await expect(
          second.getByRole("img", { name: "Friend reacted with Heart" }),
        ).toBeVisible({ timeout: 9500 });
        await page.evaluate(
          () => (document.documentElement.dataset.colorMode = "dark"),
        );
        await btn(page, "Add postcard").click();
        const picker = page.getByRole("dialog", { name: "Add postcard" });
        for (const label of ["Atoms", "Forces", "Solar System", "Cells"]) {
          await btn(page, label).click();
          await expect(btn(page, "Send " + label + " postcard")).toBeEnabled();
        }
        await shot(page, "pick");
        await audit(page, ".letter-picker");
        await btn(page, "Solar System").press("Enter");
        await btn(page, "Send Solar System postcard").click();
        await expect(btn(second, "Try it")).toBeVisible({ timeout: 9500 });
        await btn(second, "Try it").click();
        await expect(
          second.locator('.sample-dialog[data-branch="earth"] .sample-reader'),
        ).toBeVisible();
        await second.goBack();
        await expect(btn(second, "Try it")).toBeFocused();
        await expect(picker).toHaveCount(0);
        await shot(page, "conversation");
        await shot(second, "desk");
        await audit(second, ".message-desk");
        await audit(page, ".thread");
        for (const [name, branch] of [
          ["Atoms", "chemistry"],
          ["Forces", "physics"],
          ["Cells", "life"],
        ]) {
          await btn(page, "Add postcard").click();
          await btn(page, name).click();
          await btn(page, "Send " + name + " postcard").click();
          await expect(last(page)).toContainText(name + " · ");
          await last(page).getByRole("button", { name: "Try it" }).click();
          await expect(
            page.locator(
              '.sample-dialog[data-branch="' + branch + '"] .sample-reader',
            ),
          ).toBeVisible();
          await page.goBack();
          await expect(page.locator(".sample-dialog")).toHaveCount(0);
        }
        await btn(page, "Add photo").click();
        const file = page.locator('dialog input[type="file"]');
        await file.setInputFiles({
          name: "oops.png",
          mimeType: "image/png",
          buffer: Buffer.from("no image"),
        });
        await expect(btn(page, "Send photo")).toBeDisabled();
        await file.setInputFiles("public/illustrations/island-view.webp");
        await expect(btn(page, "Send photo")).toBeEnabled();
        await shot(page, "photo");
        first.dropReceipt();
        const beforePhoto = first.requests.length;
        await btn(page, "Send photo").click();
        await btn(page, "Retry").click();
        await expect.poll(() => first.requests.length).toBe(beforePhoto + 2);
        expect(first.requests.at(-1)).toBe(first.requests.at(-2));
        await expect(btn(second, "View photo")).toBeVisible({ timeout: 9500 });
        await btn(second, "View photo").click();
        await expect
          .poll(() =>
            second
              .getByAltText("Shared photo", { exact: true })
              .evaluate((n) => (n as HTMLImageElement).naturalWidth),
          )
          .toBeGreaterThan(0);
        await second.keyboard.press("Escape");
        const id = Number(
          sql("select id from csl_private.dm_messages where kind='photo'"),
        );
        expect(rpc(lea, "unsend", mika, { cursor: id }).invalid).toBe(true);
        expect(rpc(noel, "photo", mika, { cursor: id }).denied).toBe(true);
        expect(rpc(lea, "report", mika, { cursor: id }).ok).toBe(true);
        await menu(page);
        await btn(page, "Unsend").click();
        await btn(page, "Unsend for everyone").click();
        await expect(btn(second, "View photo")).toHaveCount(0, {
          timeout: 9500,
        });
        expect(rpc(lea, "photo", mika, { cursor: id }).invalid).toBe(true);
        expect(
          sql(
            "select photo is null from csl_private.dm_messages where id=" + id,
          ),
        ).toBe("t");
        expect(
          sql(
            "select photo is not null from csl_private.dm_reports where message_id=" +
              id,
          ),
        ).toBe("t");
        await page
          .locator(".letter")
          .first()
          .getByRole("button", { name: "Message options" })
          .click();
        await btn(page, "Unsend").click();
        await btn(page, "Unsend for everyone").click();
        await expect(second.locator(".quoted-line")).toContainText(
          "Original message unavailable",
          { timeout: 9500 },
        );
        await page.reload();
        await expect(page.locator(".quoted-line")).toContainText(
          "Original message unavailable",
        );
        await expect(page.locator(".letter-feed")).not.toContainText(
          "How do the planets",
        );
        expect(
          rpc(mika, "send", lea, {
            request: randomUUID(),
            kind: "photo",
            text: null,
            photo: "AAAA",
          }).invalid,
        ).toBe(true);
        expect(
          rpc(mika, "send", lea, {
            request: randomUUID(),
            text: "test",
            reply: id,
          }).invalid,
        ).toBe(true);
        for (const width of [320, 390, 768, 1440, 1920]) {
          await page.setViewportSize({
            width,
            height: width === 320 ? 568 : 850,
          });
          await page.evaluate(
            () => (document.documentElement.style.fontSize = "150%"),
          );
          await expect(input(page)).toBeInViewport({ ratio: 1 });
          await expect(btn(page, "Add photo")).toBeInViewport({ ratio: 1 });
          expect(
            await page
              .locator(".message-desk")
              .evaluate((el) => [el.clientWidth, el.scrollWidth]),
          ).toEqual([width, width]);
          await btn(page, "Add postcard").click();
          expect(
            await picker.evaluate((el) => el.scrollWidth <= el.clientWidth),
          ).toBe(true);
          await page.keyboard.press("Escape");
        }
        await header.click();
        await expect(profile).toBeVisible();
        expect(rpc(lea, "block", mika).ok).toBe(true);
        await expect(profile).toHaveCount(0, { timeout: 9500 });
        await expect(input(page)).toHaveCount(0);
        denyPair(mika, lea);
        expect(errors).toEqual([]);
      });
    } finally {
      await other.close();
      docker(["rm", "--force", db]);
    }
  });

if (classroom)
  test("reopening a conversation cannot restore an unsent quote and the safety upgrade restricts delivery", async ({
    page,
    context,
    backend,
  }, info) => {
    test.setTimeout(90000);
    startDatabase();
    try {
      await initializeClassroom();
      sql(`set role authenticated; set request.jwt.claim.sub='${mika}';
      select public.csl_social_action('send','${lea}',null,0,gen_random_uuid());
      set request.jwt.claim.sub='${lea}';select public.csl_social_action('accept','${mika}',null,1,gen_random_uuid());`);
      const original = rpc(lea, "send", mika, {
        request: randomUUID(),
        text: "Classify the mass of an asteroid.",
      }).row;
      const another = rpc(mika, "send", lea, {
        request: randomUUID(),
        text: "Tectonic plates move slowly.",
        reply: original.id,
      }).row;
      backend.communityReady = backend.messagesReady = true;
      await connect(context, mika);
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto("./");
      await signIn(page, "student1");
      await btn(page, "Toggle navigation").click();
      await page.getByRole("link", { name: "Messages", exact: true }).click();
      await friend(page, lea).click();
      await btn(page, "Message options").first().click();
      await btn(page, "Reply").click();
      await input(page).fill("Keep my draft");
      await expect(page.locator(".letter-quote")).toContainText("asteroid");
      await btn(page, "Back to inbox").click();
      expect(rpc(lea, "unsend", mika, { cursor: original.id }).ok).toBe(true);
      await friend(page, lea).click();
      await expect(page.locator(".quoted-line")).toContainText(
        "Original message unavailable",
      );
      await expect(input(page)).toHaveValue("Keep my draft");
      await expect(page.locator(".letter-quote")).not.toContainText("asteroid");
      await page.screenshot({ path: info.outputPath("stale-after.png") });
      const migrate = () => sql(file("supabase/messages-classroom-v3.sql"));
      expect(migrate()).toContain("3|t");
      expect(migrate()).toContain("3|t");
      expect(classroomUpgrade).toThrow(/Cannot downgrade/);
      expect(classroomInstall).toThrow(/Cannot downgrade/);
      expect(rpc(mika, "inbox").paused).toBe(true);
      sql(
        `insert into csl_private.dm_pilot values ('${mika}'),('${lea}'),('${noel}')`,
      );
      expect(() =>
        sql(`insert into csl_private.dm_messages(user_low,user_high,sender,request_id,kind,body)
        values(least('${lea}'::uuid,'${mika}'::uuid),greatest('${lea}'::uuid,'${mika}'::uuid),'${mika}',gen_random_uuid(),'text','unscreened')`),
      ).toThrow(/Only approved discovery postcards/);
      expect(rpc(teacher, "inbox").denied).toBe(true);
      expect(rpc(lea, "history", mika).rows[0].reply).toBeNull();
      expect(
        rpc(mika, "send", lea, { request: randomUUID(), text: "Unscreened" })
          .invalid,
      ).toBe(true);
      expect(
        rpc(mika, "send", lea, {
          request: randomUUID(),
          text: null,
          kind: "photo",
          photo: "AAAA",
        }).invalid,
      ).toBe(true);
      expect(rpc(mika, "photo", lea, { cursor: another.id }).invalid).toBe(
        true,
      );
      sql(
        `update csl_private.dm_messages set sent_at=now()-interval '30 days'+interval '5 minutes' where id=${another.id}`,
      );
      await page.clock.install();
      await page.reload();
      await expect(page.locator(".letter-compose")).toContainText("screening");
      await expect(input(page)).toHaveCount(0);
      await expect(btn(page, "Add photo")).toHaveCount(0);
      await page.evaluate(
        () => (document.documentElement.style.fontSize = "200%"),
      );
      await btn(page, "Message options").first().click();
      await page.screenshot({ path: info.outputPath("reactions.png") });
      for (const [i, label] of ["Haha", "Heart", "Like", "Wow"].entries()) {
        if (i) await btn(page, "Message options").first().click();
        const action = btn(page, "React with " + label);
        await expect(action).toBeVisible();
        await action.click();
        await expect(page.locator(".stamp-menu")).toHaveCount(0);
        const current = rpc(lea, "history", mika).rows[0];
        expect(current.theirs).toBe(label.toLowerCase());
        const before = rpc(mika, "inbox").friends[0].revision;
        expect(
          rpc(mika, "react", lea, {
            cursor: another.id,
            reaction: current.theirs,
          }).ok,
        ).toBe(true);
        expect(rpc(mika, "inbox").friends[0].revision).toBe(before);
      }
      await page.evaluate(
        () => (document.documentElement.style.fontSize = "100%"),
      );
      await btn(page, "Message options").first().click();
      await btn(page, "Reply").click();
      await btn(page, "Add postcard").click();
      await btn(page, "Send Cells postcard").click();
      await expect(
        page.locator(".letter").last().locator(".quoted-line"),
      ).toContainText("Tectonic");
      await context.setOffline(true);
      await page.clock.fastForward(360000);
      await expect(page.locator(".quoted-line")).toHaveText(
        "Original message unavailable",
      );
      sql(
        `update csl_private.dm_messages set sent_at=now()-interval '31 days' where id=${another.id}`,
      );
      await expect(page.locator(".quoted-line")).toHaveText(
        "Original message unavailable",
        { timeout: 8000 },
      );
      await context.setOffline(false);
      await page.reload();
      await expect(page.locator(".quoted-line")).toHaveText(
        "Original message unavailable",
      );
      await page.screenshot({ path: info.outputPath("safe.png") });
      expect(rpc(lea, "history", mika).rows[0].reply).toBeNull();
      denyPair(noel, lea);
      expect(rpc(lea, "block", mika).ok).toBe(true);
      denyPair(mika, lea);
      denyPair(lea, mika);
    } finally {
      docker(["rm", "--force", db]);
    }
  });

if (classroom)
  test("direct v1 upgrade holds both sides, protects private names and themes and keeps legacy evidence", async ({
    page,
    context,
    backend,
  }, info) => {
    startDatabase();
    try {
      await initializeClassroom(false);
      for (const id of [lea, noel]) {
        sql(`set role authenticated; set request.jwt.claim.sub='${mika}';
          select public.csl_social_action('send','${id}',null,0,gen_random_uuid());
          set request.jwt.claim.sub='${id}';select public.csl_social_action('accept','${mika}',null,1,gen_random_uuid());`);
      }
      const original = rpc(lea, "send", mika, {
        request: randomUUID(),
        text: "What is the mass of a proton?",
      }).row;
      expect(rpc(mika, "report", lea, { cursor: original.id }).ok).toBe(true);
      const migrate = () => sql(file("supabase/messages-classroom-v3.sql"));
      sql("update cron.job set active=false");
      expect(migrate).toThrow(/active hourly/);
      expect(sql("select to_regclass('csl_private.dm_pilot') is null")).toBe(
        "t",
      );
      sql("update cron.job set active=true");
      expect(migrate()).toContain("3|t|t|t");
      expect(migrate()).toContain("3|t|t|t");
      expect(classroomUpgrade).toThrow(/Cannot downgrade/);
      expect(classroomInstall).toThrow(/Cannot downgrade/);
      expect(sql("select body from csl_private.dm_reports")).toBe(
        original.text,
      );
      expect(
        sql("select to_regprocedure('csl_private.dm_webp(bytea)') is null"),
      ).toBe("t");
      for (const role of ["anon", "authenticated"])
        expect(
          sql(
            `select has_table_privilege('${role}','csl_private.dm_pilot','select,insert,update,delete')`,
          ),
        ).toBe("f");
      expect(rpc(mika, "inbox").paused).toBe(true);
      denyPair(mika, lea);
      backend.communityReady = backend.messagesReady = true;
      await connect(context, mika);
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto("./");
      await signIn(page, "student1");
      await page.goto("#/messages");
      await expect(page.getByText(/Sharing is paused/)).toBeVisible();
      await expect(page.locator(".letter-compose")).toHaveCount(0);
      await page.screenshot({ path: info.outputPath("paused.png") });
      sql(`insert into csl_private.dm_pilot values ('${mika}')`);
      expect(rpc(mika, "inbox").friends).toEqual([]);
      denyPair(mika, lea);
      sql(`insert into csl_private.dm_pilot values ('${lea}'),('${noel}')`);
      expect(rpc(mika, "history", lea).rows[0].text).toBe(original.text);
      expect(
        rpc(mika, "customize", lea, {
          theme: "sunset",
          nickname: "Study",
          member: lea,
        }).invalid,
      ).toBe(true);
      expect(
        rpc(mika, "customize", lea, { theme: "photo", nickname: "Study" })
          .invalid,
      ).toBe(true);
      expect(
        rpc(mika, "react", lea, { cursor: original.id, reaction: "bulb" })
          .invalid,
      ).toBe(true);
      expect(
        rpc(mika, "send", lea, { request: randomUUID(), text: "Unscreened" })
          .invalid,
      ).toBe(true);
      expect(
        rpc(mika, "send", lea, {
          request: randomUUID(),
          kind: "photo",
          text: null,
          photo: "AAAA",
        }).invalid,
      ).toBe(true);
      const draft = {
        request: randomUUID(),
        text: null,
        kind: "cells",
        reply: original.id,
      };
      const sent = rpc(mika, "send", lea, draft).row;
      expect(sent.reply.text).toBe(original.text);
      expect(rpc(mika, "send", lea, draft).row.id).toBe(sent.id);
      await page.reload();
      await friend(page, lea).click();
      await btn(page, "Conversation settings").click();
      await page.getByText("Nickname and theme", { exact: true }).click();
      const field = page.getByLabel("Private nickname", { exact: true });
      await field.fill("Fern");
      await page.setViewportSize({ width: 320, height: 375 });
      await expect(field).toBeFocused();
      await page
        .getByLabel("Chat theme", { exact: true })
        .selectOption("sunset");
      await context.setOffline(true);
      await btn(page, "Save for me").click();
      await expect(
        page.getByText(/Couldn’t save. Check your connection/),
      ).toBeVisible();
      await expect(field).toHaveValue("Fern");
      await context.setOffline(false);
      await page.setViewportSize({ width: 320, height: 640 });
      await btn(page, "Save for me").click();
      await expect(page.getByText("Saved for you in this chat.")).toBeVisible();
      await page.screenshot({ path: info.outputPath("appearance.png") });
      await page.keyboard.press("Escape");
      await expect(page.locator(".contact-name")).toHaveText("Fern");
      await expect(page.locator(".thread")).toHaveAttribute(
        "data-paper",
        "sunset",
      );
      const style = (id: string, peer: string) =>
        rpc(id, "inbox").friends.find((f: { key: string }) => f.key === peer);
      expect(style(mika, lea)).toMatchObject({
        nickname: "Fern",
        theme: "sunset",
      });
      for (const f of [style(lea, mika), style(mika, noel)])
        expect(f).toMatchObject({ nickname: null, theme: "meadow" });
      expect(JSON.stringify(rpc(lea, "history", mika))).not.toContain("Fern");
      await page.reload();
      await expect(page.locator(".contact-name")).toHaveText("Fern");
      await page.screenshot({ path: info.outputPath("sunset.png") });
      await btn(page, "Conversation settings").click();
      await page.getByText("Nickname and theme", { exact: true }).click();
      await btn(page, "Reset").click();
      await btn(page, "Save for me").click();
      await expect(page.getByText("Saved for you in this chat.")).toBeVisible();
      expect(style(mika, lea)).toMatchObject({
        nickname: null,
        theme: "meadow",
      });
      await page.keyboard.press("Escape");
      sql(`delete from csl_private.dm_pilot where account='${mika}'`);
      await expect(page.getByText(/Sharing is paused/)).toBeVisible({
        timeout: 9500,
      });
      await expect(page.locator(".letter-feed")).toHaveCount(0);
      denyPair(lea, mika);
    } finally {
      docker(["rm", "--force", db]);
    }
  });

async function deliverySetup() {
  await initializeClassroom(false);
  sql(`create role service_role nologin;
 create publication supabase_realtime;
 set role authenticated; set request.jwt.claim.sub='${mika}';
 select public.csl_social_action('send','${lea}',null,0,gen_random_uuid());
 set request.jwt.claim.sub='${lea}';select public.csl_social_action('accept','${mika}',null,1,gen_random_uuid());`);
  sql(file("supabase/messages-classroom-v3.sql"));
  const migrate = () => sql(file("supabase/messages-classroom-v4.sql"));
  expect(migrate()).toBe("4|paused|f|f|t|t");
  expect(migrate()).toBe("4|paused|f|f|t|t");
  expect(rpc(mika, "inbox").paused).toBe(true);
  sql(
    `insert into csl_private.dm_pilot values ('${mika}'),('${lea}');select csl_private.dm_configure('pilot',false,false)`,
  );
}
const approveTicket = (id: string) => {
  expect(id).toMatch(/^[a-f0-9-]{36}$/);
  return sql(`set role service_role; select public.csl_screen_pass('${id}')`);
};
if (classroom)
  test("delivery v4 checks the exact draft and both members, isolates pulses and preserves reports", async () => {
    startDatabase();
    try {
      await deliverySetup();
      const draft = {
        request: randomUUID(),
        kind: "text",
        text: "Ano ang function ng cell membrane?",
      };
      for (const role of ["anon", "authenticated"]) {
        expect(
          sql(`select has_function_privilege('${role}','public.csl_screen_pass(uuid)','execute')
 or has_function_privilege('${role}','csl_private.dm_configure(text,boolean,boolean)','execute')
 or has_table_privilege('${role}','csl_private.dm_checks','SELECT,INSERT,UPDATE,DELETE')
 or has_table_privilege('${role}','public.csl_mail_signals','INSERT,UPDATE,DELETE')`),
        ).toBe("f");
      }
      expect(rpc(mika, "reserve", lea, draft).invalid).toBe(true);
      expect(rpc(mika, "send", lea, draft).invalid).toBe(true);
      const first = rpc(lea, "send", mika, {
        request: randomUUID(),
        text: null,
        kind: "atoms",
      }).row;
      expect(rpc(mika, "inbox").friends[0].unread).toBe(1);
      expect(rpc(noel, "inbox").paused).toBe(true);
      sql("select csl_private.dm_configure('school',true,true)");
      expect(rpc(teacher, "inbox").denied).toBe(true);
      denyPair(noel, lea);
      const visible = (id: string) =>
        sql(
          `set role authenticated;set request.jwt.claim.sub='${id}';select recipient from public.csl_mail_signals`,
        );
      expect(visible(noel)).toBe("");
      expect(visible(lea)).toBe(lea);
      expect(visible(mika)).toBe(mika);
      expect(rpc(mika, "reserve", lea, { ...draft, text: "gago" }).revise).toBe(
        true,
      );
      const data = { ...draft, reply: first.id };
      const ticket = rpc(mika, "reserve", lea, data).ticket;
      expect(rpc(mika, "commit", lea, data).invalid).toBe(true);
      expect(approveTicket(ticket)).toBe("t");
      expect(approveTicket(ticket)).toBe("f");
      expect(
        rpc(mika, "commit", lea, { ...data, text: "altered" }).invalid,
      ).toBe(true);
      expect(rpc(mika, "commit", lea, draft).invalid).toBe(true);
      expect(rpc(lea, "commit", mika, data).invalid).toBe(true);
      const sent = rpc(mika, "commit", lea, data).row;
      expect(sent.reply.id).toBe(first.id);
      expect(rpc(mika, "reserve", lea, data).row.id).toBe(sent.id);
      expect(rpc(mika, "commit", lea, data).row.id).toBe(sent.id);
      expect(rpc(lea, "since", mika, { cursor: first.id }).rows).toHaveLength(
        1,
      );
      for (const reaction of ["haha", "heart", "like", "wow"]) {
        expect(rpc(lea, "react", mika, { cursor: sent.id, reaction }).ok).toBe(
          true,
        );
        expect(rpc(mika, "history", lea).rows.at(-1).theirs).toBe(reaction);
      }
      expect(rpc(lea, "report", mika, { cursor: sent.id }).ok).toBe(true);
      expect(rpc(mika, "unsend", lea, { cursor: sent.id }).ok).toBe(true);
      expect(rpc(mika, "commit", lea, data).invalid).toBe(true);
      expect(sql("select body from csl_private.dm_reports")).toBe(data.text);
      expect(() =>
        sql(
          `insert into csl_private.dm_messages(user_low,user_high,sender,request_id,kind,body) values('${mika}','${lea}','${mika}',gen_random_uuid(),'text','direct')`,
        ),
      ).toThrow(/screened text/);
      const pending = { ...draft, request: randomUUID() };
      expect(approveTicket(rpc(mika, "reserve", lea, pending).ticket)).toBe(
        "t",
      );
      sql("select csl_private.dm_configure('paused',false,false)");
      expect(rpc(mika, "commit", lea, pending).paused).toBe(true);
      sql("select csl_private.dm_configure('pilot',true,false)");
      expect(rpc(mika, "commit", lea, pending).invalid).toBe(true);
      expect(approveTicket(rpc(mika, "reserve", lea, pending).ticket)).toBe(
        "t",
      );
      sql(
        "update csl_private.dm_checks set created_at=now()-interval '2 minutes'",
      );
      expect(rpc(mika, "commit", lea, pending).invalid).toBe(true);
      for (let n = 0; n < 15; n++)
        expect(rpc(mika, "reserve", lea, pending).ticket).toBeTruthy();
      expect(rpc(mika, "reserve", lea, pending).limited).toBe(true);
      sql(
        "update csl_private.dm_checks set created_at=now()-interval '2 hours';select csl_private.purge_classroom_messages()",
      );
      expect(sql("select count(*) from csl_private.dm_checks")).toBe("0");
      expect(approveTicket(rpc(mika, "reserve", lea, pending).ticket)).toBe(
        "t",
      );
      expect(rpc(lea, "block", mika).ok).toBe(true);
      expect(rpc(mika, "commit", lea, pending).denied).toBe(true);
      denyPair(mika, lea);
    } finally {
      docker(["rm", "--force", db]);
    }
  });

if (classroom)
  test("v4 browser passes only screened text and owner-only paper through the Edge handler", async ({
    page,
    context,
    backend,
  }, info) => {
    startDatabase();
    try {
      await deliverySetup();
      // Exercise fallback if Realtime isn't installed on an isolated project.
      sql(
        "alter publication supabase_realtime drop table public.csl_mail_signals; select csl_private.dm_configure('pilot',true,true)",
      );
      const id = rpc(lea, "send", mika, {
        kind: "cells",
        request: randomUUID(),
        text: null,
      }).row.id;
      backend.communityReady = backend.messagesReady = true;
      await connect(context, mika);
      const config: Record<string, string> = {
        SUPABASE_URL: host,
        SUPABASE_ANON_KEY: "public",
        SUPABASE_SERVICE_ROLE_KEY: "test-role",
        SCHOOL_SCREEN_KEY: "fake",
        SCHOOL_SCREEN_APPROVED: "yes",
      };
      let verdict = "allow";
      let screens = 0;
      const handler = screening(
        (n) => config[n],
        async (url, init) => {
          const data = JSON.parse(String(init.body));
          if (url.endsWith("csl_classroom_messages"))
            return Response.json(call(mika, data, messagesRPC));
          if (url.endsWith("csl_screen_pass"))
            return Response.json(approveTicket(data.p_ticket) === "t");
          if (url.endsWith("moderations")) {
            screens++;
            if (verdict === "unavailable") throw Error("no connection");
            return Response.json({
              results: [{ flagged: false, categories: { violence: false } }],
            });
          }
          if (!url.endsWith("chat/completions")) throw Error("Unknown call");
          return Response.json({
            choices: [
              {
                finish_reason: "stop",
                message: { content: JSON.stringify({ decision: verdict }) },
              },
            ],
          });
        },
      );
      await context.route(
        host + "/functions/v1/screen-message",
        async (route) => {
          const req = route.request();
          if (req.method() !== "POST") return route.fallback();
          const response = await handler(
            new Request(req.url(), {
              method: "POST",
              headers: req.headers(),
              body: req.postData(),
            }),
          );
          return route.fulfill({
            json: await response.json(),
            headers: { "access-control-allow-origin": "*" },
          });
        },
      );
      await page.setViewportSize({ width: 320, height: 610 });
      await page.goto("./");
      await signIn(page, "student1");
      await page.goto("#/messages");
      await friend(page, lea).click();
      await expect(input(page)).toBeVisible();
      await expect(btn(page, "Add photo")).toHaveCount(0);
      await btn(page, "Message options").first().click();
      await btn(page, "Reply").click();
      const note = "Bakit may chloroplast ang plant cells?";
      await input(page).fill(note);
      await page.setViewportSize({ width: 320, height: 358 });
      await expect(input(page)).toBeFocused();
      await expect(btn(page, "Send")).toBeInViewport();
      verdict = "unavailable";
      await input(page).press("Enter");
      await expect(page.getByText(/Screening unavailable/)).toBeVisible();
      expect(rpc(lea, "history", mika).rows).toHaveLength(1);
      verdict = "allow";
      await btn(page, "Retry").click();
      await expect(page.locator(".letter.mine")).toContainText(note);
      expect(rpc(lea, "history", mika).rows.at(-1).reply.id).toBe(id);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.screenshot({ path: info.outputPath("recovered.png") });
      await btn(page, "Conversation settings").click();
      const choose = page.getByLabel("Choose a private background", {
        exact: true,
      });
      const file = "public/illustrations/island-view.webp";
      for (const [state, message] of [
        ["reject", "Choose a nature"],
        ["uncertain", "Safety check inconclusive"],
        ["unavailable", "Screening unavailable"],
        ["allow", "Approved. Only you"],
      ]) {
        verdict = state;
        await choose.setInputFiles(file);
        await expect(page.getByRole("dialog").getByText(message)).toBeVisible();
        const paper = rpc(mika, "paper", lea);
        if (state !== "allow") expect(paper.image).toBeNull();
        else expect(paper.image.length).toBeGreaterThan(100);
        expect(rpc(lea, "paper", mika).image).toBeNull();
        expect(rpc(lea, "inbox").friends[0].paperId).toBeNull();
        expect(rpc(noel, "paper", mika).denied).toBe(true);
      }
      expect(screens).toBe(6);
      await page.keyboard.press("Escape");
      await expect(page.locator(".letter-feed")).toHaveClass(/with-background/);
      await page.reload();
      await expect(page.locator(".letter-feed")).toHaveClass(/with-background/);
      await expect(page.locator(".letter.mine")).toHaveCount(1);
      await page.screenshot({ path: info.outputPath("approved-paper.png") });
      await btn(page, "Conversation settings").click();
      await btn(page, "Remove background").click();
      await expect(page.getByText("Background removed.")).toBeVisible();
      expect(rpc(mika, "paper", lea).image).toBeNull();
      await page.keyboard.press("Escape");
      await expect(page.locator(".letter-feed")).not.toHaveClass(
        /with-background/,
      );
    } finally {
      docker(["rm", "--force", db]);
    }
  });

// The socket carries a hint only. Keep the HTTP-to-Postgres boundary and access checks real.
if (classroom)
  test("recipient-only invalidation triggers fresh, authorized inbox and fallback sync", async ({
    page,
    context,
    backend,
  }) => {
    startDatabase();
    try {
      await deliverySetup();
      backend.messagesReady = backend.communityReady = true;
      await connect(context, mika);
      let emit: (() => void) | undefined, disconnect: (() => void) | undefined;
      let disconnected = false;
      await page.routeWebSocket(
        /wss:.*cozy-backend-test.*realtime/,
        (socket) => {
          socket.onMessage((msg) => {
            const packet = JSON.parse(String(msg));
            const list = Array.isArray(packet);
            const [joinRef, ref, topic, event, payload] = list
              ? packet
              : [
                  packet.join_ref,
                  packet.ref,
                  packet.topic,
                  packet.event,
                  packet.payload,
                ];
            const send = (
              evt: string,
              body: unknown,
              request: string | null = ref,
            ) =>
              socket.send(
                JSON.stringify(
                  list
                    ? [joinRef, request, topic, evt, body]
                    : {
                        topic,
                        event: evt,
                        payload: body,
                        ref: request,
                        join_ref: joinRef,
                      },
                ),
              );
            if (event === "phx_join") {
              if (disconnected) return;
              const subscriptions = payload.config.postgres_changes;
              expect(subscriptions).toEqual([
                {
                  event: "*",
                  schema: "public",
                  table: "csl_mail_signals",
                  filter: "recipient=eq." + mika,
                },
              ]);
              send("phx_reply", {
                status: "ok",
                response: {
                  postgres_changes: [{ ...subscriptions[0], id: 51 }],
                },
              });
              emit = () =>
                send(
                  "postgres_changes",
                  {
                    ids: [51],
                    data: {
                      schema: "public",
                      table: "csl_mail_signals",
                      type: "UPDATE",
                      columns: [
                        { name: "recipient", type: "uuid" },
                        { name: "pulse", type: "uuid" },
                      ],
                      record: { recipient: mika, pulse: randomUUID() },
                      old_record: {},
                      commit_timestamp: new Date().toISOString(),
                    },
                  },
                  null,
                );
              disconnect = () => {
                disconnected = true;
                socket.close({ code: 1000 });
              };
            } else if (event === "heartbeat" || event === "phx_leave")
              send("phx_reply", { status: "ok", response: {} });
          });
        },
      );
      const incoming = () =>
        rpc(lea, "send", mika, {
          kind: "cells",
          text: null,
          request: randomUUID(),
        }).row;
      incoming();
      await page.goto("./");
      await signIn(page);
      await page.goto("#/messages");
      await friend(page, lea).click();
      await expect(page.locator(".letter")).toHaveCount(1);
      await expect.poll(() => !!emit).toBe(true);
      if (!emit || !disconnect) throw Error("Missing realtime handshake");
      const options = btn(page, "Message options").first();
      await page.keyboard.press("Tab");
      await options.focus();
      await expect(page.getByText("Postcards only")).toBeVisible();
      await expect(input(page)).toHaveCount(0);
      const first = await page.locator(".letter").first().elementHandle();
      await page.screenshot({
        path: test.info().outputPath("pilot-before-arrival.png"),
      });
      incoming();
      emit();
      await expect(page.locator(".letter")).toHaveCount(2, { timeout: 2400 });
      await expect(options).toBeFocused({ timeout: 1000 });
      expect(await first.evaluate((node) => node.isConnected)).toBe(true);
      await expect(options).toBeInViewport();
      await expect(btn(page, "New messages")).toBeVisible();
      await page.screenshot({
        path: test.info().outputPath("pilot-new-message.png"),
      });
      const firstId = rpc(mika, "history", lea).rows[0].id;
      expect(
        rpc(lea, "react", mika, { cursor: firstId, reaction: "heart" }).ok,
      ).toBe(true);
      emit();
      await expect(page.getByLabel("Friend reacted with Heart")).toBeVisible();
      await expect(options).toBeFocused();
      await btn(page, "New messages").press("Enter");
      await expect(page.locator(".letter-feed")).toBeFocused();
      await page.setViewportSize({ width: 320, height: 610 });
      await page.evaluate(() => {
        document.documentElement.dataset.colorMode = "dark";
      });
      await expect(btn(page, "Add postcard")).toBeInViewport({ ratio: 1 });
      await expect(btn(page, "Try it").last()).toBeInViewport({ ratio: 1 });
      await page.screenshot({
        path: test.info().outputPath("pilot-phone.png"),
      });
      disconnect();
      incoming();
      await expect(page.locator(".letter")).toHaveCount(3, { timeout: 6500 });
      expect(rpc(lea, "block", mika).ok).toBe(true);
      await expect(page.locator(".letter-feed")).toHaveCount(0, {
        timeout: 6000,
      });
    } finally {
      docker(["rm", "--force", db]);
    }
  });

if (classroom)
  test("v5 Quick Chat upgrades the existing pair, keeps text closed and retries a lost response once", async ({
    page,
    context,
    backend,
    browser,
    baseURL,
  }, info) => {
    startDatabase();
    const other = await browser.newContext({
      baseURL,
      viewport: { width: 1440, height: 840 },
    });
    try {
      await deliverySetup();
      const upgrade = () => sql(file("supabase/classroom-v5-upgrade.sql"));
      const startQuick = () => sql(file("supabase/quick-chat-pilot.sql"));
      const original = rpc(lea, "send", mika, {
        request: randomUUID(),
        kind: "cells",
        text: null,
      }).row;
      sql(
        "select csl_private.dm_configure('pilot',true,false);update cron.job set active=false",
      );
      expect(upgrade).toThrow(/active hourly retention/);
      expect(
        sql(
          "select to_regprocedure('csl_private.dm_phrases()') is null and to_regprocedure('csl_private.visible_students(uuid)') is null",
        ),
      ).toBe("t");
      sql("update cron.job set active=true");
      expect(upgrade()).toBe("5|pilot|f|t|f|t");
      const note = { kind: "quick", request: randomUUID(), phrase: "Hi!" };
      expect(rpc(mika, "send", lea, note).invalid).toBe(true);
      sql("select csl_private.dm_configure('school',false,false)");
      expect(startQuick).toThrow(/Check pilot/);
      sql(
        "select csl_private.dm_configure('pilot',true,false); alter publication supabase_realtime drop table public.csl_mail_signals",
      );
      const ticket = rpc(mika, "reserve", lea, {
        kind: "text",
        request: randomUUID(),
        text: "Test",
      }).ticket;
      expect(startQuick()).toBe("pilot|t|f|f");
      expect(approveTicket(ticket)).toBe("f");
      expect(upgrade()).toBe("5|pilot|t|f|f|t");
      expect(rpc(mika, "history", lea).rows).toEqual([original]);
      expect(rpc(noel, "phrases").denied).toBe(true);
      expect(rpc(teacher, "inbox").denied).toBe(true);
      expect(rpc(mika, "send", noel, note).denied).toBe(true);
      expect(rpc(mika, "send", lea, note, lea).denied).toBe(true);
      for (const invalid of [
        { phrase: "Hello, my phone is 1234" },
        { text: "Hello" },
        { image: "abc" },
        { phrase: "Hi!\u200b" },
        { reply: 9999 },
        { phrase: null },
      ]) {
        expect(rpc(mika, "send", lea, { ...note, ...invalid }).invalid).toBe(
          true,
        );
      }
      for (const kind of ["text", "background"])
        expect(
          rpc(mika, "reserve", lea, {
            kind,
            request: randomUUID(),
            ...(kind === "text" ? { text: "Hi!" } : { image: "x" }),
          }).invalid,
        ).toBe(true);
      expect(() =>
        sql("update csl_private.dm_launch set screened_text=true"),
      ).toThrow(/check constraint/);
      expect(
        sql(
          "select count(*)=count(distinct p) and bool_and(not csl_private.dm_flagged(p)) from unnest(csl_private.dm_phrases()) p",
        ),
      ).toBe("t");
      expect(() =>
        sql(`set request.jwt.claim.sub='${mika}';
        insert into csl_private.dm_messages(user_low,user_high,sender,request_id,kind,body)
        values(least('${mika}'::uuid,'${lea}'::uuid),greatest('${mika}'::uuid,'${lea}'::uuid),'${mika}',gen_random_uuid(),'text','Not in the catalog')`),
      ).toThrow(/approved postcards/);
      const mark = rpc(mika, "inbox").tag;
      expect(rpc(mika, "inbox", null, { known: mark })).toMatchObject({
        unchanged: true,
      });
      const faults: string[] = [];
      await installBackend({ context: other }, async (remote) => {
        backend.messagesReady =
          remote.messagesReady =
          backend.communityReady =
          remote.communityReady =
            true;
        const transport = await connect(context, mika);
        const returning = await connect(other, lea);
        const receiver = await other.newPage();
        let lists = 0;
        await page.setViewportSize({ width: 320, height: 610 });
        for (const [p, login] of [
          [page, "student1"],
          [receiver, "student2"],
        ] as const) {
          p.on("pageerror", (e) => faults.push(e.message));
          p.on("console", (m) => {
            if (m.type() === "error") faults.push(m.text());
          });
          p.on("request", (r) => {
            if (r.url().includes("functions/v1/"))
              faults.push("Unexpected Edge Function call");
            if (r.postData()?.includes("private-search"))
              faults.push("Search escaped");
            if (
              r.url().endsWith(messagesRPC) &&
              r.postDataJSON()?.p_action === "phrases"
            )
              lists++;
          });
          await p.goto("./");
          await signIn(p, login);
          await p.goto("#/messages");
        }
        await friend(page, lea).click();
        await expect(input(page)).toHaveCount(0);
        await btn(page, "Message options").first().click();
        await btn(page, "Reply").click();
        await btn(page, "Choose a message").click();
        const find = page.getByRole("searchbox", { name: "Find a phrase" });
        await find.fill("private-search");
        await expect(page.getByText(/No matching phrase/)).toBeVisible();
        await find.fill("cell");
        await expect(page.locator(".quick-chat .letter-search")).toHaveCSS(
          "display",
          "flex",
        );
        await page.screenshot({ path: info.outputPath("quick.png") });
        await page.setViewportSize({ width: 320, height: 358 });
        await expect(
          btn(page, "Ano ang function ng cell membrane?"),
        ).toBeInViewport();
        await btn(page, "Ano ang function ng cell membrane?").click();
        await expect(btn(page, "Send")).toBeFocused();
        await expect(btn(page, "Send")).toBeInViewport();
        await page.setViewportSize({ width: 390, height: 844 });
        transport.dropReceipt();
        await page.keyboard.press("Enter");
        await btn(page, "Retry").click();
        await expect(page.locator(".letter.mine")).toHaveCount(1);
        expect(transport.requests).toHaveLength(2);
        expect(new Set(transport.requests).size).toBe(1);
        const reply = rpc(lea, "history", mika).rows.at(-1);
        expect(reply.reply.id).toBe(original.id);
        expect(rpc(lea, "inbox").friends[0].unread).toBe(1);
        await friend(receiver, mika).click();
        await expect(receiver.locator(".letter-feed")).toContainText(
          "Ano ang function ng cell membrane?",
        );
        await btn(receiver, "Choose a message").click();
        await btn(receiver, "Salamat!").click();
        returning.dropReceipt("sync");
        await btn(receiver, "Send").click();
        await expect(
          receiver.locator(".letter.mine").filter({ hasText: "Salamat!" }),
        ).toHaveCount(1, { timeout: 12000 });
        await expect(btn(receiver, "Retry")).toHaveCount(0);
        expect(returning.requests).toHaveLength(1);
        await expect(page.locator(".letter-feed")).toContainText("Salamat!", {
          timeout: 12000,
        });
        await btn(page, "Choose a message").click();
        await expect(btn(page, "Hi!")).toBeVisible();
        expect(lists).toBe(2);
        await page.keyboard.press("Escape");
        await page.screenshot({ path: info.outputPath("delivered.png") });
        await page.reload();
        await expect(page.locator(".letter.mine")).toHaveCount(1);
        expect(rpc(mika, "history", lea).rows).toHaveLength(3);
        expect(
          rpc(mika, "send", lea, { ...note, request: reply.request }).invalid,
        ).toBe(true);
        expect(rpc(lea, "report", mika, { cursor: reply.id }).ok).toBe(true);
        expect(rpc(lea, "unsend", mika, { cursor: original.id }).ok).toBe(true);
        expect(rpc(mika, "history", lea).rows[0].reply).toBeNull();
        expect(
          rpc(mika, "customize", lea, { nickname: "Fern", theme: "sunset" }).ok,
        ).toBe(true);
        expect(
          rpc(mika, "inbox", null, { known: mark }).friends[0].nickname,
        ).toBe("Fern");
        expect(rpc(lea, "inbox").friends[0].nickname).toBeNull();
        expect(rpc(mika, "mute", lea, { enabled: true }).ok).toBe(true);
        expect(rpc(lea, "block", mika).ok).toBe(true);
        expect(rpc(mika, "inbox", null, { known: mark }).friends).toEqual([]);
        expect(rpc(mika, "send", lea, note).denied).toBe(true);
        expect(rpc(mika, "history", lea).denied).toBe(true);
      });
      expect(faults).toEqual([]);
      sql("select csl_private.dm_configure('pilot',false,false)");
      expect(rpc(mika, "inbox").quickChat).toBe(false);
      expect(sql("select count(*) from csl_private.dm_reports")).toBe("1");
      expect(sql("select count(*) from csl_private.dm_messages")).toBe("3");
    } finally {
      await other.close();
      docker(["rm", "--force", db]);
    }
  });

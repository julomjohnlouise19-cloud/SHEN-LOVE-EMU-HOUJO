import { readFile, writeFile, readdir } from "node:fs/promises";
import type { Question } from "../src/core/types";
import { defaultRules } from "../src/core/rules";
import { defaultArcadeRules } from "../src/core/arcade";
import { initialState } from "../src/store/seed";
const questions: Question[] = [];
for (const branch of (await readdir("src/data/questions")).sort()) {
  for (const file of (await readdir(`src/data/questions/${branch}`))
    .filter((name) => name.endsWith(".json"))
    .sort()) {
    questions.push(
      ...JSON.parse(
        await readFile(`src/data/questions/${branch}/${file}`, "utf8"),
      ),
    );
  }
}
if (questions.length !== 972)
  throw new Error("Expected the complete reviewed 972-question bank.");
const data = JSON.stringify(questions);
if (data.includes("$csl_bank$"))
  throw new Error("Unexpected SQL delimiter in the authored question bank.");
const quote = (value: unknown) =>
  `'${JSON.stringify(value).replaceAll("'", "''")}'::jsonb`;
const schema = await readFile("supabase/schema.sql", "utf8");
let platform = await readFile("supabase/platform.sql", "utf8");
platform = platform
  .replace(
    "-- @seed-settings@",
    `insert into public.csl_settings(id,rules,game) values(true,${quote(defaultRules)},${quote(defaultArcadeRules)}) on conflict(id) do nothing;`,
  )
  .replace(
    "-- @seed-items@",
    `insert into public.csl_items(id,name,description,price,stock,icon,color,category) select v->>'id',v->>'name',v->>'description',(v->>'price')::int,(v->>'stock')::int,v->>'icon',v->>'color',v->>'category' from jsonb_array_elements(${quote(initialState("", "", 0).items)}) v on conflict(id) do nothing;`,
  );
const originalQuiz = schema.match(
  /create or replace function public\.csl_record_quiz\([\s\S]*?grant execute on function public\.csl_record_quiz\([^;]+;/,
)?.[0];
if (!originalQuiz?.includes("return jsonb_build_object('id',created_id"))
  throw new Error(
    "The quiz award integration must match the validated original RPC.",
  );
const creditedQuiz = originalQuiz
  .replace(
    "declare uid uuid:=auth.uid();",
    "declare uid uuid:=csl_private.actor(p_user_id);",
  )
  .replace(
    "  return jsonb_build_object('id',created_id",
    "  perform csl_private.credit_attempt(created_id);\n  return jsonb_build_object('id',created_id",
  )
  .replace(
    "previous.submitted_answers<>p_answers",
    "csl_private.normalized_answers(previous.submitted_answers)<>csl_private.normalized_answers(p_answers)",
  )
  .replace(
    "    select question into q from csl_private.questions where id=entry->>'question_id';",
    () =>
      "    if entry?'question_version' and (jsonb_typeof(entry->'question_version')='number' and entry->>'question_version' ~ '^[0-9]{1,10}$') is not true then raise exception 'This question version is not valid.'; end if;\n    select question into q from csl_private.question_versions where question_id=entry->>'question_id' and revision=coalesce((entry->>'question_version')::integer,0);",
  );
if (!creditedQuiz.includes("from csl_private.question_versions"))
  throw new Error(
    "Question-version grading must be included in the generated upgrade.",
  );
const seed = `with bank as (select value from jsonb_array_elements($csl_bank$${data}$csl_bank$::jsonb)), seeded as (insert into csl_private.questions(id,question) select value->>'id',value from bank on conflict(id) do update set question=coalesce((select question from public.csl_question_overrides where question_id=excluded.id),excluded.question) returning id) insert into csl_private.question_versions(question_id,revision,question) select value->>'id',0,value from bank, (select count(*) from seeded) s on conflict do nothing;`;
const studio = await readFile("supabase/studio.sql", "utf8");
const suggestions = await readFile("supabase/suggestions.sql", "utf8");
const accounts = await readFile("supabase/accounts.sql", "utf8");
const community = await readFile("supabase/community.sql", "utf8");
const profileStyles = await readFile("supabase/profile-styles.sql", "utf8");
const creditRankings = await readFile("supabase/credit-rankings.sql", "utf8");
const dailyCalendar = await readFile("supabase/daily-calendar.sql", "utf8");
const dailyWheel = await readFile("supabase/daily-wheel.sql", "utf8");
const teacher = await readFile("supabase/teacher.sql", "utf8");
const upgrade = `-- The Cozy Science Lab: existing-project upgrade. Keeps accounts, quiz records, teacher edits and stock.\nbegin;\n${platform}\n${await readFile("supabase/arcade.sql", "utf8")}\n${teacher}\n${creditedQuiz}\n${seed}\n${studio}\n${suggestions}\n${accounts}\n${community}\n${profileStyles}\n${creditRankings}\n${dailyCalendar}\n${dailyWheel}\ncommit;\n`;
// Share the tested conversation operations. The classroom installer has separate
// access rules, a private evidence store and an owner-only retention schedule.
const rehearsal = await readFile("supabase/messages-staging.sql", "utf8");
const sections = rehearsal.split(/^-- @([a-z-]+)@\r?$/m);
function sharedSection(name: string) {
  const i = sections.indexOf(name);
  if (i < 1 || !sections[i + 1]?.trim())
    throw Error("Missing Messages SQL section: " + name);
  return sections[i + 1]
    .trim()
    .replaceAll("public.csl_messages(", "public.csl_classroom_messages(");
}
const status = dailyWheel.match(
  /create or replace function public\.csl_backend_status\([\s\S]+?grant execute on function public\.csl_backend_status\(\) to anon,authenticated;/,
)?.[0];
if (!status?.includes("'classroom_messages'"))
  throw Error("Missing classroom status");
const classroomMessages = (
  await readFile("supabase/messages-classroom.sql.in", "utf8")
).replace(/^-- @([a-z-]+)@\r?$/gm, (_, section: string) =>
  section === "backend-status" ? status : sharedSection(section),
);
if (
  (classroomMessages.match(/^commit;/gm) ?? []).length !== 1 ||
  !classroomMessages.includes("function public.csl_classroom_messages(") ||
  !classroomMessages.includes(
    "create table if not exists csl_private.dm_pairs",
  ) ||
  classroomMessages.includes("@example.test")
)
  throw Error("Invalid classroom Messages migration.");
// One copyable transaction for v4 schools. Keep the two modules independently
// runnable and preserve all previously published migrations byte for byte.
const reads = await readFile("supabase/classroom-reads-v1.sql", "utf8");
const delivery = await readFile("supabase/messages-classroom-v5.sql", "utf8");
const classroomUpgrade =
  reads.replace(/commit;\s*$/, "") + delivery.slice(delivery.indexOf("do $$"));
if (
  (classroomUpgrade.match(/^begin;/gm) ?? []).length !== 1 ||
  (classroomUpgrade.match(/^commit;/gm) ?? []).length !== 1
)
  throw Error("The classroom upgrade must be a single transaction.");
// Extract definitions, never the old installers, seed data or grants. Restore
// the previous policies and RPC bodies without removing columns or records.
const v4 = await readFile("supabase/messages-classroom-v4.sql", "utf8");
function definition(source: string, name: string) {
  const start = source.indexOf("create or replace function " + name + "(");
  const end = source.indexOf("$$;", start);
  if (start < 0 || end < 0) throw Error("Missing recovery function " + name);
  return source.slice(start, end + 3);
}
const recovery = [
  "-- Restore v4 definitions only. Owner-only recovery for a v5 classroom.",
  "begin;",
  "set local lock_timeout='5s';",
  "update csl_private.dm_launch set quick_chat=false,screened_text=false,private_paper=false where singleton;",
  "update csl_private.dm_checks set spent=true where not spent;",
  ...["csl_profiles_read", "csl_attempts_read"].map((policy) => {
    const previous = platform
      .split("\n")
      .find((line) => line.startsWith("create policy " + policy + " "));
    if (!previous?.includes("for select to authenticated using("))
      throw Error("Missing recovery policy " + policy);
    return previous
      .replace("create policy", "alter policy")
      .replace("for select to authenticated using(", "using(");
  }),
  definition(schema, "public.csl_list_records"),
  definition(community, "csl_private.community_visible"),
  definition(community, "public.csl_friend_list"),
  definition(community, "public.csl_classmate_directory"),
  definition(creditRankings, "public.csl_credit_leaderboard"),
  definition(v4, "csl_private.dm_require_postcard"),
  definition(v4, "public.csl_classroom_messages"),
  definition(v4, "csl_private.dm_configure"),
  "notify pgrst,'reload schema';",
  "commit;",
  "select audience,quick_chat,screened_text,private_paper from csl_private.dm_launch;",
  "",
].join("\n");
const outputs = {
  "supabase/classroom-v5-recovery.sql": recovery,
  "supabase/classroom-v5-upgrade.sql":
    "-- The Cozy Science Lab · v4 to v5. Generated by backend:sql. Run the entire file once.\n" +
    classroomUpgrade,
  "supabase/messages-classroom-v1.sql": classroomMessages,
  "supabase/daily-wheel-upgrade.sql": `-- Existing platform-3 classroom: one daily wheel reward in shared class credits.\n-- Keeps accounts, balances, records, reservations and all device practice history.\nbegin;\n${dailyWheel}\ncommit;\n`,
  "supabase/daily-rewards-upgrade.sql": `-- Existing community-v2 classroom: seven-week class-credit calendar, credit rankings and authorized banner reads.\n-- Preserves accounts, balances, records, stock, friendships and privacy choices.\nbegin;\n${profileStyles}\n${creditRankings}\n${dailyCalendar}\ncommit;\n`,
  "supabase/credit-rankings-upgrade.sql": `-- Existing community-v2 classroom: current class-credit rankings and shared profile designs.\n-- Preserves accounts, wallets, stock, reservations, quiz records, friendships and opt-outs.\nbegin;\n${profileStyles}\n${creditRankings}\ncommit;\n`,
  "supabase/profile-styles-upgrade.sql": `-- Existing community-v2 classroom: optional shared profile designs.\n-- Keeps all accounts, photos, learning records, supplies and existing privacy choices.\nbegin;\n${profileStyles}\ncommit;\n`,
  "supabase/community-upgrade.sql": `-- Existing platform-3 classroom: run this entire additive script in SQL Editor.\n-- Preserves accounts, photos, quiz records, credits, supplies and private profile data.\nbegin;\n${community}\ncommit;\n`,
  "supabase/accounts-upgrade.sql": `-- Existing platform-3 project: run the entire additive script in SQL Editor.\n-- Preserves accounts, quiz evidence, balances, stock and reservations.\nbegin;\ndo $$ begin if to_regclass('public.csl_preferences') is null then raise exception 'Install the Studio upgrade before the account-details upgrade.'; end if; end $$;\n${teacher}\n${accounts}\ncommit;\n`,
  "supabase/suggestions-upgrade.sql": `-- Existing classroom project: run this entire additive script. Preserves all existing records.\nbegin;\n${suggestions}\ncommit;\n`,
  "supabase/setup.sql": `${schema}\n${upgrade}`,
  "supabase/upgrade.sql": upgrade,
  "supabase/studio-upgrade.sql": `-- Existing platform-2 project: copy this entire file into SQL Editor and Run.\n-- Preserves accounts, answers, scores, credits, stock and teacher edits.\nbegin;\ndo $$ begin if to_regclass('public.csl_arcade_sessions') is null then raise exception 'Install the complete setup.sql first.'; end if; end $$;\n${studio}\n${suggestions}\ncommit;\n`,
};
if (process.argv.includes("--check")) {
  for (const [path, sql] of Object.entries(outputs))
    if ((await readFile(path, "utf8")) !== sql)
      throw new Error(`Run npm run backend:sql to refresh ${path}.`);
} else
  for (const [path, sql] of Object.entries(outputs)) await writeFile(path, sql);
console.log(
  `Supabase setup SQL ${process.argv.includes("--check") ? "verified" : "generated"}: ${questions.length} canonical cards.`,
);

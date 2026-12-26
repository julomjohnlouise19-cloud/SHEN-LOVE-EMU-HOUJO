// The caller owns a network-isolated, disposable database. No hosted client.
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";

export async function verifyClassroomUpgrade(
  sql: (input: string) => string,
  concurrent: (input: string) => Promise<string>,
) {
  const apply = (name: string) =>
    sql(readFileSync("supabase/" + name + ".sql", "utf8"));
  const uid = (i: number) =>
    "f0000000-0000-4000-8000-" + String(i).padStart(12, "0");
  const login = (i: number) =>
    `reset role; set role authenticated; set request.jwt.claim.sub='${uid(i)}';`;
  sql(`create role service_role nologin;
    create publication supabase_realtime;
    alter table auth.users add column email_confirmed_at timestamptz;
    create schema cron;
    create table cron.job(jobname text primary key,schedule text,command text,active boolean default true);
    create function cron.schedule(text,text,text) returns bigint language sql as $$
      insert into cron.job(jobname,schedule,command) values($1,$2,$3)
      on conflict(jobname) do update set schedule=excluded.schedule,command=excluded.command returning 1::bigint
    $$;
    insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data)
      select ('f0000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,'read'||i||'@example.test',now(),
        jsonb_build_object('display_name','Lab learner '||i,'grade',7+i%4) from generate_series(1,53) i;
    insert into public.csl_teachers(user_id) values('${uid(52)}');
    update public.csl_profiles set active=false where user_id='${uid(53)}';
    update public.csl_social_profiles set share_grade=true where user_id between '${uid(1)}' and '${uid(25)}';
    update public.csl_social_profiles set listed=false where user_id='${uid(51)}';
    insert into csl_private.friendships(user_low,user_high,requested_by,status)
       select '${uid(1)}',user_id,user_id,'accepted' from public.csl_profiles where user_id between '${uid(2)}' and '${uid(31)}';
    insert into csl_private.friendships(user_low,user_high,requested_by,status,blocked_by)
       values('${uid(1)}','${uid(32)}','${uid(1)}','blocked','${uid(1)}');
    insert into public.csl_quiz_attempts(user_id,client_run_id,deck_id,level,mode,started_at,submitted_answers,responses,correct,total)
       select user_id,gen_random_uuid(),'life.cells','medium','practice',now(),'[]','[]',3,5 from public.csl_profiles where user_id between '${uid(1)}' and '${uid(53)}';`);
  apply("messages-classroom-v1");
  apply("messages-classroom-v3");
  apply("messages-classroom-v4");
  const state = () =>
    sql(`${login(1)}
    select public.csl_credit_leaderboard('school',20)-'server_now';
    select public.csl_credit_leaderboard('friends',20)-'server_now';
    select public.csl_credit_leaderboard('school',0,7)-'server_now';
    select public.csl_classmate_directory('lab learner',false,20);
    select public.csl_social_home();
    select public.csl_friend_list('friends',20);
    select public.csl_friend_list('blocked');
    select jsonb_agg(r) from public.csl_list_records() r;
    ${login(52)}
    select jsonb_agg(r) from public.csl_list_records(20,20) r;
    reset role;
    select count(*),sum(credits) from public.csl_wallets;
    select count(*) from public.csl_credit_ledger;`);
  const baseline = state();
  for (let i = 0; i < 2; i++) {
    if (
      apply("classroom-v5-upgrade").trim() !== "5|paused|f|f|f|t" ||
      state() !== baseline
    )
      throw Error(
        "Upgrade changed visibility, paging, balances, records or launch state",
      );
  }
  sql(`set role anon;
    select public.test_denied('select public.csl_list_records()');
    select public.test_denied('select public.csl_credit_leaderboard()');
    ${login(1)}
    select public.test_denied('select * from csl_private.visible_students(auth.uid())');
    select public.test_denied('select csl_private.dm_phrases()');
    select public.test_denied('select * from csl_private.dm_launch');
    select public.test_assert((select count(*)=1 and bool_and(user_id=auth.uid()) from public.csl_list_records()),'only my own attempt');
    select public.test_assert((select count(*)=1 from public.csl_profiles),'my profile');
    select public.test_assert((public.csl_classmate_directory('lab learner')->>'total')::int=48,'exclude self, blocked, paused, teacher and unlisted');
    ${login(52)}
    select public.test_assert((select count(*)=20 from public.csl_list_records(20,20)),'teacher page');
    ${login(53)}
    select public.test_assert(not exists(select from public.csl_quiz_attempts),'paused direct records');
    select public.test_assert(not exists(select from public.csl_list_records()),'paused RPC');
    reset role;
    insert into csl_private.dm_pilot values('${uid(1)}'),('${uid(2)}');
    select csl_private.dm_configure('pilot',false,false);`);
  apply("quick-chat-pilot");
  const req = randomUUID();
  const send = `${login(1)} select public.csl_classroom_messages(auth.uid(),'send','${uid(2)}',
    '{"kind":"quick","phrase":"Salamat!","request":"${req}"}')->'row'->>'id';`;
  const ids = await Promise.all([
    concurrent(send),
    concurrent(send),
    concurrent(send),
  ]);
  if (new Set(ids).size !== 1 || !Number(ids[0]))
    throw Error("Concurrent delivery did not return one receipt");
  const seen = `${login(2)} select public.csl_classroom_messages(auth.uid(),'seen','${uid(1)}','{"cursor":${Number(ids[0])}}');reset role;
    select xmin from csl_private.dm_member_state where member='${uid(2)}';`;
  if (sql(seen) !== sql(seen))
    throw Error("Repeated seen marker rewrote the row");
  sql(`select public.test_assert((select count(*)=1 from csl_private.dm_messages),'single concurrent delivery');
       select public.test_assert(not exists(select from csl_private.dm_checks),'no processor ticket');
       select csl_private.dm_configure('pilot',false,false);
       ${login(1)}
       select public.test_assert(public.csl_classroom_messages(auth.uid(),'send','${uid(2)}',
        jsonb_build_object('kind','quick','phrase','Hi!','request',gen_random_uuid()))->>'invalid'='true','postcard rollback');
       select public.test_assert(public.csl_classroom_messages(auth.uid(),'history','${uid(2)}')->'rows'->0->>'text'='Salamat!','preserve history');`);
  const prior = state();
  apply("quick-chat-pilot");
  if (
    apply("classroom-v5-recovery").trim() !== "pilot|f|f|f" ||
    state() !== prior
  )
    throw Error(
      "Recovery did not restore closed v4 and the original read results",
    );
  sql(`${login(1)} select public.test_assert(public.csl_classroom_messages(auth.uid(),'history','${uid(2)}')->'rows'->0->>'text'='Salamat!','v4 reads retained history');
    select public.test_assert(public.csl_classroom_messages(auth.uid(),'send','${uid(2)}',
        jsonb_build_object('kind','quick','phrase','Hi!','request',gen_random_uuid()))->>'invalid'='true','v4 denies Quick Chat');`);
  if (
    apply("classroom-v5-upgrade").trim() !== "5|pilot|f|f|f|t" ||
    state() !== prior
  )
    throw Error("Reapplying after recovery changed records");
  console.log(
    "Classroom v5 passed: clean install, upgrade twice, role and result parity, simultaneous retries, unchanged read marker, closed text and rollback.",
  );
}

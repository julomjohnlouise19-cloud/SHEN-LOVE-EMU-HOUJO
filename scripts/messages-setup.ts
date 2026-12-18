// Combine the two opt-in migrations in one transaction for a fresh test project.
// Keep both sources independently usable. This script never connects to a database.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

function migration(name: string) {
  const sql = readFileSync(`supabase/messages-${name}.sql`, "utf8");
  const body = sql.split(/^(?:begin|commit);\r?$/m);
  if (body.length !== 3) throw Error(`Check transaction boundaries in ${name}`);
  return body[1].trim();
}

export function messagesSetup() {
  return `-- The Cozy Science Lab | Private test project only
-- Create and confirm the three fictional users in Authentication first.
begin;
do $check$
begin
  if (select count(*) from auth.users) <> 3 or
     (select count(distinct email) from auth.users
       where email in ('student1@example.test','student2@example.test','noel@example.test')
       and email_confirmed_at is not null) <> 3 then
    raise exception 'Use a separate project with only the three confirmed test users. Keep existing accounts intact.';
  end if;
end $check$;

${migration("staging")}

${migration("testers")}

commit;
select count(*) as enrolled_testers,
       to_regprocedure('public.csl_messages(uuid,text,uuid,jsonb)') is not null as messages_installed
from csl_private.dm_testers;
`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  process.stdout.write(messagesSetup());

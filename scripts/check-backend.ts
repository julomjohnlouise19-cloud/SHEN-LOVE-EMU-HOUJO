import { createClient } from "@supabase/supabase-js";
import { classroomOrigin, readCloudConfig } from "../src/core/cloud-config";
import { emailReadiness } from "./connected-services";

function report(title: string, message: string, warning = false) {
  if (process.env.GITHUB_ACTIONS === "true")
    console.log(
      `::${warning ? "warning" : "notice"} title=${title}::${message}`,
    );
  else console.log(title + " — " + message);
}

try {
  const config = readCloudConfig(process.env);
  if (!config.enabled && process.argv.includes("--require-cloud"))
    throw new Error(
      "Select the cloud build and add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY under Settings → Secrets and variables → Actions → Variables.",
    );
  if (!config.enabled) {
    console.log("Local demo build selected. No cloud connection is required.");
  } else {
    const client = createClient(config.url, config.publishableKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: {
        fetch: (url, init) =>
          fetch(url, { ...init, signal: AbortSignal.timeout(20000) }),
      },
    });
    const { data, error } = await client.rpc("csl_backend_status");
    if (error) {
      const code = /^[A-Za-z0-9_-]{1,32}$/.test(error.code ?? "")
        ? error.code
        : "request failed";
      const reason = /invalid api key/i.test(error.message)
        ? "Supabase rejected the publishable key. Copy the current publishable key into VITE_SUPABASE_PUBLISHABLE_KEY."
        : code === "PGRST202" || code === "42883"
          ? "The database setup function is missing. Run the complete supabase/setup.sql in this project's SQL Editor."
          : "Check the public project URL/key, project availability, and that supabase/setup.sql succeeded.";
      throw new Error(`Cloud deployment blocked (${code}). ${reason}`);
    }
    if (data?.version !== 1 || data?.questions !== 972)
      throw new Error(
        "Cloud deployment blocked: run the complete supabase/setup.sql in this project's SQL Editor. The installed backend must report version 1 and 972 questions.",
      );
    if (
      process.argv.includes("--require-cloud") &&
      new URL(config.url).origin === classroomOrigin &&
      data.classroom_messages === 1 &&
      (data.message_tools !== 3 || data.postcard_guard !== true)
    )
      throw new Error(
        "School Messages still needs the reviewed supabase/messages-classroom-v3.sql safety hold. Check the guard and retention before releasing the site.",
      );
    const installedPlatform = data?.platform;
    if (!Number.isInteger(installedPlatform) || installedPlatform < 2)
      throw new Error(
        "Deployment needs the classroom backend. Run the complete supabase/upgrade.sql in SQL Editor and check that csl_backend_status() reports platform 2 or newer. See docs/STUDIO_UPGRADE.md.",
      );
    console.log(
      `Cloud backend is reachable: schema version 1, classroom platform ${installedPlatform} and all 972 questions. No private key was used.`,
    );
    if (process.env.GITHUB_ACTIONS === "true")
      console.log(
        `::notice title=Verified classroom backend::Schema 1, platform ${installedPlatform}, 972 questions. ${installedPlatform >= 3 ? "Advanced Teacher Studio is enabled." : "Login/design are ready. Run supabase/studio-upgrade.sql to enable advanced archive, record-health and teaching-role tools."}`,
      );
    const inbox = await client.rpc("csl_suggestions_status");
    const communityNotice =
      Number(data.community) >= 2
        ? "Existing-account friends, learning cards and recent activity (community version 2) are installed. Credit rankings have a separate capability check."
        : "Student leaderboard and Science friends need supabase/community-upgrade.sql. Existing classroom features remain available.";
    console.log(communityNotice);
    const creditNotice =
      Number(data.credit_rankings) >= 1
        ? "Current class-credit leaderboard is installed."
        : "Current class-credit rankings need supabase/credit-rankings-upgrade.sql. Existing wallets and learning records are preserved.";
    console.log(creditNotice);
    const calendarNotice =
      Number(data.daily_calendar) >= 1
        ? "Seven-week class-credit calendar is installed."
        : "Daily class-credit claims need supabase/daily-rewards-upgrade.sql. The 49-day preview remains available; no local class credits are created.";
    console.log(calendarNotice);
    const wheelNotice =
      Number(data.daily_wheel) >= 1
        ? "Server-owned daily wheel class credits are installed."
        : "The daily class-credit wheel needs supabase/daily-wheel-upgrade.sql. Accounts, calendars and existing balances remain intact.";
    console.log(wheelNotice);
    if (process.env.GITHUB_ACTIONS === "true")
      console.log(`::notice title=Daily class-credit wheel::${wheelNotice}`);
    if (process.env.GITHUB_ACTIONS === "true")
      console.log(
        `::notice title=Daily class-credit calendar::${calendarNotice}`,
      );
    if (process.env.GITHUB_ACTIONS === "true")
      console.log(
        `::notice title=Class-credit ranking activation::${creditNotice}`,
      );
    const profileStyleNotice =
      Number(data.profile_styles) >= 1
        ? "Authorized profile decoration reads and explicitly shared banners (profile styles version 1) are installed."
        : "Personal banners save to existing accounts. Teacher/classmate banner views need the bridge included in supabase/credit-rankings-upgrade.sql, or profile-styles-upgrade.sql alone.";
    console.log(profileStyleNotice);
    if (process.env.GITHUB_ACTIONS === "true")
      console.log(
        `::notice title=Profile design sharing::${profileStyleNotice}`,
      );
    if (process.env.GITHUB_ACTIONS === "true")
      console.log(
        `::notice title=Classroom connections activation::${communityNotice}`,
      );
    if (process.env.GITHUB_ACTIONS === "true")
      console.log(
        `::notice title=Scientist profile details::${Number(data.accounts) >= 1 ? "Enhanced teacher profile details are installed." : "Name, class, photos, bans and pickup messages work with the current backend. Run supabase/accounts-upgrade.sql to enable teacher email, biography and signup-agreement details."}`,
      );
    const inboxReady = !inbox.error && inbox.data?.version === 1;
    const inboxNotice = inboxReady
      ? "Classroom suggestion inbox version 1 is installed."
      : "Suggestion inbox not installed yet. Run supabase/suggestions-upgrade.sql to activate classroom delivery. Other features remain available.";
    console.log(inboxNotice);
    if (process.env.GITHUB_ACTIONS === "true")
      console.log(`::notice title=Suggestion inbox activation::${inboxNotice}`);
    if (installedPlatform < 3)
      console.log(
        "The login and design update is compatible with this installed backend. Advanced archive, record-health and teaching-role tools activate after the owner runs supabase/studio-upgrade.sql. See docs/STUDIO_UPGRADE.md.",
      );
    // Keep guest practice and established accounts available during an outage.
    try {
      const issues = await emailReadiness(config);
      report(
        "Account readiness",
        issues.length
          ? "Check these Supabase Auth settings before enrolling students — " +
              issues.join(", ") +
              ". See docs/EMAIL_CODE_SETUP.md."
          : "Email sign-in, registrations and required email confirmation are enabled. Delivery was not tested.",
        issues.length > 0,
      );
    } catch {
      report(
        "Account readiness",
        "Could not verify the public Supabase Auth settings.",
        true,
      );
    }
    report(
      "Private Messages",
      data.classroom_messages === 1
        ? data.message_tools === 3 && data.postcard_guard === true
          ? "Postcard guard installed. Verify access separately."
          : "The school needs the v3 safety hold before release."
        : "The optional school Messages service is not installed.",
    );
  }
} catch (error) {
  const message =
    error instanceof Error
      ? error.message
      : "Cloud configuration could not be verified.";
  if (process.env.GITHUB_ACTIONS === "true") {
    const escaped = message
      .replaceAll("%", "%25")
      .replaceAll("\r", "%0D")
      .replaceAll("\n", "%0A");
    console.error(`::error title=Supabase setup::${escaped}`);
  } else console.error(message);
  process.exitCode = 1;
}

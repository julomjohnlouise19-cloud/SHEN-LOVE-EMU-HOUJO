import { classCredits } from "./store/platform";
import { showMessages, touchCommunityActivity } from "./store/community";
import { cloudEnabled, passwordRecoveryActive } from "./store/cloud";
import { passwordRecoveryModal, authModal } from "./ui/auth";
import { updateCloudNotices } from "./ui/cloud-status";
import "./styles/main.css";
import "./styles/refresh.css";
import "./styles/studio.css";
import "./styles/discovery.css";
import "./styles/friendly.css";
import "./styles/mobile.css";
import "./styles/accounts.css";
import "./styles/community.css";
import "./styles/about.css";
import "./styles/profile-design.css";
import "./styles/activities.css";
import "./styles/daily-calendar.css";
import "./styles/readability.css";
import "./styles/dark-mode.css";
import "./styles/site-help.css";
import "./styles/palettes.css";
import "./styles/profile-setup.css";
import "./styles/dark-complete.css";
import "./styles/growth.css";
import "./styles/study-discoveries.css";
import "./styles/diary-art.css";
import "./styles/my-lab.css";
import "./styles/activities-map.css";
import "./styles/study-focus.css";
import "./styles/account-recovery.css";
import "./styles/panel-consistency.css";
import "./styles/welcome.css";
import "./styles/interactions.css";
import "./styles/subject-art.css";
import "./styles/profile-photo.css";
import "./styles/tools.css";
import "./styles/study-flow.css";
import "./styles/field-guide.css";
import { loadExperience, applyExperience } from "./store/experience";
import { loadColorMode, loadDeviceColorMode } from "./store/color-mode";
import { loadProfileDesign } from "./store/profile-design";
import { loadAppearance } from "./store/preferences";
import {
  initStore,
  subscribe,
  getState,
  currentUser,
  exportBackup,
  clearInvalidSession,
  logout,
} from "./store";
import { h, toast, button, download, modal } from "./ui/dom";
import { jerryLauncher } from "./ui/tools";
import { mountDiscovery } from "./ui/discovery";
import { welcomeHub } from "./ui/welcome";
import { APP_NAME, brandLink } from "./ui/branding";
import { updateConnectionNotices } from "./ui/connectivity";
import {
  connectRenderer,
  go,
  entryDestination,
  welcomeRoute,
} from "./ui/actions";
const app = document.querySelector<HTMLDivElement>("#app")!;
await loadDeviceColorMode()
  .then((mode) => {
    document.documentElement.dataset.colorMode = mode;
  })
  .catch(() => undefined);
document.querySelector(".skip-link")?.addEventListener("click", (event) => {
  event.preventDefault();
  const main = document.querySelector<HTMLElement>("#main");
  main?.focus();
  main?.scrollIntoView({ block: "start" });
});
app.replaceChildren(
  h(
    "div",
    { class: "loading-screen" },
    brandLink("#/welcome"),
    h("span", { class: "loading-flower" }, "✳"),
    h("h1", null, "Getting your little lab ready…"),
    h("p", null, "A little wonder is on its way."),
  ),
);
let labLayout: typeof import("./ui/shell") | undefined;
let renderId = 0,
  scheduled = false,
  initialized = false;
let renderedUserId: string | undefined;
let returningToIsland = false;
let arriving = false;
let activeRoute = "";
async function render() {
  const id = ++renderId;
  const route = location.hash;
  const path = route.slice(1).split("?")[0] || "/";
  // Activities and Study Room normalize their own query via replaceState.
  // Discard only obsolete renders or navigation to a different page.
  const obsolete = () =>
    id !== renderId || path !== (location.hash.slice(1).split("?")[0] || "/");
  if (
    path === "/arcade" ||
    path.startsWith("/arcade/") ||
    path === "/teacher/games"
  ) {
    go(path === "/teacher/games" ? "/teacher/reports" : "/island");
    return;
  }
  const user = currentUser();
  if (user) void touchCommunityActivity();
  const identityChanged = renderedUserId !== user?.id;
  if (identityChanged) {
    arriving = !!user && !renderedUserId && user.id !== "guest";
    if (renderedUserId) app.replaceChildren();
    activeRoute = "";
    applyExperience();
    if (user) void loadExperience(user.id).catch(() => undefined);
    document.documentElement.dataset.theme = "meadow";
    if (user)
      void loadColorMode(user.id)
        .then((mode) => {
          if (currentUser()?.id === user.id)
            document.documentElement.dataset.colorMode = mode;
        })
        .catch(() => undefined);
    if (user)
      void loadAppearance(user.id).then((value) => {
        if (currentUser()?.id === user.id)
          document.documentElement.dataset.theme = value.theme;
      });
    if (user) void loadProfileDesign(user.id).catch(() => undefined);
    labLayout?.resetNavigation();
    if (renderedUserId) {
      document.querySelector("#toasts")?.replaceChildren();
      document
        .querySelectorAll<HTMLDialogElement>("dialog[open]")
        .forEach((dialog) => {
          dialog.close();
          dialog.remove();
        });
    }
    renderedUserId = user?.id;
  }
  if (!user) {
    clearInvalidSession();
    if (path !== "/welcome")
      history.replaceState(
        null,
        "",
        `#${welcomeRoute(location.hash.slice(1) || "/")}`,
      );
    if (activeRoute !== location.hash || !app.querySelector(".welcome-hub"))
      app.replaceChildren(welcomeHub());
    activeRoute = location.hash;
    document.title = `Welcome · ${APP_NAME}`;
    if (passwordRecoveryActive()) passwordRecoveryModal();
    if (identityChanged)
      app.querySelector<HTMLElement>("#main")?.focus({ preventScroll: true });
    return;
  }
  if (path === "/welcome") {
    go(
      entryDestination(
        user.role === "admin" ? (cloudEnabled ? "/teacher" : "/admin") : "/",
      ),
    );
    return;
  }
  // Do not replace a live composer when a tab regains focus.
  if (
    !identityChanged &&
    path === "/messages" &&
    app.querySelector(".message-desk")
  )
    return;
  // Signed-out students can take the three-question preview without fetching
  // the class navigation, rewards and guide. The worker still caches every route.
  if (!labLayout) {
    try {
      labLayout = await import("./ui/shell");
    } catch {
      if (obsolete() || currentUser()?.id !== user.id) return;
      app.replaceChildren(
        h(
          "main",
          { id: "main", class: "loading-screen" },
          h("h1", null, "Couldn’t load My lab"),
          h(
            "p",
            { role: "status" },
            "Check your connection and try again. Retrying won’t clear your progress.",
          ),
          button("Try again", () => location.reload(), "button primary"),
        ),
      );
      return;
    }
    if (obsolete() || currentUser()?.id !== user.id) return;
  }
  const { shell, empty } = labLayout;
  let page: HTMLElement;
  let openReading: (() => void) | undefined;
  let restoreIsland: ((page: HTMLElement) => void) | undefined;
  try {
    if (path === "/") page = (await import("./ui/dashboard")).dashboard();
    else if (
      path === "/messages" &&
      (import.meta.env.VITE_MESSAGES_PREVIEW === "true" ||
        import.meta.env.VITE_CLASSROOM_INBOX === "classroom" ||
        import.meta.env.VITE_CLASSROOM_INBOX === "test") &&
      showMessages()
    )
      page = (await import("./ui/messages")).messagesPage();
    else if (path === "/growth")
      page = (await import("./ui/growth")).growthPage();
    else if (path === "/island") {
      const island = await import("./ui/learn");
      page = island.islandPage();
      restoreIsland = island.restoreIslandStop;
    } else if (
      path === "/island/activities" ||
      path.startsWith("/island/activities/")
    )
      page = await (
        await import("./ui/activities")
      ).activitiesPage(path.split("/")[3] ?? "");
    else if (path.startsWith("/branch/"))
      page = (await import("./ui/learn")).branchPage(
        path.split("/")[2],
        !identityChanged && activeRoute === route
          ? app.querySelector<HTMLElement>(".branch-page")
          : null,
      );
    else if (path.startsWith("/play/"))
      page = await (await import("./ui/play")).playPage(path.split("/")[2]);
    else if (path === "/sources") {
      const sources = await import("./ui/sources");
      page = await sources.sourcesPage();
      const guide = new URLSearchParams(location.hash.split("?")[1]).get(
        "guide",
      );
      if (guide && activeRoute !== location.hash)
        openReading = () => sources.studyGuideModal(guide);
    } else if (path === "/suggestions" || path === "/teacher/suggestions")
      page = await (
        await import("./ui/suggestions")
      ).suggestionsPage(path.startsWith("/teacher"));
    else if (path === "/review")
      page = await (await import("./ui/extras")).reviewPage();
    else if (path === "/notebook") {
      const { notebookPage } = await import("./ui/notebook");
      const filter =
        activeRoute === location.hash && !identityChanged
          ? app.querySelector<HTMLInputElement>("#notebook-search")
          : null;
      page = await notebookPage(filter?.value);
    } else if (path === "/shop")
      page =
        cloudEnabled && user.id !== "guest"
          ? await (await import("./ui/class-shop")).classShopPage()
          : (await import("./ui/shop")).shopPage();
    else if (path === "/spin")
      page = await (await import("./ui/extras")).spinPage();
    else if (path === "/daily-rewards")
      page = await (await import("./ui/daily-calendar")).dailyCalendarPage();
    else if (path === "/quests")
      page = (await import("./ui/extras")).questsPage();
    else if (path === "/leaderboard")
      page = cloudEnabled
        ? await (await import("./ui/community")).studentLeaderboardPage()
        : (await import("./ui/extras")).leaderboardPage();
    else if (path === "/friends")
      page = await (await import("./ui/community")).friendsPage();
    else if (path === "/experiment")
      page = (await import("./ui/extras")).labPage();
    else if (path === "/records" && cloudEnabled)
      page = await (await import("./ui/records")).recordsPage();
    else if (path === "/teacher" || path.startsWith("/teacher/"))
      page = cloudEnabled
        ? (await import("./ui/teacher")).teacherPage(
            path.split("/")[2] || "overview",
          )
        : await (await import("./ui/admin")).adminPage();
    else if (path === "/admin" || path === "/undo")
      page = cloudEnabled
        ? (await import("./ui/teacher")).teacherPage()
        : await (await import("./ui/admin")).adminPage();
    else if (path.startsWith("/challenge/")) {
      const params = new URLSearchParams(location.hash.split("?")[1]),
        deck = path.split("/")[2],
        level = params.get("level") ?? "medium",
        seed = Number(params.get("seed"));
      if (
        !["easy", "medium", "hard"].includes(level) ||
        !Number.isSafeInteger(seed)
      )
        throw new Error("That challenge link is not valid.");
      page = empty(
        "cat",
        "A little challenge from a friend.",
        `${deck} · ${level}. Same science, same shuffle. Your usual daily cap applies.`,
        button(
          "Accept this little challenge",
          async () => {
            try {
              await (
                await import("./ui/learn")
              ).startDeck(
                deck,
                level as "easy" | "medium" | "hard",
                "practice",
                seed,
              );
            } catch (e) {
              toast(e instanceof Error ? e.message : "Please try again.");
            }
          },
          "button primary",
        ),
      );
    } else
      page = empty(
        "cat",
        "A little detour.",
        "That page isn’t on our science island. Let’s find your next discovery.",
        button("Back to my lab", () => go("/"), "button primary"),
      );
  } catch (e) {
    page = empty(
      "cat",
      "Let’s try that discovery again.",
      e instanceof Error
        ? e.message
        : "A saved card could not be loaded. Your progress is safe.",
      button("Back to my lab", () => go("/"), "button primary"),
    );
  }
  if (obsolete()) return;
  if (currentUser()?.id !== user.id) {
    schedule();
    return;
  }
  const focused =
    document.activeElement instanceof HTMLElement &&
    app.contains(document.activeElement)
      ? document.activeElement
      : undefined;
  const previousStep =
    app.querySelector<HTMLElement>("[data-quiz-step]")?.dataset.quizStep;
  const routeChanged = activeRoute !== location.hash;
  activeRoute = location.hash;
  if (routeChanged && !page.dataset.quizStep)
    page.dataset.arrival = arriving ? "lab" : "page";
  if (page.dataset.quizStep && previousStep !== page.dataset.quizStep)
    page.dataset.arrival = "question";
  const quizY = scrollY;
  // Detaching the first-visit guide until the next tick temporarily shortens
  // the page. Browsers then clamp the scroll position on short explanations.
  const guide =
    !identityChanged && !routeChanged && page.dataset.quizStep
      ? app.querySelector<HTMLElement>(".guide-host:has(.welcome-guide)")
      : null;
  app.replaceChildren(shell(page, path, guide));
  if (
    !routeChanged &&
    !identityChanged &&
    focused instanceof HTMLInputElement &&
    ["notebook-search", "deck-search"].includes(focused.id) &&
    !document.querySelector("dialog[open]")
  ) {
    const search = page.querySelector<HTMLInputElement>("#" + focused.id);
    search?.focus({ preventScroll: true });
    search?.setSelectionRange(
      focused.selectionStart,
      focused.selectionEnd,
      focused.selectionDirection ?? "none",
    );
  }
  mountDiscovery(page);
  openReading?.();
  if (routeChanged && page.classList.contains("activities-page")) {
    const stop = history.state?.stop;
    const link =
      path === "/island/activities" && typeof stop === "string"
        ? page.querySelector<HTMLElement>(
            '[data-focus-key="island-' + CSS.escape(stop) + '"]',
          )
        : null;
    const target = link ?? page.querySelector("h1");
    if (target) {
      if (!link) target.tabIndex = -1;
      target.focus({ preventScroll: true });
      if (link)
        window.scrollTo({ top: history.state.offset, behavior: "instant" });
    }
  }
  if (returningToIsland && path === "/island") {
    returningToIsland = false;
    if (!identityChanged) restoreIsland?.(page);
  }
  // Refreshes from the store or tab focus must not pull a reader back up.
  const stepChanged = previousStep !== page.dataset.quizStep;
  if (
    page.dataset.quizStep &&
    (stepChanged ||
      focused?.matches(
        ".answer-feedback > h3, .question-card > h2, .results-page > h1",
      )) &&
    !document.querySelector("dialog[open]")
  ) {
    const feedback = page.querySelector<HTMLElement>(".answer-feedback > h3");
    const heading =
      feedback ??
      page.querySelector<HTMLElement>(
        ".question-card > h2, .results-page > h1",
      );
    heading?.focus({ preventScroll: true });
    if (feedback) {
      window.scrollTo({ top: quizY, behavior: "instant" });
    } else if (stepChanged) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }
  if (
    !identityChanged &&
    focused?.isConnected &&
    app.contains(focused) &&
    focused.getClientRects().length &&
    !document.querySelector("dialog[open]")
  )
    focused.focus({ preventScroll: true });
  if (passwordRecoveryActive()) passwordRecoveryModal();
  if (
    (arriving ||
      identityChanged ||
      (!routeChanged && focused?.matches("h1"))) &&
    !page.dataset.quizStep &&
    !document.querySelector("dialog[open]")
  ) {
    const title =
      page.querySelector<HTMLElement>("h1") ??
      app.querySelector<HTMLElement>("#main")!;
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }
  arriving = false;
  document.title = `${path === "/" ? "My little lab" : path.startsWith("/play") ? "A little discovery" : path === "/admin" ? "SSC mission control" : path.split("/").pop()?.replaceAll("-", " ")} · ${APP_NAME}`;
}
function schedule() {
  if (!initialized || scheduled) return;
  scheduled = true;
  setTimeout(() => {
    scheduled = false;
    void render();
  }, 0);
}
connectRenderer(schedule);
window.addEventListener("keydown", (event) => {
  if (
    !(event.ctrlKey || event.metaKey) ||
    event.key.toLowerCase() !== "k" ||
    !currentUser() ||
    document.querySelector("dialog[open]")
  )
    return;
  event.preventDefault();
  const owner = currentUser()!.id;
  void import("./ui/learn").then(
    ({ openTopicFinder }) => {
      if (
        currentUser()?.id === owner &&
        !document.querySelector("dialog[open]")
      )
        openTopicFinder();
    },
    () => toast("Couldn’t open search. Reconnect and try again."),
  );
});
window.addEventListener("hashchange", (event) => {
  const from = new URL(event.oldURL).hash;
  returningToIsland =
    location.hash === "#/island" &&
    (from.startsWith("#/branch/") ||
      from.startsWith("#/island/activities") ||
      from.startsWith("#/play/"));
  labLayout?.resetNavigation();
  window.scrollTo({ top: 0 });
  schedule();
});
window.addEventListener("pagehide", (e) => {
  if (e.persisted && renderedUserId) {
    app.replaceChildren();
    document
      .querySelectorAll<HTMLDialogElement>("dialog[open]")
      .forEach((d) => d.close());
    document.querySelector("#toasts")?.replaceChildren();
    activeRoute = "";
  }
});
window.addEventListener("pageshow", schedule);
window.addEventListener("csl:password-recovery", schedule);
window.addEventListener("focus", schedule);
document.addEventListener("visibilitychange", schedule);
window.addEventListener("csl:quota", () =>
  toast(
    "Your little lab is out of storage. Export a backup before clearing old browser data.",
    {
      text: "Export backup",
      run: () => download("cozy-science-backup.json", exportBackup()),
    },
  ),
);
window.addEventListener("csl:recovery", (e) =>
  toast(String((e as CustomEvent).detail), {
    text: "Export backup",
    run: () => download("cozy-science-backup.json", exportBackup()),
  }),
);
window.addEventListener("csl:cloud-status", updateCloudNotices);
window.addEventListener("csl:appearance", (event) => {
  const value = (event as CustomEvent).detail;
  if (value.id === currentUser()?.id)
    document.documentElement.dataset.theme = value.theme;
});
window.addEventListener("csl:teacher-refresh-needed", () =>
  toast(
    "Your edit was saved. Refresh the view if classroom totals need updating.",
  ),
);
let closingBlockedAccount = false;
window.addEventListener("csl:account-blocked", (event) => {
  if (closingBlockedAccount || !currentUser() || currentUser()?.id === "guest")
    return;
  closingBlockedAccount = true;
  void logout()
    .catch(() => undefined)
    .then(() => {
      go("/welcome");
      toast(
        String(
          (event as CustomEvent).detail ||
            "Your classroom access is banned. Contact your teacher.",
        ),
      );
    })
    .finally(() => {
      closingBlockedAccount = false;
    });
});
window.addEventListener("csl:platform", () => {
  document
    .querySelectorAll<HTMLElement>("[data-class-credit]")
    .forEach((node) => {
      node.textContent = classCredits().toLocaleString();
    });
});
window.addEventListener("offline", () => {
  updateConnectionNotices();
  if (!app.querySelector(".message-desk"))
    toast("You’re offline. Keep exploring your saved science decks.");
});
window.addEventListener("online", () => {
  updateConnectionNotices();
  if (!app.querySelector(".message-desk"))
    toast("Back online. A whole island of science is ready.");
});
try {
  await initStore();
  initialized = true;
  subscribe(schedule);
  await render();
  document.body.append(jerryLauncher());
  if (
    new URLSearchParams(location.search).get("flow") === "recovery" &&
    !passwordRecoveryActive()
  )
    authModal(false, true);
  setInterval(() => {
    if (renderedUserId !== currentUser()?.id) schedule();
  }, 1000);
  setInterval(() => {
    void touchCommunityActivity();
  }, 60000);
  setInterval(() => window.dispatchEvent(new Event("csl:daily-tick")), 30000);
  if (import.meta.env.PROD && "serviceWorker" in navigator)
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`, {
        scope: import.meta.env.BASE_URL,
      })
      .catch(() =>
        toast(
          "Offline caching isn’t available in this browser. You can still use the lab online.",
        ),
      );
  // A route-independent reminder makes an interrupted eight-card session easy to resume.
  const run = getState().runs.find(
    (r) => r.userId === currentUser()?.id && !r.completed,
  );
  if (run && !location.hash.includes("/play/"))
    toast("Your unfinished round is saved on this device.", {
      text: "Resume round",
      run: () => go(`/play/${run.id}`),
    });
} catch (e) {
  app.replaceChildren(
    h(
      "div",
      { class: "loading-screen" },
      brandLink("#/welcome"),
      h("h1", null, "Your lab needs a little space."),
      h(
        "p",
        null,
        e instanceof Error ? e.message : "Browser storage could not be opened.",
      ),
      button(
        "Storage help",
        () =>
          modal("Make a little room for science", [
            h(
              "p",
              null,
              "This local demo needs browser storage and Web Crypto. Allow site data and use an up-to-date browser on localhost or HTTPS. Reload after changing your browser settings.",
            ),
          ]),
        "button primary",
      ),
    ),
  );
}

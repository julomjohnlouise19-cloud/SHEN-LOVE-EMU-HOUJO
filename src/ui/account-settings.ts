import { authModal } from "./auth";
import { photoEditor } from "./profile-photo";
import { avatar as scientistAvatar } from "./avatar";
import { profileHero, profileIdentity } from "./profile-hero";
import { cloudEnabled } from "../store/cloud";
import {
  currentUser,
  dispatch,
  logout,
  exportBackup,
  changePassword,
  getState,
  clock,
} from "../store";
import {
  button,
  field,
  h,
  input,
  modal,
  toast,
  download,
  setButtonDisabled,
  progress,
} from "./dom";
import { mascot, icon } from "./svg";
import { go, refresh, welcomeRoute } from "./actions";
import { themes } from "../core/appearance";
import { displayModeControl } from "./display-mode";
import { experienceControls } from "./experience-controls";
import { reducedMotion } from "../store/experience";
import {
  getAppearance,
  loadAppearance,
  saveAppearance,
  saveTheme,
} from "../store/preferences";
import { classCredits } from "../store/platform";
import { learningGrowth, activeLearningStreak } from "../core/growth";
import { dayKey } from "../core/time";
import { sectionSelect } from "./sections";
import { mountProfileBanner } from "./profile-banner";
import { profileBadgeShowcase } from "./profile-badges";
export function profileModal(
  options: { onboarding?: boolean; showBadges?: boolean } = {},
) {
  const user = currentUser();
  if (!user) {
    authModal();
    return;
  }
  const rules = getState().rules,
    learning = learningGrowth(user, rules),
    level = learning.level;
  const name = input("name", "Your scientist name", user.name),
    section = sectionSelect(user.section);
  name.maxLength = 40;
  section.required = false;
  const grade = h(
    "select",
    { name: "grade" },
    ...[7, 8, 9, 10].map((g) =>
      h("option", { value: g, selected: g === user.grade }, `Grade ${g}`),
    ),
  );
  let preference = getAppearance(user.id),
    bioDirty = false,
    appearanceReady = false,
    savingPalette = false;
  const error = h("p", { class: "form-error", role: "alert" });
  const bio = h("textarea", {
    rows: 3,
    maxlength: 160,
    placeholder: "What makes you curious?",
    value: preference.bio,
  });
  const bioCount = h(
    "small",
    { class: "profile-bio-count" },
    `${bio.value.length}/160`,
  );
  bio.addEventListener("input", () => {
    bioDirty = true;
    bioCount.textContent = `${bio.value.length}/160`;
  });
  const hero = profileHero(
    profileIdentity(user, preference.theme),
    scientistAvatar(user.id, user.name, user.avatar),
  );
  const statistics = h(
    "div",
    { class: "profile-statistics" },
    ...[
      [level, "Learning level"],
      [activeLearningStreak(user, dayKey(clock, rules.timezone)), "Day streak"],
      [
        cloudEnabled && user.id !== "guest" ? classCredits() : user.merits,
        cloudEnabled && user.id !== "guest" ? "Class credits" : "Merits",
      ],
      [
        Object.values(user.mastery).filter((m) => m.completed > 0).length,
        "Decks explored",
      ],
    ].map(([value, label]) =>
      h(
        "div",
        null,
        h(
          "strong",
          label === "Class credits" ? { "data-class-credit": true } : null,
          String(value),
        ),
        h("span", null, label),
      ),
    ),
  );
  mountProfileBanner(hero, user.id);
  const designButton = button(
    h("span", null, icon("island", 17), "Edit banner"),
    async () => {
      await (await import("./profile-design")).profileDesignModal(designButton);
    },
    "button primary profile-design-launch",
    { "aria-haspopup": "dialog" },
  );
  const designShortcut = h(
    "section",
    { class: "profile-design-shortcut" },
    h(
      "div",
      null,
      h("strong", null, "Your own little backdrop"),
      h(
        "p",
        null,
        "Choose an image, find the perfect placement, and preview your profile.",
      ),
    ),
    designButton,
  );
  const xp = user.xp % rules.xpPerLevel;
  const growth = h(
    "section",
    { class: "profile-growth" },
    h(
      "div",
      null,
      h("strong", null, `Level ${level} · ${learning.title.name}`),
      h("span", null, `${xp}/${rules.xpPerLevel} XP to the next level`),
    ),
    progress((xp / rules.xpPerLevel) * 100, "Learning level progress"),
    h(
      "small",
      null,
      "Practice XP, streaks and deck progress are shown for this device.",
    ),
    button(
      "Visit my growth garden",
      () => {
        document.querySelector<HTMLDialogElement>(".profile-dialog")?.close();
        go("/growth");
      },
      "button outline growth-profile-link",
    ),
  );
  const badgeShelf = profileBadgeShowcase(user.id, () => {
    document.querySelector<HTMLDialogElement>(".profile-dialog")?.close();
    go("/growth");
  });
  const paletteStatus = h(
    "p",
    { class: "palette-status", role: "status" },
    "Loading your colors…",
  );
  const palette = h(
    "div",
    { class: "theme-choices" },
    ...themes.map((theme) =>
      button(
        h(
          "span",
          null,
          h(
            "span",
            { class: "theme-swatches", "aria-hidden": true },
            ...theme.colors.map((color) =>
              h("i", { style: { background: color } }),
            ),
          ),
          h("strong", null, theme.name),
          h(
            "span",
            {
              class: "theme-choice-state",
              hidden: preference.theme !== theme.id,
              "aria-hidden": true,
            },
            icon("check", 14),
            "Active",
          ),
          h("small", null, theme.description),
        ),
        async () => {
          if (
            !appearanceReady ||
            savingPalette ||
            currentUser()?.id !== user.id
          )
            return;
          if (preference.theme === theme.id) return;
          const previous = preference.theme;
          savingPalette = true;
          preference = { ...preference, theme: theme.id };
          hero.dataset.profileTheme = theme.id;
          document.documentElement.dataset.theme = theme.id;
          paletteStatus.textContent = `Saving ${theme.name}…`;
          styleError.textContent = "";
          setButtonDisabled(styleSave, true);
          drawPalette();
          try {
            await saveTheme(user.id, theme.id);
            if (currentUser()?.id === user.id)
              paletteStatus.textContent = `${theme.name} is on. ${cloudEnabled && user.id !== "guest" ? "Saved to your account." : "Saved on this device."}`;
          } catch (error) {
            if (currentUser()?.id === user.id) {
              preference = { ...preference, theme: previous };
              hero.dataset.profileTheme = previous;
              document.documentElement.dataset.theme = previous;
              paletteStatus.textContent =
                "Your previous colors are still on. Choose a style to try again.";
              styleError.textContent =
                error instanceof Error
                  ? error.message
                  : "Your colors could not be saved.";
            }
          } finally {
            savingPalette = false;
            drawPalette();
            setButtonDisabled(styleSave, false);
          }
        },
        `theme-choice ${preference.theme === theme.id ? "selected" : ""}`,
        {
          "aria-label": `Choose ${theme.name} colors`,
          "data-theme-choice": theme.id,
          "aria-pressed": preference.theme === theme.id,
          disabled: true,
        },
      ),
    ),
  );
  function drawPalette() {
    setButtonDisabled(styleSave, !appearanceReady || savingPalette);
    palette.querySelectorAll<HTMLButtonElement>("button").forEach((btn) => {
      const active = btn.dataset.themeChoice === preference.theme;
      btn.classList.toggle("selected", active);
      btn.setAttribute("aria-pressed", String(active));
      setButtonDisabled(btn, !appearanceReady || savingPalette);
      const state = btn.querySelector<HTMLElement>(".theme-choice-state");
      if (state) state.hidden = !active;
    });
  }
  const basicSection = h(
    "section",
    { class: "profile-panel" },
    h(
      "div",
      { class: "profile-section-title" },
      icon("sprout", 20),
      h("h3", null, "Make yourself at home"),
    ),
    photoEditor(user),
    field("Name", name),
    h(
      "div",
      { class: "form-row" },
      field("Grade", grade),
      field("Section", section),
    ),
    h(
      "p",
      { class: "profile-privacy" },
      icon("lock", 14),
      user.id === "guest"
        ? "Your guest discoveries stay on this device."
        : cloudEnabled
          ? `${user.username} · Your scientist account`
          : `@${user.username} · Saved in this browser`,
    ),
    error,
    button(
      "Save my profile",
      async () => {
        error.textContent = "";
        try {
          await dispatch({
            type: "UpdateProfile",
            name: name.value,
            grade: Number(grade.value),
            section: section.value,
            avatar: user.avatar,
          });
          close();
          toast("Your scientist profile is saved.");
        } catch (value) {
          error.textContent =
            value instanceof Error ? value.message : "Please try again.";
        }
      },
      "button primary full",
    ),
  );
  const styleError = h("p", { class: "form-error", role: "alert" });
  const styleSave = button(
    "Save my style",
    async () => {
      styleError.textContent = "";
      const introduction = bio.value;
      try {
        await saveAppearance(user.id, {
          theme: preference.theme,
          bio: introduction,
        });
        if (bio.value === introduction) bioDirty = false;
        toast("Your colors and introduction are saved.");
      } catch (value) {
        styleError.textContent =
          value instanceof Error ? value.message : "Please try again.";
      }
    },
    "button primary full",
    { disabled: true },
  );
  const appearanceSection = h(
    "section",
    { class: "profile-panel" },
    h(
      "div",
      { class: "profile-section-title" },
      icon("sparkles", 20),
      h("h3", null, "A little more you"),
    ),
    h(
      "p",
      { class: "muted" },
      "Choose a color story for the whole lab. Your illustrations and text stay clear in every palette.",
    ),
    displayModeControl(user.id),
    experienceControls(user.id),
    palette,
    paletteStatus,
    field("A little about me", bio),
    bioCount,
    styleError,
    styleSave,
    badgeShelf.editor,
  );
  const accountSection = h(
    "section",
    { class: "profile-panel profile-account" },
    h(
      "div",
      { class: "profile-section-title" },
      icon("lock", 20),
      h("h3", null, "Your account, your space"),
    ),
    user.id !== "guest"
      ? button(
          cloudEnabled ? "Change my password" : "Change my demo password",
          () => {
            close();
            passwordModal();
          },
          "button outline full password-link",
        )
      : null,
    cloudEnabled && user.id !== "guest"
      ? button(
          "Open my saved records",
          () => {
            close();
            go("/records");
          },
          "button outline full",
        )
      : null,
    user.role === "admin"
      ? button(
          "Open teacher studio",
          () => {
            close();
            go(cloudEnabled ? "/teacher" : "/admin");
          },
          "button outline full",
        )
      : null,
    h(
      "div",
      { class: "profile-actions" },
      button(
        "Export my lab backup",
        () => download("cozy-science-backup.json", exportBackup()),
        "text-button",
      ),
      user.id === "guest"
        ? button(
            "Create an account",
            () => {
              close();
              authModal(true);
            },
            "text-button",
          )
        : button(
            "Log out",
            () => {
              close();
              logoutModal();
            },
            "text-button",
          ),
    ),
  );
  const jumps = h(
    "nav",
    { class: "profile-jumps", "aria-label": "Profile sections" },
    ...[
      [basicSection, "Profile details"],
      [appearanceSection, "Appearance"],
      [accountSection, "Account settings"],
    ].map(([target, label]) =>
      button(
        String(label),
        () => {
          (target as HTMLElement).scrollIntoView({
            behavior: reducedMotion() ? "auto" : "smooth",
            block: "start",
          });
        },
        "button outline",
      ),
    ),
  );
  const coachBanner = button(
    h(
      "span",
      null,
      icon("island", 20),
      h("strong", null, "2. Find your favorite view"),
      h(
        "small",
        null,
        "Add a banner, move its focus and preview before saving.",
      ),
    ),
    async () =>
      (await import("./profile-design")).profileDesignModal(coachBanner),
    "profile-setup-step",
    {
      "aria-label": "Open banner studio from profile guide",
      "aria-haspopup": "dialog",
    },
  );
  const coach: HTMLElement | null = options.onboarding
    ? h(
        "section",
        {
          class: "profile-setup-guide",
          "aria-label": "Profile customization guide",
        },
        h(
          "div",
          { class: "profile-setup-welcome" },
          mascot("cat"),
          h(
            "div",
            null,
            h("p", { class: "eyebrow" }, "A LITTLE PROFILE MAGIC"),
            h("h3", null, "Hello, new scientist!"),
            h(
              "p",
              null,
              "Let’s make a cozy corner that feels like you. Choose a little step below, or come back when you’re ready.",
            ),
          ),
        ),
        h(
          "div",
          { class: "profile-setup-steps" },
          button(
            h(
              "span",
              null,
              icon("cat", 20),
              h("strong", null, "1. Say hello, your way"),
              h(
                "small",
                null,
                "Photos save automatically. For a new display name, press Save my profile.",
              ),
            ),
            () => {
              basicSection.scrollIntoView({ block: "start" });
              name.focus({ preventScroll: true });
            },
            "profile-setup-step",
            { "aria-label": "Show photo and name settings" },
          ),
          coachBanner,
          button(
            h(
              "span",
              null,
              icon("sparkles", 20),
              h("strong", null, "3. Pick your cozy colors"),
              h(
                "small",
                null,
                "Try Meadow, Aurora or Sunset and whole-site Dark mode. Colors save automatically.",
              ),
            ),
            () => {
              appearanceSection.scrollIntoView({ block: "start" });
              palette
                .querySelector<HTMLButtonElement>('button[aria-pressed="true"]')
                ?.focus({ preventScroll: true });
            },
            "profile-setup-step",
            { "aria-label": "Show colors and Dark mode settings" },
          ),
        ),
        button(
          "I’m ready to explore",
          () => coach?.remove(),
          "button outline profile-setup-done",
        ),
        h(
          "p",
          { class: "fine-print" },
          "No rush. Open ? → step-by-step guide → Customize my profile to see these tips again.",
        ),
      )
    : null;
  const { dialog, close } = modal(
    "Your scientist profile",
    [
      coach,
      hero,
      badgeShelf.display,
      designShortcut,
      statistics,
      growth,
      jumps,
      basicSection,
      appearanceSection,
      h(
        "section",
        { class: "profile-panel" },
        h("h3", null, "Your classroom identity"),
        h(
          "p",
          null,
          "Your existing account name connects you with classmates and the science league. Choose which extra profile details to share.",
        ),
        button(
          "Classroom sharing",
          async () => {
            await (await import("./community")).communitySettingsModal();
          },
          "button outline",
        ),
        h(
          "a",
          {
            class: "button outline",
            href: "#/friends",
            onClick: () => close(),
          },
          "My science friends",
        ),
      ),
      accountSection,
    ],
    true,
  );
  dialog.classList.add("profile-dialog");
  dialog.addEventListener("close", badgeShelf.destroy, { once: true });
  if (options.showBadges) {
    badgeShelf.editor.scrollIntoView({ block: "start" });
    badgeShelf.editor
      .querySelector<HTMLElement>("h4")
      ?.focus({ preventScroll: true });
  }
  const reflectAppearance = (event: Event) => {
    const value = (event as CustomEvent).detail;
    if (value.id !== user.id || currentUser()?.id !== user.id || savingPalette)
      return;
    preference = { ...preference, theme: value.theme };
    hero.dataset.profileTheme = value.theme;
    if (!bioDirty) {
      bio.value = value.bio;
      bioCount.textContent = `${value.bio.length}/160`;
    }
    drawPalette();
  };
  window.addEventListener("csl:appearance", reflectAppearance);
  dialog.addEventListener(
    "close",
    () => window.removeEventListener("csl:appearance", reflectAppearance),
    { once: true },
  );
  void loadAppearance(user.id)
    .then((value) => {
      if (!dialog.isConnected || currentUser()?.id !== user.id) return;
      appearanceReady = true;
      preference = value;
      hero.dataset.profileTheme = value.theme;
      if (!bioDirty) {
        bio.value = value.bio;
        bioCount.textContent = `${value.bio.length}/160`;
      }
      paletteStatus.textContent =
        "Choose a style. Your whole lab updates and saves automatically.";
      drawPalette();
    })
    .catch((error) => {
      if (!dialog.isConnected || currentUser()?.id !== user.id) return;
      paletteStatus.textContent =
        "Your colors could not be loaded. Close and reopen your profile to try again.";
      styleError.textContent =
        error instanceof Error ? error.message : "Please try again.";
    });
}

export function logoutModal() {
  const user = currentUser();
  if (!user) {
    go(welcomeRoute());
    return;
  }
  const error = h("p", { class: "form-error", role: "alert" });
  const { close } = modal("Log out of your lab?", [
    h(
      "div",
      { class: "logout-mascot" },
      scientistAvatar(user.id, user.name, user.avatar),
    ),
    h(
      "p",
      null,
      user.id === "guest"
        ? "Your guest discoveries stay in this browser. You can choose guest exploration again from the welcome hub."
        : cloudEnabled
          ? `${user.name}, saved discoveries stay in your account. Pending uploads and unfinished practice stay on this device. Logging out ends your account session in this browser, including other tabs.`
          : `${user.name}, your discoveries stay saved in this browser. Sign in again whenever you’re ready.`,
    ),
    error,
    h(
      "div",
      { class: "logout-actions" },
      button("Keep exploring", () => close(), "button outline"),
      button(
        "Log out now",
        async () => {
          let warning = "";
          try {
            await logout();
          } catch (e) {
            if (currentUser()) {
              error.textContent =
                e instanceof Error ? e.message : "Please try again.";
              return;
            }
            warning =
              "You’re logged out of this tab. Browser storage couldn’t be updated.";
          }
          close();
          go(welcomeRoute("/", warning ? "storage" : "logged-out"));
          refresh();
        },
        "button primary",
      ),
    ),
  ]);
}

function passwordModal() {
  const current = input(
    "current-password",
    cloudEnabled ? "Your current password" : "Your current demo password",
    "",
    "password",
  );
  const next = input("new-password", "At least 8 characters", "", "password");
  next.autocomplete = "new-password";
  const error = h("p", { class: "form-error", role: "alert" });
  const { close } = modal("A fresh key to your little lab", [
    h(
      "p",
      { class: "muted" },
      cloudEnabled
        ? "Update your account password. Use a unique password that you do not share with anyone."
        : "This changes your local demo password and ends other sessions for this account. Client-side security is still a demo.",
    ),
    h(
      "form",
      {
        onSubmit: async (e: SubmitEvent) => {
          e.preventDefault();
          const form = e.currentTarget as HTMLFormElement;
          const save = form.querySelector<HTMLButtonElement>(
            'button[type="submit"]',
          )!;
          if (save.disabled) return;
          save.disabled = true;
          save.setAttribute("aria-busy", "true");
          save.textContent = "Saving password…";
          error.textContent = "";
          try {
            await changePassword(current.value, next.value);
            close();
            toast(
              cloudEnabled
                ? "Your password was changed."
                : "Demo password changed. Your other sessions are signed out.",
            );
          } catch (e) {
            error.textContent =
              e instanceof Error ? e.message : "Please try again.";
          } finally {
            save.disabled = false;
            save.removeAttribute("aria-busy");
            save.textContent = "Save new password";
          }
        },
      },
      field("Current password", current),
      field("New password", next),
      error,
      button("Save new password", () => undefined, "button primary full", {
        type: "submit",
      }),
    ),
  ]);
}

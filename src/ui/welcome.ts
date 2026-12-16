import { cloudEnabled } from "../store/cloud";
import { cloudNotice } from "./cloud-status";
import { guestSession } from "../store";
import { button, h } from "./dom";
import { authModal } from "./auth";
import { entryDestination, go } from "./actions";
import { icon } from "./svg";
import { welcomePrint } from "./field-notes";
import { practiceShelf } from "./quick-practice";
import { brandLink } from "./branding";
import { connectionNotice } from "./connectivity";
import { aboutUsButton } from "./about-button";
import { siteHelpButton } from "./site-help-button";

export function welcomeHub() {
  const notice = new URLSearchParams(location.hash.split("?")[1]).get("notice");
  return h(
    "div",
    { class: "welcome-hub" },
    h(
      "header",
      { class: "welcome-header" },
      h(
        "div",
        { class: "brand-with-help" },
        brandLink("#/welcome"),
        siteHelpButton(),
      ),
      aboutUsButton(),
    ),
    h(
      "main",
      { id: "main", class: "welcome-main", tabIndex: -1 },
      connectionNotice(),
      cloudNotice(),
      notice === "logged-out" || notice === "storage"
        ? h(
            "p",
            { class: "welcome-notice", role: "status" },
            icon("check", 18),
            notice === "storage"
              ? "You’re logged out of this tab. Browser storage couldn’t be updated."
              : cloudEnabled
                ? "You’re logged out. Saved discoveries stay in your account; pending uploads stay on this device."
                : "You’re logged out. Your discoveries are saved in this browser.",
          )
        : null,
      h(
        "section",
        { class: "welcome-hero", "aria-labelledby": "welcome-title" },
        h(
          "div",
          { class: "welcome-copy" },
          h(
            "h1",
            { id: "welcome-title" },
            "A little ",
            h("span", null, "curiosity"),
            " ",
            h("br"),
            "starts here.",
          ),
          h(
            "p",
            { class: "welcome-description" },
            "Explore science with short quizzes, experiments and field notes for Grades 7–10.",
          ),
          h(
            "div",
            { class: "welcome-actions" },
            button(
              h("span", null, "Explore as guest", icon("arrow", 18)),
              async () => {
                await guestSession();
                go(entryDestination());
              },
              "button primary welcome-guest",
            ),
            button("Sign in", () => authModal(), "button outline"),
            button(
              "Create account",
              () => authModal(true),
              "text-button welcome-register",
            ),
          ),
          h(
            "p",
            { class: "welcome-storage" },
            icon("lock", 14),
            cloudEnabled
              ? "Your account keeps your completed discoveries. Guest practice stays on this device."
              : "Profiles and progress stay in this browser.",
          ),
        ),
        welcomePrint(),
      ),
      practiceShelf(),
    ),
    h(
      "footer",
      { class: "welcome-footer" },
      icon("heart", 16),
      "Made for curious minds.",
    ),
  );
}

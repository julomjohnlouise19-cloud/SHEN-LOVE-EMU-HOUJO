import { cloudEnabled } from "../store/cloud";
import { cloudNotice } from "./cloud-status";
import { guestSession } from "../store";
import { button, h } from "./dom";
import { authModal } from "./auth";
import { entryDestination, go } from "./actions";
import { icon } from "./svg";
import { cellsPreviewButton, practiceShelf } from "./quick-practice";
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
            "Start with Cells, a short Life Science quiz for Grades 7–10.",
          ),
          h(
            "div",
            { class: "welcome-actions" },
            cellsPreviewButton(),
            button(
              "Explore as guest",
              async () => {
                await guestSession();
                go(entryDestination());
              },
              "button outline welcome-guest",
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
              ? "Quiz previews aren’t saved. Full guest practice stays on this device."
              : "Quiz previews aren’t saved. Full guest practice stays in this browser.",
          ),
        ),
        h(
          "div",
          { class: "welcome-print" },
          h("img", {
            class: "welcome-art",
            alt: "A red panda peeks over a field journal beside a microscope",
            srcset:
              import.meta.env.BASE_URL + "illustrations/living-guide.webp",
            src:
              import.meta.env.BASE_URL + "illustrations/red-panda-print.webp",
            width: 1200,
            height: 800,
            fetchpriority: "high",
          }),
        ),
      ),
      practiceShelf(),
    ),
    h(
      "footer",
      { class: "welcome-footer" },
      icon("heart", 16),
      "Made for curious minds.",
      h(
        "a",
        { href: import.meta.env.BASE_URL + "illustrations/credits.txt" },
        "Art credits",
      ),
    ),
  );
}

import { currentUser } from "../store";
import { cloudEnabled, cloudStatus, flushCloud } from "../store/cloud";
import { button, h } from "./dom";
import { icon } from "./svg";

function contents(welcome = false) {
  const user = currentUser();
  const { pending, syncing, message } = cloudStatus();
  if (welcome)
    return [
      icon("lock", 16),
      h(
        "span",
        null,
        cloudEnabled
          ? "Quiz previews aren’t saved. Guest practice stays on this device."
          : "Quiz previews aren’t saved. Full guest practice stays in this browser.",
        message ? h("strong", { class: "welcome-service" }, message) : null,
      ),
    ];
  if (!user || user.id === "guest")
    return [
      h(
        "span",
        null,
        message ||
          "Guest practice stays on this device. Sign in to save completed discoveries.",
      ),
    ];
  return [
    h(
      "span",
      null,
      message
        ? message
        : syncing
          ? "Saving your discoveries…"
          : pending
            ? `${pending} quiz record${pending === 1 ? "" : "s"} waiting on this device.`
            : "Your completed discoveries are saved.",
      message ? "" : " Your notebook pages stay on this device.",
    ),
    pending || message
      ? button("Retry upload", flushCloud, "text-button", { disabled: syncing })
      : null,
  ];
}
export function cloudNotice(place?: "welcome") {
  const welcome = place === "welcome";
  if (!cloudEnabled && !welcome) return null;
  return h(
    "div",
    {
      class: welcome ? "welcome-storage" : "cloud-notice",
      "data-cloud-notice": welcome ? "welcome" : true,
      role: "status",
      "aria-live": "polite",
    },
    ...contents(welcome),
  );
}
export function updateCloudNotices() {
  document
    .querySelectorAll<HTMLElement>("[data-cloud-notice]")
    .forEach((node) => {
      node.replaceChildren(
        ...contents(node.dataset.cloudNotice === "welcome").filter(
          (c): c is HTMLElement => c !== null,
        ),
      );
    });
}

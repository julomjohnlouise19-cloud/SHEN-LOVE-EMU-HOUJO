import { recentRecall } from "../core/recall";
import type { User, Run } from "../core/types";
import { h } from "./dom";

export function topicProgress(
  user: User,
  deck: string,
  runs: Run[],
  details = false,
) {
  const stats = user.mastery[deck];
  if (!stats?.attempts)
    return h("div", { class: "topic-evidence muted" }, "No answers yet");
  const { correct, attempts, completed } = stats;
  const { practiced, repeated } = recentRecall(runs, user.id, deck);
  const label = repeated === 1 ? "card" : "cards";
  return h(
    "div",
    { class: "topic-evidence" },
    h("strong", null, `${correct} of ${attempts} correct`),
    h(
      "span",
      null,
      `${completed} ${completed === 1 ? "round" : "rounds"} finished`,
    ),
    practiced
      ? h(
          "span",
          { class: "recall-evidence" },
          repeated
            ? `${repeated} ${label} recalled twice in a row`
            : "Keep practising to check recall",
        )
      : null,
    details && practiced
      ? h(
          "small",
          { class: "muted" },
          `In recent rounds you tried ${practiced} different ${practiced === 1 ? "card" : "cards"}. Recall counts a card when you get it right on your last two tries in separate rounds. A single score can’t show topic mastery.`,
        )
      : null,
  );
}

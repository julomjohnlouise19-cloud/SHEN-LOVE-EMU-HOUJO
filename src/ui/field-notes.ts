import { button, h, modal } from "./dom";
import { fieldAssets, subjectPhotos } from "./subject-art";
import { icon } from "./svg";

const observations = [
  {
    photo: "red-panda",
    name: "Red panda",
    description:
      "A red panda eating bamboo, holding the stalk against its paw.",
    question: "How does a red panda grip bamboo?",
    answer:
      "Look at the paw beside its nose. A long wrist bone works like a thumb, helping the red panda grasp slender bamboo stems.",
    credit: "Google Chrome Labs, Squoosh sample photograph",
  },
  {
    photo: subjectPhotos.life,
    name: "Karner blue butterfly",
    description:
      "A blue butterfly with orange spots along the lower edges of its wings.",
    question: "Why does this butterfly need lupines?",
    answer:
      "Adult butterflies can sip nectar from different flowers. Their caterpillars feed on wild lupine leaves, so females lay their eggs on or near these plants.",
    credit: "J. and K. Hollingsworth, USFWS, via OpenStax Biology",
  },
  {
    photo: subjectPhotos.chemistry,
    name: "Fluorite",
    description:
      "Translucent blue and green fluorite crystals with square faces.",
    question: "What gives these crystals their shape?",
    answer:
      "Calcium and fluoride ions repeat in a regular pattern. That arrangement can produce the flat, square faces you see here. Pure fluorite is colorless.",
    credit: "OpenStax Chemistry 2e, Rice University",
  },
  {
    photo: subjectPhotos.physics,
    name: "Hot-air balloons",
    description:
      "Colorful balloons taking off, with others still inflating on the ground.",
    question: "Why do hot-air balloons rise?",
    answer:
      "Heating the air inside a balloon makes it less dense than the air outside. The balloon rises when the upward buoyant force exceeds the total weight of the balloon, its air and its passengers.",
    credit: "Anthony Quintano, via OpenStax Chemistry 2e",
  },
  {
    photo: subjectPhotos.earth,
    name: "Jupiter",
    description:
      "Jupiter with the Great Red Spot at lower right and a moon’s shadow at lower left.",
    question: "Can you find the shadow of a moon?",
    answer:
      "Look for a dark dot on the lower left. Europa has passed between the Sun and Jupiter, casting its shadow on the clouds. The much larger oval on the right is a storm called the Great Red Spot.",
    credit: "NASA and JPL, via OpenStax Astronomy",
  },
  {
    photo: "chelsea",
    name: "Chelsea the cat",
    description:
      "A close view of a tabby cat with long whiskers and narrow pupils.",
    question: "What can whiskers tell a cat?",
    answer:
      "When a whisker bends, nerves around its base send signals to the brain. That helps a cat sense nearby objects even in low light.",
    credit: "Stefan van der Walt, via scikit-image. CC0",
  },
];

function openFieldNotes() {
  let index = 0;
  const content = h("div", {
    class: "field-observation",
    "aria-live": "polite",
    "aria-atomic": true,
  });
  const count = h("span");
  const nav = h(
    "div",
    { class: "field-controls" },
    button(icon("arrow", 20), () => move(-1), "button outline", {
      "aria-label": "Previous photo",
    }),
    count,
    button(icon("arrow", 20), () => move(1), "button outline", {
      "aria-label": "Next photo",
    }),
  );
  const { dialog } = modal(
    "Field notes",
    [
      nav,
      content,
      h(
        "a",
        {
          class: "field-credits",
          href: fieldAssets + "credits.txt",
          target: "_blank",
          rel: "noopener",
        },
        "Photo credits and licenses",
        icon("arrowup", 16),
      ),
    ],
    true,
  );
  dialog.classList.add("field-guide");
  function move(step: number) {
    index = (index + step + observations.length) % observations.length;
    const note = observations[index];
    count.textContent = `${index + 1} of ${observations.length}`;
    content.replaceChildren(
      h("img", {
        src: fieldAssets + note.photo + ".webp",
        alt: note.description,
      }),
      h(
        "div",
        null,
        h("p", { class: "field-name" }, note.name),
        h("h3", null, note.question),
        h("p", null, note.answer),
        h("small", null, note.credit),
      ),
    );
    dialog.scrollTop = 0;
  }
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      move(event.key === "ArrowRight" ? 1 : -1);
    }
  });
  move(0);
}

export function fieldNotesButton(style = "button outline") {
  return button(
    h("span", null, icon("library", 19), "Field notes"),
    openFieldNotes,
    style,
    { "aria-haspopup": "dialog" },
  );
}

export function welcomePrint() {
  const illustration = h("img", {
    class: "welcome-art",
    alt: "Illustration of a red panda eating bamboo",
    src: fieldAssets + "red-panda-print.webp",
    width: 1200,
    height: 800,
    fetchpriority: "high",
  });
  let photos = false;
  const toggle = button(
    h("span", null, icon("camera", 18), "View photos"),
    () => {
      const hub = toggle.closest(".welcome-hub");
      if (!hub) return;
      photos = !photos;
      hub.classList.toggle("show-photos", photos);
      illustration.src =
        fieldAssets + (photos ? "red-panda" : "red-panda-print") + ".webp";
      illustration.alt = photos
        ? observations[0].description
        : "Illustration of a red panda eating bamboo";
      toggle.replaceChildren(
        h(
          "span",
          { class: "swap-label" },
          icon(photos ? "pencil" : "camera", 18),
          photos ? "View drawings" : "View photos",
        ),
      );
    },
    "print-toggle",
  );
  return h(
    "div",
    { class: "welcome-print" },
    illustration,
    h(
      "div",
      { class: "print-actions" },
      fieldNotesButton("print-guide"),
      toggle,
    ),
  );
}

import { studyGuides } from "../data/study-guides";
import { deckById } from "../data/catalog";

const ignored = new Set(
  "a an are is be and for as by on of or in does do doing was did how with into at can when if it the what who why where which there their this those these tell me i you your our my they them please help need explain give would like about more learn study example another understand work works show check quiz simple simply between difference define mean examples".split(
    " ",
  ),
);
function tokens(s: string) {
  return [
    ...new Set(
      (s.toLowerCase().match(/[a-z0-9]+/g) ?? [])
        .filter((t) => t.length > 1 && !ignored.has(t))
        .map((t) => t.replace(/^(.{3,}[^sis])s$/, "$1"))
        .map((t) => (t.startsWith("photosynth") ? "photosynthesis" : t)),
    ),
  ];
}
export const lessonIndex = studyGuides.map((g) => {
  const name = deckById(g.deckId)!.name;
  const lines: [[string, string], ...[string, string][]] = [
    [name, g.introduction],
    ...g.ideas,
    ...g.terms,
    g.example,
    ["Remember", g.remember],
    g.check,
  ];
  if (g.deckId === "physics.forces")
    lines.push(
      [
        "Gravity",
        "Gravity is the attraction between objects with mass. Earth attracts you toward its center. A falling object accelerates because gravity exerts a force on it. In a vacuum a feather and a rock dropped together fall with the same acceleration.",
      ],
      [
        "Newton’s laws",
        "First, motion stays constant unless a net force acts. Second, net force equals mass times acceleration. Third, two interacting objects exert equal and opposite forces on each other.",
      ],
    );
  if (g.deckId === "physics.electricity")
    lines.push([
      "Batteries",
      "A battery converts chemical energy to electrical energy. It maintains a potential difference between its terminals. In a closed conducting circuit this can drive an electric current.",
    ]);
  if (g.deckId === "life.cells")
    lines.push([
      "Mitochondria",
      "Mitochondria are structures in eukaryotic cells where much of aerobic respiration takes place. They help transfer energy from food to ATP, which the cell can use. Both plant and animal cells use them.",
    ]);
  return { ...g, name, search: lines.flat().join(" ").toLowerCase(), lines };
});
// Sparse TF-IDF retrieval over the lesson passages. The extractive path works
// offline, cites its source and abstains if there are no shared science terms.
const passages = lessonIndex.flatMap((g) =>
  g.lines.map(([title, text], i) => ({
    guide: g,
    title,
    text,
    head: tokens(title),
    terms: tokens(text),
    subject: tokens(g.name),
    definition: i > g.ideas.length && i <= g.ideas.length + g.terms.length,
  })),
);
const frequencies = new Map<string, number>();
for (const p of passages)
  for (const token of new Set([...p.head, ...p.terms]))
    frequencies.set(token, 1 + (frequencies.get(token) ?? 0));
export function findAnswer(question: string, previous?: string) {
  const calculation = worked(question);
  if (calculation) {
    const [deckId, response] = calculation;
    return {
      deckId,
      title: deckById(deckId)!.name,
      response,
      source: response,
      calculation: true,
    };
  }
  const terms = tokens(question);
  const example = /\bexamples?\b/i.test(question);
  const check = /\b(quiz|test me|check)\b/i.test(question);
  const last = lessonIndex.find((g) => g.deckId === previous);
  if (!terms.length && !last) return;
  const ranked = passages
    .map((p) => {
      let score = 0;
      for (const term of terms) {
        const idf = Math.log(
          (passages.length + 1) / (1 + (frequencies.get(term) ?? 0)),
        );
        const title = p.head.includes(term),
          text = p.terms.includes(term);
        score +=
          idf *
          ((title ? 1.5 : 0) +
            (text ? 1 : 0) +
            (p.subject.includes(term) ? 0.75 : 0));
      }
      return { p, score: score > 0 ? score + (p.guide === last ? 0.8 : 0) : 0 };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  const best = ranked[0]?.p;
  const guide = best?.guide ?? (!terms.length ? last : undefined);
  if (!guide) return;
  const parts = ranked
    .filter((x) => x.p.guide === guide)
    .slice(0, 2)
    .map(({ p }) => (p.definition ? p.title + " — " + p.text : p.text));
  const response = example
    ? guide.example.join("\n")
    : check
      ? guide.check[0]
      : !best
        ? guide.remember
        : parts.join("\n\n");
  return {
    deckId: guide.deckId,
    title: guide.name,
    response,
    answer: check ? guide.check[1] : undefined,
    source: guide.lines.flat().join("\n"),
  };
}
// Short worked examples supplement the guide text for common SI problems.
function worked(question: string) {
  const number = (unit: string) =>
    Number(
      question.match(
        new RegExp(
          "(?:^|\\s)(\\d+(?:\\.\\d+)?)\\s*(?:" + unit + ")(?=\\s|[.,?!]|$)",
          "i",
        ),
      )?.[1],
    );
  const kg = number("kg|kilograms?"),
    acc = number("m/s(?:²|2|\\^2)"),
    m = number("m|meters?|metres?"),
    s = number("s|seconds?"),
    v = number("v|volts?"),
    ohms = number("Ω|ohms?");
  const show = (n: number) => Number(n.toPrecision(6));
  if (/force/i.test(question) && kg > 0 && Number.isFinite(acc))
    return [
      "physics.forces",
      `Use Newton’s second law, F = ma.\nMultiply mass by acceleration.\n${kg} kg × ${acc} m/s² = ${show(kg * acc)} N.\nThis is the net force along the acceleration.`,
    ];
  if (/speed/i.test(question) && m >= 0 && s > 0)
    return [
      "physics.motion",
      `Average speed is distance divided by elapsed time.\n${m} m ÷ ${s} s = ${show(m / s)} m/s.`,
    ];
  if (/current/i.test(question) && v >= 0 && ohms > 0)
    return [
      "physics.electricity",
      `For an ohmic resistor use Ohm’s law, I = V/R.\n${v} V ÷ ${ohms} Ω = ${show(v / ohms)} A.`,
    ];
}

// Keep introductions local and independent of the learner's profile and lesson.
const name = "My name is JERRY! I’m the little axolotl in the lab goggles.";
const intro =
  "I’m JERRY, the digital axolotl at The Cozy Science Lab. Look for my goggles and tiny green sprout. I can help you find a lesson or work through a science question.";
const axolotl =
  "I’m an axolotl, a kind of salamander. See the pink frills beside my face? Real axolotls use those feathery gills to breathe underwater.";
const abilities =
  "I can show you around the website, explain a science idea, work through a calculation or quiz you. I can also suggest what to study next.";

const replies: [RegExp, string][] = [
  [
    /^(?:(?:what(?: is)?|tell me|do you know|may i know|can i know|can i ask) )?(?:your|jerrys) (?:full |real |first )?name(?: again)?$|^(?:what (?:are you called|do i call you|should i call you|can i call you)|do you have a name|is your name jerry|are you jerry|name|ano(?:ng)? (?:ang )?pangalan mo)$/,
    name,
  ],
  [
    /^(?:who (?:are you|is jerry)|what are you|introduce yourself|(?:tell me|share)(?: something| a little| more)? about (?:yourself|you|jerry)|(?:give me |tell me )?(?:details|facts|information) about (?:you|yourself|jerry)|describe yourself|about (?:you|yourself|jerry)|sino ka|meet jerry)$/,
    intro,
  ],
  [
    /^(?:what (?:can you do(?: for me)?|is your (?:job|role|purpose)|do you do)|how can you help(?: me)?|what can you help (?:me )?with)$/,
    abilities,
  ],
  [
    /^(?:how old (?:are you|is jerry)|(?:what is )?your age|when (?:were you born|is your birthday))$/,
    "I’m a digital mascot, so I don’t grow older or have a birthday. I’m always small enough to fit in the corner of your screen!",
  ],
  [
    /^(?:where (?:are you from|do you (?:come from|live|stay))|what is your home)$/,
    "My home is The Cozy Science Lab. Look in the lower-left corner and tap my goggles whenever you need me.",
  ],
  [
    /^(?:what (?:kind of )?(?:animal|creature|species) are you|are you (?:an? )?(?:axolotl|fish|frog|salamander)|what (?:is an axolotl|are axolotls)|what are (?:those|your) (?:pink )?(?:gills|frills))$/,
    axolotl,
  ],
  [
    /^(?:what do you look like|why (?:do you wear|are you wearing) (?:glasses|goggles)|what are you wearing)$/,
    "I have pink gills, a little green sprout and round lab goggles. My goggles are a reminder to protect your eyes during experiments.",
  ],
  [
    /^(?:are you (?:a )?(?:boy|girl|boy or (?:a )?girl|male|female|male or female)|what (?:is your gender|are your pronouns))$/,
    "You can call me JERRY and use he or him. I’m a digital axolotl.",
  ],
  [
    /^(?:are you (?:an? )?(?:ai|robot|bot|human|person|real|alive|chatgpt|real person)|how do you work)$/,
    "I’m a digital science assistant. I look up answers in the lab’s guides and website help. Some browsers can also use on-device AI to explain a lesson.",
  ],
  [
    /^(?:(?:what is )?your )?favou?rite colou?r$/,
    "Mint green, like my lab coat! It also reminds me of the first leaves on a seedling.",
  ],
  [
    /^(?:(?:what is )?your favou?rite (?:subject|science topic|topic|hobby)|what (?:do you like(?: to do)?|are your hobbies|do you do for fun))$/,
    "I love biology, especially regeneration. Real axolotls can regrow a lost limb, right down to the tiny toes!",
  ],
  [
    /^(?:how (?:are you|are you doing|is it going)(?: today)?|what is up|how do you feel|kumusta ka)$/,
    "Goggles on, sprout standing tall! I’m ready for a science question. What are you curious about?",
  ],
  [
    /^(?:tell me (?:a |another )?(?:science )?joke|make me laugh)$/,
    "Why did the student bring a ladder to science class? To reach the next energy level!",
  ],
];

type Turn = { query: string } | { answer: string; suggestions?: string[] };

function personal(answer: string): Turn {
  return {
    answer,
    suggestions: [
      answer === axolotl ? "Favorite color?" : "What’s an axolotl?",
      answer === abilities ? "Website tour" : "What can you do?",
      "Who made you?",
    ],
  };
}

// Only remove a greeting at the edge. Keep the original spelling, numbers
// and units in the question we pass on to the study guides.
export function jerryConversation(text: string, aboutJerry = false): Turn {
  const query = text
    .trim()
    .replace(
      /^(?:hi+|hello+|hey+|good (?:morning|afternoon|evening))\b[\s,!?.]*/i,
      "",
    )
    .replace(/^jerry(?:[\s,!?.]+|$)/i, "")
    .replace(/,\s*jerry[.!?]*$/i, "");
  if (!query)
    return personal(
      "Hi, I’m JERRY! Want to meet the axolotl behind the goggles?",
    );
  const q = query
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\bwhats\b/g, "what is")
    .replace(/\bwhos\b/g, "who is")
    .replace(/\bur\b/g, "your")
    .replace(/\bu\b/g, "you")
    .replace(/\br\b/g, "are")
    .replace(/^please | please$/g, "")
    .replace(/^(?:could|can|would) you (?:please )?/, "");
  if (
    /^(?:thanks|thank you|ty|salamat)(?: so much| a lot| po)?(?: jerry)?$/.test(
      q,
    )
  )
    return {
      answer: "You’re welcome! I’m here whenever you have another question.",
    };
  if (/^(?:bye|goodbye|see you(?: later)?|good night)(?: jerry)?$/.test(q))
    return { answer: "See you next time, scientist!" };
  if (aboutJerry && /^(?:tell me more|more|what else|another fact)$/.test(q))
    return personal(axolotl);
  for (const [pattern, answer] of replies)
    if (
      pattern.test(q) ||
      (q.endsWith(" jerry") && pattern.test(q.slice(0, -6)))
    )
      return personal(answer);
  return { query };
}

import { branches, deckById, decks } from "../data/catalog";
import { activeLearningStreak, learningGrowth } from "./growth";
import { LEARNING_DAY_GOAL } from "./learning-calendar";
import { notebooks } from "./notebooks";
import { questDefinitions } from "./rules";
import type { AppState, User } from "./types";

type Article = {
  title: string;
  body: string;
  target: string;
};
// All destinations come from this catalog. A generated response never controls
// navigation, interprets student data as commands or changes a learning record.
const entries = {
  assistant: [
    "Meet JERRY",
    "jerry assistant chatbot axolotl",
    "Hi, I’m JERRY, your science axolotl! I can show you around the lab, suggest what to practise, explain lessons and work through calculations. Ask “Where are the videos?” or “What force accelerates a 2 kg cart at 3 m/s²?”",
    "tour",
  ],
  creators: [
    "About us",
    "creator developer author researchers made built developed created team behind students school project",
    "Seven Grade 10-SSC student researchers created The Cozy Science Lab for Grades 7–10. In About us, open each person’s bio to learn about their role and interests.",
    "about",
  ],
  tour: [
    "Website tour",
    "tour overview guide navigate walkthrough navigation introduction features",
    "The question mark by the logo opens a guided tour. Use the tabs for learning, games, notes, friends, rewards and profiles. On a phone, tap the menu in the upper left to reach the other pages.",
    "tour",
  ],
  count: [
    "Quiz library",
    "questions number many count lessons decks total subjects branch categories",
    `There are ${decks.length} science decks and 972 cards in the original bank. The five branches are ${branches.map((b) => b.name).join(", ")}. Each full quiz has eight cards. Welcome previews have three and do not affect scores.`,
    "/island",
  ],
  welcome: [
    "My lab",
    "website site cozy science lab about what is this here help getting started home tutorial guide navigate features jerry",
    "The Cozy Science Lab is for Grades 7–10. Start on Science Island for quizzes, use Study Room for explanations and keep your own pages in My notebook. Ask me for a study plan, a worked example or help finding a setting.",
    "/",
  ],
  plan: [
    "Study plan",
    "study plan routine suggest recommend next where begin start today what should do study learn practise practice focus weak improve performance priority struggling",
    "",
    "/island",
  ],
  resume: [
    "Continue learning",
    "resume unfinished continue saved progress interrupted return session left off",
    "",
    "/",
  ],
  progress: [
    "My growth",
    "xp progress experience level level up title rank stats badge badges achievements buddies progress history growth",
    "",
    "/growth",
  ],
  goal: [
    "Daily goal",
    "streak flowers bloom garden watering daily goal answers today how many reset midnight",
    "",
    "/",
  ],
  quests: [
    "Daily quests",
    "quest quests tasks challenge daily mission",
    "Answer eight questions and get five right to finish both daily quests. Collect each reward on the quests page. Try the shared eight-card challenge below the quests for extra practice merits.",
    "/quests",
  ],
  diary: [
    "Learning calendar",
    "history dates past results calendar diary week days yesterday learning history",
    "In My lab, open the calendar beside Your little week. Pick a date to see practice and accuracy. The arrows move between weeks or months. Future days are unavailable.",
    "calendar",
  ],
  island: [
    "Science Island",
    "quiz quizzes difficulty take test topics subject study grade branch branches discover lesson play choose decks cards",
    "Choose a branch, then a deck. Use My grade or Unfinished to narrow the choices. Pick a difficulty and start the eight-card session. Read the explanation after each answer.",
    "/island",
  ],
  skills: [
    "Science Skills Lab",
    "unlock locked skills lab why level required",
    "",
    "/branch/skills",
  ],
  review: [
    "Review Box",
    "review revise mistakes wrong incorrect missed tricky weak topics due study fix retry cards",
    "",
    "/review",
  ],
  search: [
    "Find a topic",
    "search bar locate find topic lessons notes ctrl shortcut keyboard look up",
    "Use Search lessons and notes in My lab, or press Ctrl K or ⌘ K. Search page titles, note text or a science term. Arrow keys move through results. Enter opens one and Escape clears the query.",
    "search",
  ],
  notebook: [
    "My notebook",
    "notebook notebooks note notes pages organize rename multiple create write new autosave saved editing locate folder",
    "Open My notebook and choose New notebook. Select its tab to rename it. Choose A fresh little page to write in full screen. The notebook menu moves the page. Wait for Saved in this browser before closing.",
    "/notebook",
  ],
  format: [
    "Page formatting",
    "formatting editor bold italic underline font size text color highlight bullet numbered lists alignment justify center fullscreen writing toolbar",
    "Select text in a notebook page, then choose a font, size, ink or highlight on the toolbar. Use the alignment menu for paragraphs. The list buttons make bullets or numbers. On a phone, swipe the toolbar sideways to reach every control.",
    "/notebook",
  ],
  image: [
    "Notebook pictures",
    "insert image picture diagram photo notebook notes paste upload illustration page",
    "Open a notebook page. Select Insert image in the writing toolbar, paste a picture or drop it into the page. There’s room for six images per page. Use a JPG, PNG or WebP up to 20 MB. Large images are resized before saving.",
    "/notebook",
  ],
  backup: [
    "Save and export",
    "backup missing lost sync offline saved export download transfer reload deleted storage data disappeared browser device save autosave recovery",
    "Notebook pages and images save in this browser for your current profile. Use Export my science notes for a JSON backup before clearing site data. If a tab closed mid-edit, look for Recover changes. Check the same browser and profile first.",
    "/notebook",
  ],
  guide: [
    "Study Room",
    "study room reading sources source handbooks guide videos library illustrations lessons periodic table references pdf experiments focus timer",
    "Open Study Room and choose a study guide, handbook, video, illustration or the periodic table. Use Focus & practise for a study session. Each guide includes an example, key terms and a question to check yourself.",
    "/sources",
  ],
  videos: [
    "Science videos",
    "video videos watch youtube playback",
    "In Study Room, choose Science videos. Search for a topic or filter by branch and select Watch here. The videos stream from YouTube, so you need an internet connection.",
    "/sources?view=videos",
  ],
  periodic: [
    "Periodic table",
    "periodic table chemical elements",
    "In Study Room, choose Periodic table. Search by name, symbol or atomic number. Try typing 6 and opening Carbon to see its protons and other properties.",
    "/sources?view=periodic",
  ],
  documents: [
    "PDF documents",
    "pdf documents handbooks books textbook print download",
    "Open PDF documents in Study Room and choose a branch. Read a chapter in the lab or choose Download PDF to keep the complete handbook for offline reading or printing.",
    "/sources?view=documents",
  ],
  illustrations: [
    "Illustrations",
    "diagrams labels illustration illustrations interactive models",
    "In Study Room, choose Illustrations and open Explore illustration on a model. Select a label to see what each part does. The circuit model lets you try opening and closing a switch.",
    "/sources?view=illustrations",
  ],
  offline: [
    "Offline study",
    "offline internet connection wifi cached",
    "Visit the lab online first and let it finish loading. On the same browser, cached quizzes, study notes, handbooks and your notebook can work offline. Sign-in, classroom updates, streaming videos and chat between devices need a connection.",
    "/sources?view=documents",
  ],
  refresh: [
    "Website updates",
    "refresh reload updated cache outdated",
    "Check that your notebook says Saved in this browser first. Connect to the internet, close older lab tabs and reopen the website. On a computer, try Ctrl Shift R or ⌘ Shift R. Clearing site data can erase your local notes.",
    "/",
  ],
  games: [
    "Discovery Activities",
    "discovery activities games matching word hunt flashcards planet explorer passport badges practice minigames",
    "Open Science Island and select Explore activities. Try Match Lab, Word Hunt, Flashcards or Planet Explorer. In Planet Explorer, choose a planet and answer its check for a passport stamp.",
    "/island/activities",
  ],
  lab: [
    "Science lab",
    "simulation experiment interactive lab cart motion calculate forces calculator",
    "Change the mass and net force in the interactive lab, then compare acceleration. Keep one value fixed so you can see the effect of the other.",
    "/experiment",
  ],
  messages: [
    "Messages",
    "messages chat message messaging inbox private send postcard discovery friend direct dm",
    "In Science friends, open My friends and choose Message beside an accepted friend. Or open Together → Messages → New message. Use Add postcard to send a Cells activity. Only the activity is shared.",
    "/messages",
  ],
  chat: [
    "Partner sessions",
    "join room room code invite talk partner connect chatroom",
    "Choose Chat & games and Create room. Share the private code directly with one partner. They open Chat & games, paste the code and select Join room. Wait for Partner connected. Leaving ends the chat. Never share personal details.",
    "room",
  ],
  duel: [
    "Multiplayer",
    "multiplayer together versus compete competition friends play duel scramble game partner two teams",
    "Open Chat & games and invite one partner with a room code. Once connected, the creator starts Definition duel or Science scramble. Both players get five matching challenges. Scores stay in the room and do not affect credits.",
    "room",
  ],
  friends: [
    "Science friends",
    "friend friends classmate classmates username request add block people accept incoming find someone social privacy",
    "Open Science friends and search for a classmate by name. Choose Add friend, or open Invitations to accept a request. Use Sharing choices to control what classmates see.",
    "/friends",
  ],
  leaderboard: [
    "Leaderboard",
    "leaderboard ranking standings score highest points credits rank",
    "Open Leaderboard to compare class-credit balances. That ranking is separate from your individual XP level and your private room scores.",
    "/leaderboard",
  ],
  shop: [
    "Supply shop",
    "buy purchase order redeem reserve claim supplies shop items stock pickup collection cost spend",
    "Choose an available item, review its cost, then confirm. Read the reservation notice for collection instructions. A teacher verifies real supplies. Check the bell for updates.",
    "/shop",
  ],
  spin: [
    "Daily spin",
    "spin wheel lucky prize free chance rotate",
    "Open Daily spin once per classroom day. The wheel displays the result, including zero, and the next available time. Reloading cannot create an extra spin.",
    "/spin",
  ],
  rewards: [
    "Daily rewards",
    "credits merits currency earn daily gift claims claim bonus rewards reminders notification bell points get",
    "Correct quiz answers, Daily spin and the gift calendar can earn rewards. Class credits depend on teacher settings and the daily limit. Check the bell for reminders and the Supply shop for what you can spend.",
    "/daily-rewards",
  ],
  photo: [
    "Profile photo",
    "profile picture pfp change avatar portrait photo camera garden upload image replace remove icon",
    "Select the round portrait beside your garden in My lab. Choose a profile photo and wait for it to save. It is center-cropped to a square. Remove photo restores your illustrated avatar.",
    "photo",
  ],
  banner: [
    "Profile banner",
    "cover banner background position profile header crop edit design",
    "In your scientist profile, open Edit banner, choose a picture and adjust its focus. Preview the result and apply the banner. This leaves your profile photo unchanged.",
    "profile",
  ],
  profile: [
    "Scientist profile",
    "account profile personal edit grade section name settings customize bio change scientist",
    "Open the portrait in the header. Under Profile details, edit your name, grade or section and choose Save my profile. This changes your displayed name. Your login stays the same. Use Appearance for colors and your introduction.",
    "profile",
  ],
  display: [
    "Appearance",
    "dark night light theme mode colors colour palette meadow sunset aurora brightness motion transition reduce animation accessibility",
    "Open your scientist profile and choose Appearance. Choose Meadow, Sunset or Aurora, switch Dark mode, or reduce motion. Follow-device motion also respects your system preferences.",
    "settings",
  ],
  sound: [
    "Learning sounds",
    "mute sound effects sounds volume audio silent noise music click turn off on hear",
    "Open Appearance in your profile to turn learning sounds on or off and change the volume. If you still hear nothing, check the tab and device volume. Browsers may need a tap before playing a sound.",
    "settings",
  ],
  login: [
    "Account help",
    "login log in sign in register signup create account email code verify verification forgot reset password authentication gmail",
    "On the welcome page, choose Sign in for an existing account or Create account for a new one. For password recovery, choose Forgot your password? and follow the latest reset link. Never paste a password or verification code into chat.",
    "account",
  ],
  signup: [
    "Create account",
    "signup register registration join create account",
    "Choose Create account and enter your Gmail address. If you already signed up, choose Already signed up? Enter or resend a code. Check Spam and use the newest code. If the first email request failed, go back to signup details and try again after the countdown. Keep your password and code private.",
    "signup",
  ],
  password: [
    "Change password",
    "password change security",
    "Open your profile, choose Account settings, then Change my password. If you forgot your password, use Forgot your password? on the sign-in screen. Never put a password or reset link in chat.",
    "account",
  ],
  guest: [
    "Guest practice",
    "guest visitor trial account difference",
    "Choose Explore as guest to practise without signing in. Guest practice and notebooks stay in this browser. A classroom account lets you save completed quizzes online, connect with classmates and use class credits. Export guest notes before switching profiles.",
    "/",
  ],
  feedback: [
    "Suggestion box",
    "suggestion box report bug feedback error problem contact broken teacher idea wrong question",
    "Open Suggestion box and describe what happened, the screen and the steps you took. For a card issue, include its topic and the part that confused you. Leave out passwords and personal contact details.",
    "/suggestions",
  ],
  logout: [
    "Log out",
    "logout exit signout logoff switch accounts",
    "Use Log out in the top bar, then choose Log out now. On a shared device, check that the welcome screen appears before you leave. Your notebook stays in this browser.",
    "logout",
  ],
  records: [
    "Saved records",
    "saved records scores completed sessions filter results practice reports evidence",
    "Saved records contains completed classroom quizzes with dates, scores and submitted answers. Choose a date range to narrow the list. Use the calendar in My lab for daily practice.",
    "/records",
  ],
  photosafe: [
    "Photo privacy",
    "sharing visibility private hide visible personal bio photo permission",
    "In Science friends, review your sharing settings. Choose which profile details classmates can see. A profile picture can also be visible to authorized teachers. Never include a password or private contact information.",
    "/friends",
  ],
  match: [
    "Match Lab",
    "matching match connections pairs cove",
    "In Connection Cove, open Match Lab and match each term to its meaning. Read the feedback, then retry the pairs you found tricky.",
    "/island/activities/match",
  ],
  words: [
    "Word Hunt",
    "word hunt wordwood grove puzzle",
    "Open Word Hunt in Wordwood Grove. Select letters in a straight line to find the listed terms. Use the hints if you get stuck.",
    "/island/activities/words",
  ],
  cards: [
    "Flashcards",
    "flashcards memory meadow flash cards flip",
    "Open Flashcards in Memory Meadow. Recall an answer before flipping the card, then decide which ideas need more practice.",
    "/island/activities/cards",
  ],
  planets: [
    "Planet Explorer",
    "passport stamps starlight lookout planet explorer",
    "Select a planet and read the facts, then answer its check. A correct answer earns a stamp. If you miss, use a hint and try again. Collect all eight stamps.",
    "/island/activities/planets",
  ],
  passport: [
    "Discovery passport",
    "activity passport collected badges progress islands",
    "Open your Discovery passport to see progress in Match Lab, Word Hunt, Flashcards and Planet Explorer.",
    "/island/activities/badges",
  ],
  focus: [
    "Focus & practise",
    "timer focus session study distraction break pause pomodoro",
    "In Study Room, select Focus & practise. Choose your study material and use the timer. You can still open study guides or move into practice when you are ready.",
    "/sources",
  ],
  achievements: [
    "Badges",
    "badge achievement badges buddies cute milestone unlock showcase display sticker animal",
    "Open My growth to see Cozy buddies and your next goals. Choose a badge to view the requirement. Use the badge controls in your profile to show the ones you have earned.",
    "/growth",
  ],
  teacher: [
    "Teacher studio",
    "teacher studio admin manage reports classroom teachers dashboard settings student records stock supplies",
    "Teacher Studio is available to authorized teachers. Use Scientists for student profiles, Class reports for saved quiz evidence and Stock & pricing for supplies. Students can send feedback through the Suggestion box.",
    "/teacher",
  ],
  students: [
    "Scientists",
    "student profiles manage students class roster",
    "In Teacher Studio, open Scientists to find a student, review the profile and check classroom account access or credit history.",
    "/teacher/students",
  ],
  reports: [
    "Class reports",
    "class reports quiz results submitted answers teacher note",
    "Teachers can filter completed quizzes in Class reports, inspect submitted answers and leave a teacher note. Students can check their own completed quizzes in Saved records.",
    "/teacher/reports",
  ],
  inbox: [
    "Suggestion inbox",
    "inbox suggestions teacher feedback messages",
    "Teachers can read student feedback in the Suggestion inbox. To send an idea, use the Suggestion box and describe the change you would like.",
    "/teacher/suggestions",
  ],
  health: [
    "Record care",
    "integrity archived archive restore record care",
    "In Teacher Studio, use Record care to check classroom records and balances. Review archived results before restoring them. Archiving preserves original scores and credits.",
    "/teacher/health",
  ],
  stock: [
    "Stock & pricing",
    "stock pricing inventory edit prices supplies",
    "Teachers can open Stock & pricing to update the available quantity, price and details of a supply. Students can check availability and cost in the Supply shop.",
    "/teacher/shop",
  ],
  claims: [
    "Claims desk",
    "claims desk verify reservations cancel pickup code",
    "At the Claims desk, a teacher checks a reservation code before marking the item collected. Cancellations return the credits and stock. Students can find their reservation details through the bell.",
    "/teacher/claims",
  ],
  content: [
    "Science cards",
    "manage question bank edit questions teacher cards",
    "In Teacher Studio, choose Science cards to review the class question bank and edit a card. Students can report a confusing card in the Suggestion box.",
    "/teacher/content",
  ],
  rules: [
    "Lab settings",
    "teacher rules timezone daily limits configure rewards",
    "Teachers can set class rewards, practice limits and the classroom timezone in Lab settings. Students can change their own appearance and sound in their profile.",
    "/teacher/settings",
  ],
  activity: [
    "Activity history",
    "audit teacher activity history edits changes",
    "Teachers can open Activity history to review classroom changes. For your own day-by-day practice history, use the learning calendar in My lab.",
    "/teacher/activity",
  ],
} as const;
export type HelpTopic = keyof typeof entries;
const stop = new Set(
  "i me my a the an is am are was that you can will do does did there it how what why when to of on for from this could would please where want like we our us with about show tell give and help should get go have in if at some use lets open as your turn off up new find send".split(
    " ",
  ),
);
const terms = (s: string) => [
  ...new Set(
    s
      .toLowerCase()
      .replace(/note books?/g, "notebook")
      .replace(/log[ -]?in/g, "login")
      .match(/[a-z0-9]+/g)
      ?.filter((w) => !stop.has(w)) ?? [],
  ),
];
// Prefer named controls and destinations over verbs shared by many tasks.
// Leave general science terms like 'force' or 'element' to the lesson index.
const destinations: [RegExp, HelpTopic][] = [
  [/\babout us\b/, "creators"],
  [
    /\b(sign ?up|register|registration|create (?:an? |my )?account|verification code|verify (?:my )?email|g?mail code|email code|resend (?:my |a |the )?code|no (?:verification )?code|code (?:never arrived|didn.t arrive|is missing))\b/,
    "signup",
  ],
  [
    /\b(sign ?in|log ?in|forgot|reset (?:my )?password|recover (?:my )?account)\b/,
    "login",
  ],
  [/\b(log ?out|log ?off|sign ?out|switch accounts?)\b/, "logout"],
  [/\bchange (?:my )?password\b/, "password"],
  [/\bguest\b/, "guest"],
  [/\b(class reports?|class results|teacher notes?)\b/, "reports"],
  [
    /\b(scientists|class roster|manage students|student profiles)\b/,
    "students",
  ],
  [/\b(record care|archived results|record integrity)\b/, "health"],
  [/\b(suggestion inbox|feedback inbox)\b/, "inbox"],
  [/\b(stock (?:and )?pricing|edit prices|manage stock|inventory)\b/, "stock"],
  [/\b(claims desk|verify a reservation|cancel a reservation)\b/, "claims"],
  [
    /\b(science cards|edit (?:a |the )?(?:question|card)|question bank)\b/,
    "content",
  ],
  [
    /\b(lab settings|classroom settings|teacher settings|classroom timezone)\b/,
    "rules",
  ],
  [/\b(activity history|audit log)\b/, "activity"],
  [/\b(teacher studio|studio overview)\b/, "teacher"],
  [
    /\b(feedback|suggestion box|report (?:a |an )?(?:bug|error|problem|question))\b/,
    "feedback",
  ],
  [/\b(daily challenge|quests?|missions?)\b/, "quests"],
  [/\b(discovery passport|passport stamps)\b/, "passport"],
  [/\bflash ?cards?\b/, "cards"],
  [/\b(badges?|achievements?|cozy buddies)\b/, "achievements"],
  [/\b(learning calendar|learning history|little week)\b/, "diary"],
  [/\b(streaks?|daily goal)\b/, "goal"],
  [/\b(focus (?:and )?practi[cs]e|timer|pomodoro)\b/, "focus"],
  [/\b(periodic table)\b/, "periodic"],
  [/\b(videos?|youtube)\b/, "videos"],
  [/\b(pdfs?|handbooks?)\b/, "documents"],
  [/\b(illustrations?|diagrams?)\b/, "illustrations"],
  [/\b(tiny lab|interactive lab|science lab experiment|simulation)\b/, "lab"],
  [/\b(skills lab|science skills)\b/, "skills"],
  [/\b(science island)\b/, "island"],
  [/\b(offline|without (?:the )?internet|no connection)\b/, "offline"],
  [
    /\b(refresh|outdated|site updates?|website updates?|old version)\b/,
    "refresh",
  ],
  [
    /\b(dark mode|light mode|animations?|reduced motion|color palette)\b/,
    "display",
  ],
  [/\b(branches|subjects|what (?:are the )?topics)\b/, "count"],
  [
    /\b(format|formatting|bold|italic|underline|font|bullets?|highlight|alignment|text size)\b/,
    "format",
  ],
  [/\b(export|back ?up|recover)\b.*\b(notes?|notebooks?|pages?)\b/, "backup"],
  [
    /\b(chat room|room code|(?:create|join|start) (?:a |my |the )?room)\b/,
    "chat",
  ],
  [
    /\b(chat (?:and )?games|partner games|definition duel|science scramble|multiplayer)\b/,
    "duel",
  ],
  [
    /\b(messages|messaging|chat|postcards?|dm|message (?:a |my )?(?:friend|classmate)|send (?:a |my )?message)\b/,
    "messages",
  ],
  [/\b(science friends|friend requests?)\b/, "friends"],
  [/\b(supply shop|shop|buy|spend|stock|pickup)\b/, "shop"],
  [/\b(daily spin|wheel|spin)\b/, "spin"],
  [/\b(leaderboard|rankings?)\b/, "leaderboard"],
  [/\b(daily rewards?|gift|notifications?|bell)\b/, "rewards"],
  [/\b(saved records|completed quizzes)\b/, "records"],
  [/\b(search|search bar|ctrl k)\b/, "search"],
  [/\bfind (?:a |my |the )?(?:lessons?|topics?|notes?)\b/, "search"],
  [/\b(?:find|start|take|begin|try) (?:a |my |the )?(?:quiz|test)\b/, "island"],
  [
    /\b(?:what|which) (?:should|can|to) (?:i )?(?:study|learn|practi[cs]e)\b/,
    "plan",
  ],
];
const topics = (Object.keys(entries) as HelpTopic[]).map((key) => {
  const [title, aliases, body, target] = entries[key];
  return {
    key,
    article: { title, body, target },
    words: terms(aliases + " " + title),
    label: terms(title),
  };
});
// A real lesson term like “stars” must not be corrected to the command “start”.
const lessonWords = new Set(decks.flatMap((deck) => terms(deck.name)));
const frequency = new Map<string, number>();
for (const t of topics)
  for (const w of t.words) frequency.set(w, (frequency.get(w) ?? 0) + 1);
// One edit or adjacent transposition, for a misspelled longer feature name.
function near(a: string, b: string) {
  if (a[0] !== b[0] || a.length < 5 || Math.abs(a.length - b.length) > 1)
    return false;
  let i = 0;
  while (a[i] === b[i] && i < a.length) i++;
  if (a.length !== b.length)
    return a.length > b.length
      ? a.slice(i + 1) === b.slice(i)
      : a.slice(i) === b.slice(i + 1);
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] &&
      b[i] === a[i + 1] &&
      a.slice(i + 2) === b.slice(i + 2))
  );
}
export function helpTopic(
  query: string,
  prior?: HelpTopic,
): HelpTopic | undefined {
  const words = terms(query),
    q = query
      .toLowerCase()
      .replace(/[-&\s]+/g, " ")
      .trim();
  if (
    /^(hi|hello|hey|help|who are you|who is jerry|what can (?:you|jerry) do)[ !?.,]*(jerry)?[ !?.]*$/.test(
      q,
    )
  )
    return "assistant";
  if (
    /\b(made|created|built|developed|programmed|behind|researchers|creators?|developers?)\b/.test(
      q,
    ) &&
    /website|site|research|app|cozy|lab|project|you|jerry/.test(q)
  )
    return "creators";
  if (/\b(tour|walkthrough|navigate|features)\b/.test(q)) return "tour";
  if (
    /^(how (?:can|do) i (?:get )?start|where (?:can|do) i begin)[?.!]*$/.test(
      q,
    ) &&
    !prior
  )
    return "welcome";
  if (
    /^(what is (this |the )?(web ?site|site|cozy science lab|app)|tell me about (this |the )?(web ?site|site|lab|app)|what can (jerry|you) do|what is this for)/.test(
      q,
    )
  )
    return "welcome";
  if (
    /(how many|total|number of).*(questions|lessons|cards|decks|branches|subjects|topics|quizzes)/.test(
      q,
    ) &&
    !/today|due|review|left/.test(q)
  )
    return "count";
  if (/quiz me|show me an example|give me an example/.test(q)) return;
  if (/\b(force|speed|current)\b/.test(q) && /\d/.test(q)) return;
  // Several controls share names with lessons (light, sound, motion).
  // Explanations belong to the tutor, while navigation requests keep their links.
  if (
    /\b(why|explain|what (?:is|are|does)|define|tell me about|calculate|solve|teach me)\b/.test(
      q,
    ) &&
    (words.some(
      (w) =>
        lessonWords.has(w) &&
        ![
          "lab",
          "our",
          "data",
          "table",
          "system",
          "units",
          "systems",
          "s",
        ].includes(w),
    ) ||
      /\b(cell|physics|speed|force|newton|gravity|planets?|osmosis|mass|elements?|atom|wave|electric current|current in|current through)\b/.test(
        q,
      )) &&
    !/\b(mode|effects?|settings?|reduced?|videos?|explorer|simulator|level|streak|credits?|rank|score|progress|quest|grade|class|balance|goal|xp|profile)\b/.test(
      q,
    )
  )
    return;
  if (
    /\b(photos?|pictures?|images?|diagrams?|illustrations?)\b/.test(q) &&
    (/(notebook|note|page|insert|paste)/.test(q) ||
      (prior === "notebook" && !q.includes("profile")))
  )
    return "image";
  if (
    /^(?:(?:where (?:is|can i find)|open|find) (?:the )?)?science lab[?.!]*$/.test(
      q,
    )
  )
    return "lab";
  const matched = destinations.find(([pattern]) => pattern.test(q));
  if (matched) return matched[1];
  if (
    /\b(progress|level|xp|how am i doing)\b/.test(q) &&
    !/skill|unlock|unfinished|continue|save|resume/.test(q)
  )
    return "progress";
  if (/\b(change|edit|update)\b/.test(q) && q.includes("username"))
    return "profile";
  if (/\b(profile pic|pfp)\b/.test(q)) return "photo";
  if (
    /\b(credits?|merits?|points?|coins?)\b/.test(q) &&
    !/rank|leader|shop|buy|spend/.test(q)
  )
    return "rewards";
  if (
    /\b(private|visible|sharing|hide|privacy|who (?:can )?sees?)\b/.test(q) &&
    /profile|avatar|photo|bio/.test(q)
  )
    return "photosafe";
  if (/(word hunt|wordwood)/.test(q)) return "words";
  if (/planet explorer|stamps?/.test(q)) return "planets";
  if (/start (a |my )?(quiz|lesson)|take (a )?quiz/.test(q)) return "island";
  if (
    /\b(what should i|suggest|recommend|study plan|where (do i|to) (start|begin)|study next)\b/.test(
      q,
    ) &&
    !q.includes("review")
  )
    return "plan";
  if (/^how does this work[?.!]*$/.test(q)) return "welcome";
  if (
    /\b(play|game|compete)\b/.test(q) &&
    /friend|classmate|partner|together/.test(q)
  )
    return "duel";
  if (/\b(review|mistakes|missed)\b/.test(q)) return "review";
  if (/garden|flower/.test(q) && !/photo|picture|avatar/.test(q)) return "goal";
  if (
    /\bprofile\b/.test(q) &&
    !/photo|picture|banner|cover|avatar|image/.test(q)
  )
    return "profile";
  if (/\bgrade\b/.test(q) && /change|update|edit/.test(q)) return "profile";
  if (
    prior &&
    /^(and )?(how do i (open|find|do|use) (that|it)|tell me more|where is (it|that)|show me how)[?!. ]*$/.test(
      q,
    )
  )
    return prior;
  if (
    prior &&
    /^(and |but )?(how|where|why|show me|tell me more|open it|what next|can you explain)(\?|\.|!| do i do that| is it| that| it| more| please)*$/i.test(
      q,
    )
  )
    return prior;
  if (
    /^(quiz me|show me an example|another example|give me an example)/i.test(q)
  )
    return;
  const ranked = topics
    .map((t) => {
      let total = 0;
      for (const w of words) {
        if (t.words.includes(w))
          total +=
            Math.log(1 + topics.length / (frequency.get(w) ?? 1)) +
            (t.label.includes(w) ? 1.6 : 0);
        else if (
          !frequency.has(w) &&
          !lessonWords.has(w) &&
          t.words.some((x) => near(w, x))
        )
          total += 2.5;
      }
      return {
        key: t.key,
        score: total > 0 ? total + (t.key === prior ? 0.6 : 0) : 0,
      };
    })
    .sort((a, b) => b.score - a.score);
  if (ranked[0].score < 2.3) return;
  if (words.length >= 3 && ranked[0].score < 3.8 && !prior) return;
  return ranked[0].key;
}

export function helpArticle(
  key: HelpTopic,
  user: User | undefined,
  state: Pick<AppState, "runs" | "rules">,
  today: string,
  online: boolean,
  hasInbox = false,
  classroom = false,
): Article {
  const article: Article = { ...topics.find((t) => t.key === key)!.article };
  if (key === "messages" && !hasInbox) {
    const connected = user && user.id !== "guest" && online;
    if (classroom) {
      article.body =
        "Sign in with a verified student account and accept a Science friend. Both of you need to be listed in Science friends. Then open Together → Messages and choose your friend.";
      article.target = connected ? "profile" : "account";
      return article;
    }
    article.title = "Chat & games";
    article.body = !online
      ? "You can try Chat & games in two tabs of this browser. The chat ends when you leave. Private Messages isn’t available here."
      : (connected
          ? "Use Chat & games to talk during a study session. Science friends is for finding classmates and accepting invitations."
          : "Sign in with a classroom account, then open Chat & games to study with a classmate on another device.") +
        " The chat ends when you leave. Private Messages is limited to test accounts.";
    article.target = !online ? "room" : connected ? "/friends" : "account";
  }
  if (hasInbox && (key === "duel" || key === "chat"))
    article.body = article.body.replaceAll("Chat & games", "Partner games");
  if (
    article.target.startsWith("/teacher") &&
    (user?.role !== "admin" || !online)
  ) {
    article.body = "This area is for classroom teachers. " + article.body;
    if (!user) article.target = "account";
    else if (key === "reports") {
      article.target = online && user.id !== "guest" ? "/records" : "calendar";
      article.title =
        article.target === "/records"
          ? "My saved records"
          : "My learning calendar";
    } else if (key === "stock" || key === "claims") {
      article.target = "/shop";
      article.title = "Supply shop";
    } else article.target = "/suggestions";
  }
  if (user && user.id !== "guest" && (key === "login" || key === "signup")) {
    article.target = "profile";
    article.body =
      "You’re already signed in. To switch accounts, log out first. " +
      article.body;
  }
  if (user) {
    const growth = learningGrowth(user, state.rules);
    const due = user.review.filter(
      (c) => c.due <= today && c.lastReviewed !== today,
    );
    const todayCount = user.daily[today]?.answers ?? 0;
    const run = [...state.runs]
      .reverse()
      .find((r) => r.userId === user.id && !r.completed);
    const next =
      decks
        .filter((d) => d.branch !== "skills" && d.grades.includes(user.grade))
        .sort(
          (a, b) =>
            (user.mastery[a.id]?.completed ?? 0) -
            (user.mastery[b.id]?.completed ?? 0),
        )[0] ?? decks[0];
    if (key === "plan" || key === "resume") {
      if (run) {
        article.target = "/play/" + run.id;
        article.title = "Continue " + deckById(run.deckId)?.name;
        article.body = `You have an unfinished session with ${run.answers.length} of ${run.ids.length} cards answered. Finish that first, then write one thing you learned in your notebook.`;
      } else if (key === "plan" && due.length) {
        article.target = "/review";
        article.title = "Review Box";
        article.body = `Start with ${due.length} due review cards. Read the feedback, then try ${next.name} and write a one-sentence summary.`;
      } else {
        article.target = "/branch/" + next.branch;
        article.title = next.name;
        article.body =
          (key === "resume" ? "You have no unfinished quiz. " : "") +
          `For Grade ${user.grade}, try ${next.name}. Read one example in Study Room, answer eight quiz cards, then check the explanations for anything you missed.`;
      }
    }
    if (key === "progress")
      article.body = `You’re Level ${growth.level}, ${growth.title.name}, with ${user.xp} XP. You need ${growth.remainingXP} more XP for the next level. Visit My growth for badges and the next goal.`;
    if (key === "goal")
      article.body = `You’ve answered ${todayCount} questions today. ${Math.min(todayCount, LEARNING_DAY_GOAL)} of ${LEARNING_DAY_GOAL} flowers are open. Your streak is ${activeLearningStreak(user, today)} days. Each of your first eight answers grows a flower. The garden resets at classroom midnight.`;
    if (key === "quests") {
      const daily = user.daily[today];
      article.body =
        questDefinitions
          .map((q) => {
            const count = daily?.[q.key] ?? 0;
            const status = daily?.quests.includes(q.id)
              ? "collected"
              : count >= q.target
                ? "ready to collect"
                : `${count} of ${q.target}`;
            return `${q.description} (${status}).`;
          })
          .join(" ") +
        ` Each quest earns ${state.rules.questReward} practice merits. Open Daily quests to collect rewards or try today’s challenge.`;
    }
    if (key === "skills") {
      const remaining = Math.max(0, state.rules.skillsLevel - growth.level);
      article.body = remaining
        ? `Science Skills Lab opens at Level ${state.rules.skillsLevel}. You’re at Level ${growth.level}. Earn ${(remaining - 1) * state.rules.xpPerLevel + growth.remainingXP} more XP through practice.`
        : "You’ve unlocked Science Skills Lab. Explore measurement, the scientific method and data.";
      if (remaining) article.target = "/growth";
    }
    if (key === "review")
      article.body = due.length
        ? `You have ${due.length} cards due. Start with ${deckById(due[0].deckId)?.name ?? "the first topic"} in Review Box. Try recalling the answer before looking at a hint.`
        : `No review cards are due today. ${user.review.length ? "Earlier mistakes will return when their review is due." : "Practice a topic first. Cards you miss will appear in Review Box."}`;
    if (key === "notebook")
      article.body += ` You have ${notebooks(user).length} notebook${notebooks(user).length === 1 ? "" : "s"} and ${user.notes.length} saved page${user.notes.length === 1 ? "" : "s"} here.`;
    if (key === "records" && (!online || user.id === "guest")) {
      article.target = "calendar";
      article.body =
        "Your current session keeps practice on this device. Open the learning calendar to view daily answers and accuracy.";
      article.title = "My learning calendar";
    }
    if ((key === "chat" || key === "duel") && (user.id === "guest" || !online))
      article.body +=
        " Your current session supports two tabs in the same browser. For separate devices, both partners need signed-in classroom accounts.";

    if (
      (!online || user.id === "guest") &&
      ["shop", "spin", "rewards", "leaderboard"].includes(key)
    )
      article.body +=
        " This session uses practice merits. Shared class credits require a connected classroom account.";
  } else if (!article.body)
    article.body =
      "Explore as a guest or sign in first. I can then check your practice progress and guide you to the next step.";
  if (!online && (key === "login" || key === "signup"))
    article.body =
      "This is the local demo. Create an account with a username and password on the welcome screen. Local accounts stay in this browser.";
  if (!user && key === "skills") {
    article.body =
      "Science Skills Lab opens at Level " +
      state.rules.skillsLevel +
      ". Earn XP in the other four branches first.";
    article.target = "/growth";
  }
  return article;
}

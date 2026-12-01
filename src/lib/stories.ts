export type StoryQuestion = { q: string; qArabic: string; answer: string; options: string[] };
export type Story = { id: string; title: string; titleArabic: string; emoji: string; lines: { en: string; ar: string }[]; questions: StoryQuestion[] };
export const STORIES: Story[] = [
  { id: "cat", title: "The Cat and the Hat", titleArabic: "القطة والقبعة", emoji: "🐱",
    lines: [{ en: "I see a cat.", ar: "أرى قطة." }, { en: "The cat is on a mat.", ar: "القطة على السجادة." }, { en: "The cat has a red hat.", ar: "لدى القطة قبعة حمراء." }, { en: "The cat is happy.", ar: "القطة سعيدة." }],
    questions: [
      { q: "Where is the cat?", qArabic: "أين القطة؟", answer: "On a mat.", options: ["On a mat.", "In a box.", "On a bed."] },
      { q: "Is the hat red?", qArabic: "هل القبعة حمراء؟", answer: "Yes, it is.", options: ["Yes, it is.", "No, it isn't."] },
    ] },
  { id: "boat", title: "A Boat Trip", titleArabic: "رحلة بالقارب", emoji: "⛵",
    lines: [{ en: "We go on a boat.", ar: "نذهب في قارب." }, { en: "The sea is blue.", ar: "البحر أزرق." }, { en: "We see a big fish.", ar: "نرى سمكة كبيرة." }, { en: "We like the trip.", ar: "نحب الرحلة." }],
    questions: [
      { q: "What color is the sea?", qArabic: "ما لون البحر؟", answer: "Blue.", options: ["Blue.", "Green.", "Red."] },
      { q: "Do they see a fish?", qArabic: "هل يرون سمكة؟", answer: "Yes, they do.", options: ["Yes, they do.", "No, they don't."] },
    ] },
  { id: "night", title: "Good Night", titleArabic: "تصبح على خير", emoji: "🌙",
    lines: [{ en: "It is night.", ar: "إنه الليل." }, { en: "The moon is bright.", ar: "القمر ساطع." }, { en: "Sam reads a book.", ar: "سام يقرأ كتابًا." }, { en: "He turns off the light.", ar: "يطفئ الضوء." }],
    questions: [
      { q: "What does Sam read?", qArabic: "ماذا يقرأ سام؟", answer: "A book.", options: ["A book.", "A letter.", "A map."] },
      { q: "Is the moon bright?", qArabic: "هل القمر ساطع؟", answer: "Yes, it is.", options: ["Yes, it is.", "No, it isn't."] },
    ] },
];
export const ALL_QUESTIONS = STORIES.flatMap((s) => s.questions.map((q) => ({ story: s, ...q })));
export function pickQuestion(prev: number, random = Math.random) {
  if (ALL_QUESTIONS.length < 2) return 0;
  let i = prev;
  while (i === prev) i = Math.floor(random() * ALL_QUESTIONS.length);
  return i;
}

export type Pyramid = { sentence: string; arabic: string; emoji: string };
export const PYRAMIDS: Pyramid[] = [
  { sentence: "The car is red.", arabic: "السيارة حمراء.", emoji: "🚗" },
  { sentence: "The bed is big and red.", arabic: "السرير كبير وأحمر.", emoji: "🛏️" },
  { sentence: "The dog can run very fast.", arabic: "الكلب يستطيع الجري بسرعة كبيرة.", emoji: "🐶" },
  { sentence: "My little cat likes to sleep in the sun.", arabic: "قطتي الصغيرة تحب النوم في الشمس.", emoji: "🐈" },
];
/** Rows of a sentence pyramid: one more word on each row, ending with the full sentence. */
export function pyramidRows(sentence: string) {
  const words = sentence.split(" ");
  return words.map((_, i) => words.slice(0, i + 1).join(" "));
}

export const G_STORY = {
  title: "George and the Village Garden", titleArabic: "جورج وحديقة القرية", emoji: "🌻",
  lines: [
    { en: "George was a gentle giant who lived near a huge village garden.", ar: "كان جورج عملاقًا لطيفًا يعيش قرب حديقة قرية كبيرة." },
    { en: "Each day, he jogged to the edge of the gate to guard the vegetables.", ar: "كل يوم كان يركض إلى طرف البوابة ليحرس الخضروات." },
    { en: "One day, a group of goats sneaked in by a gap in the fence.", ar: "في يوم ما، تسللت مجموعة من الماعز من فتحة في السياج." },
    { en: "They began to gobble the orange carrots and the green cabbage!", ar: "بدأت تلتهم الجزر البرتقالي والملفوف الأخضر!" },
    { en: "George did not get angry. He giggled and gave them ginger biscuits.", ar: "لم يغضب جورج، بل ضحك وأعطاها بسكويت الزنجبيل." },
    { en: "The goats were glad, and the gentle giant gained new friends.", ar: "فرحت الماعز، وكسب العملاق اللطيف أصدقاء جددًا." },
  ],
};
/** Every g-word in the G story: soft /dʒ/ (ج ناعمة) or hard /g/ (ج ثقيلة). */
export const G_WORDS: Record<string, "soft" | "hard"> = {
  george: "soft", gentle: "soft", giant: "soft", huge: "soft", village: "soft", edge: "soft", vegetables: "soft", orange: "soft", cabbage: "soft", ginger: "soft",
  garden: "hard", jogged: "hard", gate: "hard", guard: "hard", group: "hard", goats: "hard", gap: "hard", began: "hard", gobble: "hard", green: "hard",
  get: "hard", angry: "hard", giggled: "hard", gave: "hard", glad: "hard", gained: "hard",
};
export const cleanWord = (w: string) => w.toLowerCase().replace(/[^a-z]/g, "");

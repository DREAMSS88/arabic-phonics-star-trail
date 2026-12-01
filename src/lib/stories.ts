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

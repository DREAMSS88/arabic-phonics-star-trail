export type Pronoun = { word: string; arabic: string; emoji: string; sentence: string; translation: string };
export const PRONOUNS: Pronoun[] = [
  { word: "I", arabic: "أنا", emoji: "🙋", sentence: "I am happy.", translation: "أنا سعيد." },
  { word: "you", arabic: "أنتَ / أنتِ / أنتم", emoji: "🫵", sentence: "You read a book.", translation: "أنت تقرأ كتابًا." },
  { word: "he", arabic: "هو", emoji: "👦", sentence: "He plays.", translation: "هو يلعب." },
  { word: "she", arabic: "هي", emoji: "👧", sentence: "She reads.", translation: "هي تقرأ." },
  { word: "it", arabic: "هو / هي لغير الإنسان", emoji: "🐱", sentence: "It is a cat.", translation: "إنها قطة." },
  { word: "we", arabic: "نحن", emoji: "👨‍👩‍👧", sentence: "We play.", translation: "نحن نلعب." },
  { word: "they", arabic: "هم / هنّ", emoji: "👫", sentence: "They run.", translation: "هم يركضون." },
];
export const OBJECT_PRONOUNS: Pronoun[] = [
  { word: "me", arabic: "لي / إياي", emoji: "🙋", sentence: "Help me, please.", translation: "ساعدني، من فضلك." },
  { word: "you", arabic: "لك / إياك", emoji: "🫵", sentence: "I see you.", translation: "أنا أراك." },
  { word: "him", arabic: "له / إياه", emoji: "👦", sentence: "I help him.", translation: "أنا أساعده." },
  { word: "her", arabic: "لها / إياها", emoji: "👧", sentence: "I help her.", translation: "أنا أساعدها." },
  { word: "it", arabic: "لغير الإنسان", emoji: "⚽", sentence: "I kick it.", translation: "أنا أركلها (الكرة)." },
  { word: "us", arabic: "لنا / إيانا", emoji: "👨‍👩‍👧", sentence: "Help us, please.", translation: "ساعدنا، من فضلك." },
  { word: "them", arabic: "لهم / إياهم", emoji: "👫", sentence: "I help them.", translation: "أنا أساعدهم." },
];
export const POSSESSIVE_ADJECTIVES: Pronoun[] = [
  { word: "my", arabic: "الخاص بي", emoji: "🙋", sentence: "This is my book.", translation: "هذا كتابي." },
  { word: "your", arabic: "الخاص بك / بكم", emoji: "🫵", sentence: "This is your book.", translation: "هذا كتابك." },
  { word: "his", arabic: "الخاص به", emoji: "👦", sentence: "This is his book.", translation: "هذا كتابه." },
  { word: "her", arabic: "الخاص بها", emoji: "👧", sentence: "This is her book.", translation: "هذا كتابها." },
  { word: "its", arabic: "الخاص به / بها لغير الإنسان", emoji: "🐱", sentence: "The cat eats its food.", translation: "القطة تأكل طعامها." },
  { word: "our", arabic: "الخاص بنا", emoji: "👨‍👩‍👧", sentence: "This is our book.", translation: "هذا كتابنا." },
  { word: "their", arabic: "الخاص بهم / بهنّ", emoji: "👫", sentence: "This is their book.", translation: "هذا كتابهم." },
];
export const POSSESSIVE_PRONOUNS: Pronoun[] = [
  { word: "mine", arabic: "ملكي", emoji: "🙋", sentence: "This book is mine.", translation: "هذا الكتاب ملكي." },
  { word: "yours", arabic: "ملكك / ملككم", emoji: "🫵", sentence: "This book is yours.", translation: "هذا الكتاب ملكك." },
  { word: "his", arabic: "ملكه", emoji: "👦", sentence: "This book is his.", translation: "هذا الكتاب ملكه." },
  { word: "hers", arabic: "ملكها", emoji: "👧", sentence: "This book is hers.", translation: "هذا الكتاب ملكها." },
  { word: "ours", arabic: "ملكنا", emoji: "👨‍👩‍👧", sentence: "This book is ours.", translation: "هذا الكتاب ملكنا." },
  { word: "theirs", arabic: "ملكهم / ملكهنّ", emoji: "👫", sentence: "This book is theirs.", translation: "هذا الكتاب ملكهم." },
];
export const PRONOUN_GROUPS = [
  { id: "subject", title: "ضمائر الفاعل", rule: "تخبرنا مَن يفعل الشيء: I أنا، he هو، we نحن. تأتي عادةً قبل الفعل.", words: PRONOUNS },
  { id: "object", title: "ضمائر المفعول به", rule: "تخبرنا مَن يتلقى الفعل: I help him تعني أنا أساعده. تأتي بعد الفعل أو حرف الجر.", words: OBJECT_PRONOUNS },
  { id: "possessive-adjective", title: "الملكية قبل الاسم", rule: "نضع my وyour وhis وher وits وour وtheir قبل اسم الشيء: my book كتابي، her book كتابها. its تعني ملكية، أما it's فتعني it is أو it has.", words: POSSESSIVE_ADJECTIVES },
  { id: "possessive-pronoun", title: "ضمائر الملكية المستقلة", rule: "نستخدم mine وyours وhis وhers وours وtheirs بدل تكرار اسم الشيء: This is my book → This book is mine. لا نضع اسمًا بعدها، ولا نستخدم its عادةً وحدها بهذه الطريقة.", words: POSSESSIVE_PRONOUNS },
];

export function makePronounQuestion(random: () => number = Math.random) {
  const group = PRONOUN_GROUPS[Math.floor(random() * PRONOUN_GROUPS.length)] ?? PRONOUN_GROUPS[0];
  if (!group) throw new Error("Missing pronoun groups");
  const target = group.words[Math.floor(random() * group.words.length)] ?? group.words[0];
  if (!target) throw new Error("Missing pronoun examples");
  const distractors = group.words.filter((p) => p.word !== target.word);
  for (let i = distractors.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const a = distractors[i], b = distractors[j];
    if (a && b) { distractors[i] = b; distractors[j] = a; }
  }
  return { ...target, group: group.title, answer: target.word, gap: target.sentence.replace(new RegExp(`\\b${target.word}\\b`, "i"), "___"), options: [target.word, ...distractors.slice(0, 2).map((p) => p.word)] };
}

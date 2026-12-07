export type SentenceExample = { sentence: string; question: string; translation: string; questionArabic: string; yes: string; no: string; emoji: string; family: "be" | "do" | "does"; distractor?: string };
export const SENTENCE_EXAMPLES: SentenceExample[] = [
  { sentence: "He is happy.", question: "Is he happy?", translation: "هو سعيد.", questionArabic: "هل هو سعيد؟", yes: "Yes, he is.", no: "No, he isn't.", emoji: "😊", family: "be" },
  { sentence: "She is a teacher.", question: "Is she a teacher?", translation: "هي معلمة.", questionArabic: "هل هي معلمة؟", yes: "Yes, she is.", no: "No, she isn't.", emoji: "👩‍🏫", family: "be" },
  { sentence: "They are ready.", question: "Are they ready?", translation: "هم مستعدون.", questionArabic: "هل هم مستعدون؟", yes: "Yes, they are.", no: "No, they aren't.", emoji: "👫", family: "be" },
  { sentence: "It is a cat.", question: "Is it a cat?", translation: "إنها قطة.", questionArabic: "هل هي قطة؟", yes: "Yes, it is.", no: "No, it isn't.", emoji: "🐱", family: "be" },
  { sentence: "You like apples.", question: "Do you like apples?", translation: "أنت تحب التفاح.", questionArabic: "هل تحب التفاح؟", yes: "Yes, I do.", no: "No, I don't.", emoji: "🍎", family: "do" },
  { sentence: "We read books.", question: "Do we read books?", translation: "نحن نقرأ الكتب.", questionArabic: "هل نقرأ الكتب؟", yes: "Yes, we do.", no: "No, we don't.", emoji: "📚", family: "do" },
  { sentence: "They play football.", question: "Do they play football?", translation: "هم يلعبون كرة القدم.", questionArabic: "هل يلعبون كرة القدم؟", yes: "Yes, they do.", no: "No, they don't.", emoji: "⚽", family: "do" },
  { sentence: "He plays football.", question: "Does he play football?", translation: "هو يلعب كرة القدم.", questionArabic: "هل يلعب كرة القدم؟", yes: "Yes, he does.", no: "No, he doesn't.", emoji: "⚽", family: "does", distractor: "plays" },
  { sentence: "She likes milk.", question: "Does she like milk?", translation: "هي تحب الحليب.", questionArabic: "هل تحب الحليب؟", yes: "Yes, she does.", no: "No, she doesn't.", emoji: "🥛", family: "does", distractor: "likes" },
  { sentence: "It eats fish.", question: "Does it eat fish?", translation: "إنه يأكل السمك.", questionArabic: "هل يأكل السمك؟", yes: "Yes, it does.", no: "No, it doesn't.", emoji: "🐈", family: "does", distractor: "eats" },
];
export function sentenceWords(text: string) { return text.replace(/[.?]$/u, "").split(" "); }
export function isWordOrderCorrect(words: readonly string[], target: string) {
  return words.join(" ").toLowerCase() === sentenceWords(target).join(" ").toLowerCase();
}
export function wordBank(example: SentenceExample, question: boolean) {
  const words = sentenceWords(question ? example.question : example.sentence);
  return question && example.distractor ? [...words, example.distractor] : words;
}
export function punctuationFor(target: string): "." | "?" {
  return target.trim().endsWith("?") ? "?" : ".";
}
export function isNextWordCorrect(word: string, placedCount: number, target: string) {
  return sentenceWords(target)[placedCount]?.toLowerCase() === word.toLowerCase();
}

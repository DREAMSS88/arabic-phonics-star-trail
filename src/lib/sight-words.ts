export const PRONOUNS = [
  { word: "I", arabic: "أنا", emoji: "🙋", sentence: "I am happy." },
  { word: "we", arabic: "نحن", emoji: "👨‍👩‍👧", sentence: "We play." },
  { word: "they", arabic: "هم", emoji: "👫", sentence: "They run." },
] as const;

export function makePronounQuestion(random: () => number = Math.random) {
  const target = PRONOUNS[Math.floor(random() * PRONOUNS.length)] ?? PRONOUNS[0];
  return { word: target.word, arabic: target.arabic, emoji: target.emoji, answer: target.word, options: PRONOUNS.map((p) => p.word) };
}
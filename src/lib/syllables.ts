// Browser speech spelling hints, not letter names or long-vowel spellings.
export const SYLLABLE_CONSONANTS = "bcdfghjklmnpqrstvwyz".split("");
export const SYLLABLE_VOWELS = ["a", "e", "i", "o", "u"] as const;
export type SyllableVowel = (typeof SYLLABLE_VOWELS)[number];

// Arabic teaching approximations: fatha, light kasra, strong kasra,
// damma, light fatha. In particular, u must never use the old "oo" hint.
export const SYLLABLE_VOWEL_SOUNDS: Record<SyllableVowel, string> = {
  a: "ah", e: "eh", i: "ee", o: "oh", u: "uh",
};
const CONSONANT_SOUNDS: Record<string, string> = { c: "k", g: "g", q: "kw", w: "w", y: "y" };

export function syllableSpeech(consonant: string, vowel: SyllableVowel): string {
  return `${CONSONANT_SOUNDS[consonant] ?? consonant}${SYLLABLE_VOWEL_SOUNDS[vowel]}`;
}
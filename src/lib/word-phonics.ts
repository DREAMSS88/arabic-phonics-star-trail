import { LETTERS } from "./phonics";

export type PhonicPart = { chunk: string; sound: string };

const GROUPS = ["igh", "sh", "ch", "th", "wh", "ph", "ck", "ee", "ea", "oa", "ow", "ue", "ie", "ai", "ay", "ey", "oo", "ou", "oi", "oy", "ar", "or", "er", "ir", "ur"];
const GROUP_SOUNDS: Record<string, string> = {
  igh: "eye", sh: "shhh", ch: "chuh", th: "thuh", wh: "wuh", ph: "fff", ck: "kuh",
  ee: "ee", ea: "ee", oa: "oh", ow: "oh", ue: "oo", ie: "eye", ai: "ay", ay: "ay", ey: "ay",
  oo: "oo", ou: "ow", oi: "oy", oy: "oy", ar: "ar", or: "or", er: "er", ir: "er", ur: "er",
};
const WORD_PARTS: Record<string, PhonicPart[]> = {
  a: [{ chunk: "a", sound: "uh" }],
  i: [{ chunk: "I", sound: "eye" }],
  the: [{ chunk: "th", sound: "thuh" }, { chunk: "e", sound: "uh" }],
  is: [{ chunk: "i", sound: "ih" }, { chunk: "s", sound: "zzz" }],
  he: [{ chunk: "h", sound: "huh" }, { chunk: "e", sound: "ee" }],
  she: [{ chunk: "sh", sound: "shhh" }, { chunk: "e", sound: "ee" }],
  we: [{ chunk: "w", sound: "wuh" }, { chunk: "e", sound: "ee" }],
  they: [{ chunk: "th", sound: "thuh" }, { chunk: "ey", sound: "ay" }],
  to: [{ chunk: "t", sound: "tuh" }, { chunk: "o", sound: "oo" }],
  go: [{ chunk: "g", sound: "guh" }, { chunk: "o", sound: "oh" }],
  do: [{ chunk: "d", sound: "duh" }, { chunk: "o", sound: "oo" }],
  who: [{ chunk: "wh", sound: "huh" }, { chunk: "o", sound: "oo" }],
  said: [{ chunk: "s", sound: "sss" }, { chunk: "ai", sound: "eh" }, { chunk: "d", sound: "duh" }],
};

function soundFor(word: string, chunk: string, index: number, chunks: string[]) {
  const grouped = GROUP_SOUNDS[chunk];
  if (grouped) return grouped;
  if (chunk === "e" && index === chunks.length - 1 && word.length > 3) return "";
  const magicE = word.endsWith("e") && chunks.at(-1) === "e" && index < chunks.length - 1;
  if (magicE && chunk === "a") return "ay";
  if (magicE && chunk === "i") return "eye";
  if (magicE && chunk === "o") return "oh";
  if (magicE && chunk === "u") return "oo";
  if (chunk === "y" && index === chunks.length - 1) return "ee";
  if (chunk === "c" && /[eiy]/.test(word[index + 1] ?? "")) return "sss";
  if (chunk === "g" && /[eiy]/.test(word[index + 1] ?? "")) return "juh";
  return LETTERS.find((letter) => letter.l === chunk)?.sound ?? chunk;
}

/** Browser-safe, child-friendly phonics chunks and spoken approximations for any tapped word. */
export function phonicsBreakdown(input: string): PhonicPart[] {
  const word = input.toLowerCase().replace(/[^a-z]/g, "");
  if (!word) return [];
  const special = WORD_PARTS[word];
  if (special) return special;
  const chunks: string[] = [];
  let i = 0;
  while (i < word.length) {
    const group = GROUPS.find((g) => word.startsWith(g, i));
    const chunk = group ?? word[i]!;
    const previous = chunks.at(-1);
    if (!(chunk === previous && chunk.length === 1 && !"aeiou".includes(chunk))) chunks.push(chunk);
    i += chunk.length;
  }
  return chunks.map((chunk, index) => ({ chunk, sound: soundFor(word, chunk, index, chunks) })).filter((part) => part.sound);
}

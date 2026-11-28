export type RGroup = {
  team: string;
  sound: string;
  arabic: string;
  family: "ar" | "or" | "er";
  words: { word: string; emoji: string }[];
};

export const R_GROUPS: RGroup[] = [
  { team: "ar", sound: "are", arabic: "آر", family: "ar", words: [{ word: "car", emoji: "🚗" }, { word: "star", emoji: "⭐" }, { word: "park", emoji: "🌳" }] },
  { team: "or", sound: "or", arabic: "أور", family: "or", words: [{ word: "corn", emoji: "🌽" }, { word: "fork", emoji: "🍴" }, { word: "horse", emoji: "🐴" }] },
  { team: "er", sound: "err", arabic: "إِر", family: "er", words: [{ word: "her", emoji: "👩" }, { word: "fern", emoji: "🌿" }, { word: "teacher", emoji: "👩‍🏫" }] },
  { team: "ir", sound: "err", arabic: "إِر", family: "er", words: [{ word: "bird", emoji: "🐦" }, { word: "shirt", emoji: "👕" }, { word: "girl", emoji: "👧" }] },
  { team: "ur", sound: "err", arabic: "إِر", family: "er", words: [{ word: "turn", emoji: "↪️" }, { word: "nurse", emoji: "👩‍⚕️" }, { word: "turtle", emoji: "🐢" }] },
];

export function rOptions(group: RGroup, random: () => number = Math.random): string[] {
  const families = ["ar", "or", "er"] as const;
  const distractors = families.filter((family) => family !== group.family).map((family) => {
    const candidates = R_GROUPS.filter((candidate) => candidate.family === family);
    const candidate = candidates[Math.floor(random() * candidates.length)];
    if (!candidate) throw new Error("Missing R sound family");
    return candidate.team;
  });
  return [group.team, ...distractors];
}

export function makeRQuestion(random: () => number = Math.random) {
  const group = R_GROUPS[Math.floor(random() * R_GROUPS.length)];
  if (!group) throw new Error("Missing R group");
  const word = group.words[Math.floor(random() * group.words.length)];
  if (!word) throw new Error("Missing R word");
  return { answer: group.team, word: word.word, emoji: word.emoji, gap: word.word.replace(group.team, "__"), options: rOptions(group, random) };
}
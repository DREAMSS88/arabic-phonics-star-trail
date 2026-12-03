// Browser-safe progress rules used by the teacher dashboard.
export const STARS_TO_COMPLETE_STAGE = 5;

export const LEVELS = [
  { min: 0, name: "مبتدئ", emoji: "🌱" },
  { min: 20, name: "متعلّم", emoji: "📘" },
  { min: 60, name: "متقدّم", emoji: "🚀" },
  { min: 120, name: "نجم القراءة", emoji: "🌟" },
] as const;

export function levelFor(stars: number) {
  let lvl: (typeof LEVELS)[number] = LEVELS[0];
  for (const l of LEVELS) if (stars >= l.min) lvl = l;
  return lvl;
}

export function completedStages(starsByStage: Record<number, number>) {
  return Object.entries(starsByStage)
    .filter(([s, n]) => Number(s) > 0 && n >= STARS_TO_COMPLETE_STAGE)
    .map(([s]) => Number(s))
    .sort((a, b) => a - b);
}

export function starsPerVisit(stars: number, visits: number) {
  return visits === 0 ? 0 : Math.round((stars / visits) * 10) / 10;
}

export function stageFromPath(path: string) {
  const m = /^\/stage-(\d+)/.exec(path);
  return m ? Number(m[1]) : 0;
}

export function accuracyLevel(answers: number, correct: number) {
  if (answers < 10) return "بانتظار التقييم";
  const accuracy = correct / answers * 100;
  return accuracy >= 80 ? "متقدّم" : accuracy >= 60 ? "نامٍ" : "بحاجة إلى تدريب";
}

export const STAGES_TO_DISPLAY = Array.from({ length: 12 }, (_, i) => i + 1);

import { describe, expect, it } from "vitest";
import { ALL_QUESTIONS, pickQuestion } from "@/lib/stories";
describe("Stage 12 stories", () => {
  it("every question has its answer among unique options", () => {
    for (const q of ALL_QUESTIONS) { expect(q.options).toContain(q.answer); expect(new Set(q.options).size).toBe(q.options.length); }
  });
  it("never repeats the previous question", () => {
    const seq = [0, 0, 0.5]; let k = 0;
    expect(pickQuestion(0, () => seq[k++]!)).not.toBe(0);
  });
});

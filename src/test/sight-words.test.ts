import { describe, expect, it } from "vitest";
import { PRONOUNS, makePronounQuestion } from "@/lib/sight-words";

describe("Stage 10 pronouns", () => {
  it("teaches I = أنا, we = نحن, they = هم", () => {
    expect(PRONOUNS.map((p) => [p.word, p.arabic])).toEqual([["I", "أنا"], ["we", "نحن"], ["they", "هم"]]);
  });
  it("always includes the answer among distinct options", () => {
    for (const v of [0, 0.5, 0.99]) {
      const q = makePronounQuestion(() => v);
      expect(q.options).toContain(q.answer);
      expect(new Set(q.options).size).toBe(3);
    }
  });
});
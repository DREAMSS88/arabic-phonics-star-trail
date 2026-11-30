import { describe, expect, it } from "vitest";
import { PRONOUNS, OBJECT_PRONOUNS, POSSESSIVE_ADJECTIVES, POSSESSIVE_PRONOUNS, PRONOUN_GROUPS, makePronounQuestion } from "@/lib/sight-words";

describe("Stage 10 pronouns", () => {
  it("teaches I = أنا, we = نحن, they = هم", () => {
    expect(PRONOUNS.find((p) => p.word === "I")?.arabic).toBe("أنا");
    expect(PRONOUNS.find((p) => p.word === "we")?.arabic).toBe("نحن");
    expect(PRONOUNS.find((p) => p.word === "they")?.arabic).toBe("هم / هنّ");
  });
  it("always includes the answer among distinct options", () => {
    for (const v of [0, 0.1, 0.25, 0.4, 0.5, 0.7, 0.8, 0.99]) {
      const q = makePronounQuestion(() => v);
      expect(q.options).toContain(q.answer);
      expect(new Set(q.options).size).toBe(3);
      expect(q.options).toHaveLength(3);
      expect(q.gap.replace("___", q.answer).toLowerCase()).toBe(q.sentence.toLowerCase());
    }
  });
  it("includes all subject and object personal pronouns", () => {
    expect(PRONOUNS.map((p) => p.word)).toEqual(["I", "you", "he", "she", "it", "we", "they"]);
    expect(OBJECT_PRONOUNS.map((p) => p.word)).toEqual(["me", "you", "him", "her", "it", "us", "them"]);
  });
  it("includes all possessive forms and the requested book examples", () => {
    expect(POSSESSIVE_ADJECTIVES.map((p) => p.word)).toEqual(["my", "your", "his", "her", "its", "our", "their"]);
    expect(POSSESSIVE_PRONOUNS.map((p) => p.word)).toEqual(["mine", "yours", "his", "hers", "ours", "theirs"]);
    expect(POSSESSIVE_ADJECTIVES.find((p) => p.word === "my")?.sentence).toBe("This is my book.");
    expect(POSSESSIVE_ADJECTIVES.find((p) => p.word === "her")?.sentence).toBe("This is her book.");
    for (const group of PRONOUN_GROUPS) for (const p of group.words) {
      expect(p.sentence.toLowerCase().split(/\W+/)).toContain(p.word.toLowerCase());
      expect(p.translation.length).toBeGreaterThan(0);
    }
  });
});
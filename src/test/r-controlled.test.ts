import { describe, expect, it } from "vitest";
import { R_GROUPS, makeRQuestion, rOptions } from "@/lib/r-controlled";

describe("Stage 8 sounds", () => {
  it("covers ar, or, er, ir and ur with three matching example words each", () => {
    expect(R_GROUPS.map((group) => group.team)).toEqual(["ar", "or", "er", "ir", "ur"]);
    for (const group of R_GROUPS) {
      expect(group.words).toHaveLength(3);
      for (const example of group.words) expect(example.word).toContain(group.team);
    }
  });

  it("never offers er, ir or ur as competing answers for the same sound", () => {
    for (const group of R_GROUPS) {
      for (const value of [0, 0.4, 0.99]) {
        const options = rOptions(group, () => value);
        expect(options).toHaveLength(3);
        expect(options).toContain(group.team);
        expect(new Set(options).size).toBe(3);
        const families = options.map((team) => R_GROUPS.find((entry) => entry.team === team)?.family);
        expect(new Set(families).size).toBe(3);
      }
    }
  });

  it("removes the target letters and includes the answer for each group", () => {
    for (const value of [0, 0.2, 0.4, 0.6, 0.8, 0.99]) {
      const question = makeRQuestion(() => value);
      expect(question.gap.replace("__", question.answer)).toBe(question.word);
      expect(question.gap).toContain("__");
      expect(question.options).toContain(question.answer);
    }
  });
});
import { describe, expect, it } from "vitest";
import { GH_GROUPS } from "@/lib/gh";

describe("Stage 9 GH", () => {
  it("classifies middle GH as silent and distinguishes both word-final sounds", () => {
    const answers = Object.fromEntries(GH_GROUPS.flatMap((group) => group.words.map(({ word }) => [word, group.answer])));
    for (const word of ["night", "light", "fight", "eight", "high", "sigh", "through", "dough"]) expect(answers[word]).toBe("silent");
    for (const word of ["laugh", "cough", "rough", "tough", "enough"]) expect(answers[word]).toBe("f");
  });
});
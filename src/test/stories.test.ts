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
import { G_STORY, G_WORDS, cleanWord, pyramidRows } from "@/lib/stories";
describe("Stage 12 pyramids and G story", () => {
  it("builds a pyramid one word at a time", () => {
    expect(pyramidRows("The car is red.")).toEqual(["The", "The car", "The car is", "The car is red."]);
  });
  it("classifies every g word in the story", () => {
    for (const l of G_STORY.lines) for (const w of l.en.split(" ").map(cleanWord)) if (w.includes("g")) expect(G_WORDS[w], w).toBeDefined();
    expect(G_WORDS["giant"]).toBe("soft"); expect(G_WORDS["goats"]).toBe("hard"); expect(G_WORDS["get"]).toBe("hard");
  });
});

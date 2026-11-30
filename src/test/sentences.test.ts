import { describe, expect, it } from "vitest";
import { SENTENCE_EXAMPLES, isWordOrderCorrect, sentenceWords, wordBank } from "@/lib/sentences";
describe("Stage 11 sentence and yes/no questions", () => {
  it("accepts subject verb object order and rejects reversed order", () => {
    expect(isWordOrderCorrect(["We", "read", "books"], "We read books.")).toBe(true);
    expect(isWordOrderCorrect(["books", "read", "We"], "We read books.")).toBe(false);
  });
  it("moves be before the subject", () => {
    expect(SENTENCE_EXAMPLES.find((e) => e.sentence === "He is happy.")?.question).toBe("Is he happy?");
    expect(SENTENCE_EXAMPLES.find((e) => e.sentence === "They are ready.")?.question).toBe("Are they ready?");
  });
  it("uses do and does with a base verb", () => {
    expect(SENTENCE_EXAMPLES.find((e) => e.sentence === "You like apples.")?.question).toBe("Do you like apples?");
    const example = SENTENCE_EXAMPLES.find((e) => e.sentence === "He plays football.");
    expect(example?.question).toBe("Does he play football?");
    expect(isWordOrderCorrect(["Does", "he", "plays", "football"], "Does he play football?")).toBe(false);
  });
  it("provides yes and no short answers including you to I perspective", () => {
    const example = SENTENCE_EXAMPLES.find((e) => e.question === "Do you like apples?");
    expect(example?.yes).toBe("Yes, I do.");
    expect(example?.no).toBe("No, I don't.");
    for (const e of SENTENCE_EXAMPLES) {
      expect(e.yes.startsWith("Yes,")).toBe(true);
      expect(e.no.startsWith("No,")).toBe(true);
      for (const word of sentenceWords(e.question)) expect(wordBank(e, true)).toContain(word);
    }
  });
});
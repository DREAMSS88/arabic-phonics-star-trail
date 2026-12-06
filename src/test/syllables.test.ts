import { describe, expect, it } from "vitest";
import { SYLLABLE_CONSONANTS, SYLLABLE_VOWELS, SYLLABLE_VOWEL_SOUNDS, syllableSpeech } from "@/lib/syllables";

describe("Stage 4 syllable table", () => {
  it("removes all five x syllables while retaining the other consonants", () => {
    expect(SYLLABLE_CONSONANTS).toEqual("bcdfghjklmnpqrstvwyz".split(""));
    const cells = SYLLABLE_CONSONANTS.flatMap((c) => SYLLABLE_VOWELS.map((v) => `${c}${v}`));
    for (const cell of ["xa", "xe", "xi", "xo", "xu"]) expect(cells).not.toContain(cell);
  });

  it("uses a light fatha hint for u with every retained consonant, never oo", () => {
    const expected = ["buh", "kuh", "duh", "fuh", "guh", "huh", "juh", "kuh", "luh", "muh", "nuh", "puh", "kwuh", "ruh", "suh", "tuh", "vuh", "wuh", "yuh", "zuh"];
    expect(SYLLABLE_CONSONANTS.map((c) => syllableSpeech(c, "u"))).toEqual(expected);
  });

  it("distinguishes the five vowel teaching approximations", () => {
    expect(SYLLABLE_VOWEL_SOUNDS).toEqual({ a: "ah", e: "eh", i: "ee", o: "oh", u: "uh" });
    expect(SYLLABLE_VOWELS.map((v) => syllableSpeech("b", v))).toEqual(["bah", "beh", "bee", "boh", "buh"]);
  });
});
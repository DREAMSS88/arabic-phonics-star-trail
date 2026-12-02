import { describe, it, expect } from "vitest";
import { levelFor, completedStages, starsPerVisit, stageFromPath } from "@/lib/progress";
describe("progress rules", () => {
  it("levels by stars", () => {
    expect(levelFor(0).name).toBe("مبتدئ");
    expect(levelFor(20).name).toBe("متعلّم");
    expect(levelFor(119).name).toBe("متقدّم");
    expect(levelFor(120).name).toBe("نجم القراءة");
  });
  it("stage completes at 5 stars", () => {
    expect(completedStages({ 1: 5, 2: 4, 3: 9, 0: 7 })).toEqual([1, 3]);
  });
  it("stars per visit", () => {
    expect(starsPerVisit(10, 4)).toBe(2.5);
    expect(starsPerVisit(3, 0)).toBe(0);
  });
  it("stage from path", () => {
    expect(stageFromPath("/stage-12")).toBe(12);
    expect(stageFromPath("/")).toBe(0);
  });
});

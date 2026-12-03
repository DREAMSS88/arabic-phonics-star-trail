import { describe, it, expect } from "vitest";
import { weeklyPeriod, weeklyPrompt, weeklyTotalsSchema } from "@/lib/weekly-summary";
describe("weekly summary", () => {
  it("covers exactly seven UTC calendar days", () => { expect(weeklyPeriod(new Date("2026-12-03T05:10:00Z"))).toEqual({ start: "2026-11-27", end: "2026-12-03" }); });
  it("keeps names and credentials out of the model payload", () => {
    const raw = { total_students: 2, active_students: 1, periods: { current: { stars: 5, visits: 2, answers: 8, correct: 5 }, previous: { stars: 0, visits: 0, answers: 0, correct: 0 } }, name: "Private student", password: "private" };
    const totals = weeklyTotalsSchema.parse(raw);
    expect(Object.keys(totals)).toEqual(["total_students", "active_students", "periods"]);
    expect(weeklyPrompt(totals, { start: "2026-11-27", end: "2026-12-03" })).not.toContain("Private student");
    expect(totals.periods.current.stars).toBe(5);
  });
});

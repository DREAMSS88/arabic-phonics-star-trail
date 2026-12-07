import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getStudentStars, recordAnswer, recordStoryReward, recordVisit } from "./progress.functions";
import { STORY_TROPHY_STARS } from "./stories";
import { stageFromPath } from "./progress";

// Device-only stars remain available for guests, never merged into a student.
const KEY = "psb-stars";
const ACTIVE = "psb-active-student";
export function studentSelected(selected: boolean) {
  if (selected) sessionStorage.setItem(ACTIVE, "yes"); else sessionStorage.removeItem(ACTIVE);
  window.dispatchEvent(new Event("psb-student-change"));
}
export function useRecordWrong() {
  const save = useServerFn(recordAnswer);
  return () => {
    if (sessionStorage.getItem(ACTIVE) !== "yes") return;
    const stage = stageFromPath(window.location.pathname);
    if (stage) void save({ data: { stage, correct: false } }).catch(() => window.dispatchEvent(new Event("psb-save-error")));
  };
}
export function useStars() {
  const [stars, setStars] = useState(0);
  const read = useServerFn(getStudentStars);
  const save = useServerFn(recordAnswer);
  const visit = useServerFn(recordVisit);
  const storyReward = useServerFn(recordStoryReward);
  useEffect(() => {
    let alive = true;
    const refresh = () => { void read().then((r) => {
      if (!alive) return;
      if (r) {
        sessionStorage.setItem(ACTIVE, "yes");
        setStars(r.stars);
        if (!sessionStorage.getItem("psb-visit")) {
          sessionStorage.setItem("psb-visit", "yes");
          void visit().catch(() => sessionStorage.removeItem("psb-visit"));
        }
      } else { sessionStorage.removeItem(ACTIVE); setStars(Number(localStorage.getItem(KEY) ?? 0)); }
    }).catch(() => {}); };
    refresh();
    window.addEventListener("psb-student-change", refresh);
    return () => { alive = false; window.removeEventListener("psb-student-change", refresh); };
  }, [read, visit]);
  const add = () => {
    if (sessionStorage.getItem(ACTIVE) !== "yes") {
      setStars((n) => { localStorage.setItem(KEY, String(n + 1)); return n + 1; });
      return;
    }
    const stage = stageFromPath(window.location.pathname);
    setStars((n) => n + 1);
    void save({ data: { stage, correct: true } }).catch(() => {
      setStars((n) => Math.max(0, n - 1));
      window.dispatchEvent(new Event("psb-save-error"));
    });
  };
  const addStoryReward = () => {
    if (sessionStorage.getItem(ACTIVE) !== "yes") {
      setStars((n) => { localStorage.setItem(KEY, String(n + STORY_TROPHY_STARS)); return n + STORY_TROPHY_STARS; });
      return;
    }
    setStars((n) => n + STORY_TROPHY_STARS);
    void storyReward().catch(() => {
      setStars((n) => Math.max(0, n - STORY_TROPHY_STARS));
      window.dispatchEvent(new Event("psb-save-error"));
    });
  };
  return { stars, add, addStoryReward };
}

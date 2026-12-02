import { useEffect, useState } from "react";
import { getStudentStars, recordStar, recordVisit } from "./progress.functions";
import { stageFromPath } from "./progress";

const KEY = "psb-stars";
const STUDENT = "psb-student";
export type Student = { id: string; name: string };

export function getStudent(): Student | null {
  try { return JSON.parse(localStorage.getItem(STUDENT) ?? "null"); } catch { return null; }
}
export function setStudent(s: Student | null) {
  if (s) localStorage.setItem(STUDENT, JSON.stringify(s)); else localStorage.removeItem(STUDENT);
  sessionStorage.removeItem("psb-visit");
}
export function logVisitOnce(s: Student) {
  if (sessionStorage.getItem("psb-visit") === s.id) return;
  sessionStorage.setItem("psb-visit", s.id);
  recordVisit({ data: { studentId: s.id } }).catch(() => {});
}

export function useStars() {
  const [stars, setStars] = useState(0);
  useEffect(() => {
    const s = getStudent();
    if (!s) { setStars(Number(localStorage.getItem(KEY) ?? 0)); return; }
    logVisitOnce(s);
    getStudentStars({ data: { studentId: s.id } }).then((r) => setStars(r.stars)).catch(() => {});
  }, []);
  const add = () => {
    const s = getStudent();
    setStars((n) => { if (!s) localStorage.setItem(KEY, String(n + 1)); return n + 1; });
    if (s) recordStar({ data: { studentId: s.id, stage: stageFromPath(window.location.pathname) } }).catch(() => {});
  };
  return { stars, add };
}

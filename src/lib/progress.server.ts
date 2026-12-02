import { createHash, timingSafeEqual } from "node:crypto";
import { useSession } from "@tanstack/react-start/server";

export function sessionConfig() {
  return {
    password: process.env["SESSION_SECRET"]!,
    name: "teacher-gate",
    maxAge: 60 * 60 * 24 * 30,
    cookie: { httpOnly: true, secure: true, sameSite: "none" as const, path: "/" },
  };
}
export type TeacherSession = { teacher?: boolean };

export function passwordMatches(input: string, expected: string) {
  const a = createHash("sha256").update(input, "utf8").digest();
  const b = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(a, b);
}

export async function isTeacher() {
  const s = await useSession<TeacherSession>(sessionConfig());
  return !!s.data.teacher;
}
export async function requireTeacher() {
  if (!(await isTeacher())) throw new Error("غير مصرح");
}

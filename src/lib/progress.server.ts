import { createHash, timingSafeEqual } from "node:crypto";
import { setResponseHeader, useSession } from "@tanstack/react-start/server";

export function sessionConfig() {
  const password = process.env["SESSION_SECRET"];
  if (!password) throw new Error("تعذّر إعداد الدخول");
  setResponseHeader("Cache-Control", "private, no-store");
  return {
    password, name: "psb-session", maxAge: 60 * 60 * 24 * 7,
    cookie: { httpOnly: true, secure: true, sameSite: "none" as const, path: "/" },
  };
}
export type AppSession = { teacher?: boolean; studentId?: string };
export function passwordMatches(input: string, expected: string) {
  return timingSafeEqual(createHash("sha256").update(input).digest(), createHash("sha256").update(expected).digest());
}
export async function appSession() { return useSession<AppSession>(sessionConfig()); }
export async function requireTeacher() {
  const session = await appSession();
  if (session.data.teacher !== true) throw new Error("سجّلي الدخول أولاً");
}
export async function requireStudent() {
  const session = await appSession();
  if (!session.data.studentId) throw new Error("اختر اسمك أولاً");
  return session.data.studentId;
}

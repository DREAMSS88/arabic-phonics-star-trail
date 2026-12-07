import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { accuracyLevel, completedStages, starsPerVisit } from "./progress";
import { STORY_TROPHY_STARS } from "./stories";

export const listStudents = createServerFn({ method: "GET" }).handler(async () => {
  const { setResponseHeader } = await import("@tanstack/react-start/server");
  setResponseHeader("Cache-Control", "no-store");
  // Deliberate public first-name selector. Never return assessment data here.
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { data, error } = await db.from("students").select("id,name").order("name").limit(1000);
  if (error) throw new Error("تعذّر تحميل الأسماء");
  return data ?? [];
});
export const selectStudent = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ studentId: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { appSession } = await import("./progress.server");
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const { data: student, error } = await db.from("students").select("id,name").eq("id", data.studentId).single();
    if (error || !student) throw new Error("هذا الاسم غير متاح");
    const session = await appSession();
    await session.update({ studentId: student.id });
    const { error: visitError } = await db.from("visits").insert({ student_id: student.id });
    if (visitError) throw new Error("تعذّر حفظ الزيارة");
    return student;
  });
export const studentStatus = createServerFn({ method: "GET" }).handler(async () => {
  const { appSession } = await import("./progress.server");
  const session = await appSession();
  if (!session.data.studentId) return null;
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { data } = await db.from("students").select("id,name").eq("id", session.data.studentId).maybeSingle();
  return data;
});
export const studentLogout = createServerFn({ method: "POST" }).handler(async () => {
  const { appSession } = await import("./progress.server");
  const session = await appSession();
  await session.update({ studentId: "" });
  return { ok: true };
});
export const getStudentStars = createServerFn({ method: "GET" }).handler(async () => {
  const { appSession } = await import("./progress.server");
  const session = await appSession();
  if (!session.data.studentId) return null;
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { count, error } = await db.from("star_events").select("id", { count: "exact", head: true }).eq("student_id", session.data.studentId);
  if (error) throw new Error("تعذّر تحميل النجوم");
  return { stars: count ?? 0 };
});
export const recordAnswer = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ stage: z.number().int().min(1).max(12), correct: z.boolean() }).parse(d))
  .handler(async ({ data }) => {
    const { requireStudent } = await import("./progress.server");
    const studentId = await requireStudent();
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const { error } = await db.from("answer_events").insert({ student_id: studentId, stage: data.stage, correct: data.correct });
    if (error) throw new Error("تعذّر حفظ الإجابة");
    if (data.correct) {
      const { error: starError } = await db.from("star_events").insert({ student_id: studentId, stage: data.stage });
      if (starError) throw new Error("تعذّر حفظ النجمة");
    }
    return { ok: true };
  });
// Trophy stars are rewards only: never insert answer_events or change assessment accuracy.
export const recordStoryReward = createServerFn({ method: "POST" }).handler(async () => {
  const { requireStudent } = await import("./progress.server");
  const studentId = await requireStudent();
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const rows = Array.from({ length: STORY_TROPHY_STARS }, () => ({ student_id: studentId, stage: 12 }));
  const { error } = await db.from("star_events").insert(rows);
  if (error) throw new Error("تعذّر حفظ نجوم القصة");
  return { ok: true };
});
export const recordVisit = createServerFn({ method: "POST" }).handler(async () => {
  const { requireStudent } = await import("./progress.server");
  const studentId = await requireStudent();
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { error } = await db.from("visits").insert({ student_id: studentId });
  if (error) throw new Error("تعذّر حفظ الزيارة");
  return { ok: true };
});
export const teacherStatus = createServerFn({ method: "GET" }).handler(async () => {
  const { appSession } = await import("./progress.server");
  return { teacher: (await appSession()).data.teacher === true };
});
export const teacherLogin = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ password: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => {
    const { appSession, passwordMatches } = await import("./progress.server");
    const { createHash } = await import("node:crypto");
    const { getRequestIP } = await import("@tanstack/react-start/server");
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const expected = process.env["TEACHER_PASSWORD"];
    if (!expected) throw new Error("تعذّر إعداد الدخول");
    const ipHash = createHash("sha256").update(`${process.env["SESSION_SECRET"]}:${getRequestIP({ xForwardedFor: true }) ?? "unknown"}`).digest("hex");
    const { count, error } = await db.from("teacher_login_attempts").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", new Date(Date.now() - 15 * 60e3).toISOString());
    if (error) throw new Error("تعذّر التحقق من الدخول");
    if ((count ?? 0) >= 8) return { ok: false, error: "محاولات كثيرة، انتظري 15 دقيقة" };
    const { error: attemptError } = await db.from("teacher_login_attempts").insert({ ip_hash: ipHash });
    if (attemptError) throw new Error("تعذّر التحقق من الدخول");
    if (!passwordMatches(data.password, expected)) return { ok: false, error: "كلمة المرور غير صحيحة" };
    const session = await appSession();
    await session.update({ teacher: true });
    return { ok: true, error: "" };
  });
export const teacherLogout = createServerFn({ method: "POST" }).handler(async () => {
  const { appSession } = await import("./progress.server");
  const session = await appSession();
  await session.update({ teacher: false });
  return { ok: true };
});
export const addStudent = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ name: z.string().trim().min(1).max(60) }).parse(d))
  .handler(async ({ data }) => {
    const { requireTeacher } = await import("./progress.server");
    await requireTeacher();
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const { error } = await db.from("students").insert({ name: data.name });
    if (error) throw new Error("تعذّر إضافة الطالب");
    return { ok: true };
  });
const summarySchema = z.array(z.object({
  id: z.string(), name: z.string(), stars: z.number(), visits: z.number(), lastVisit: z.string().nullable(),
  byStage: z.record(z.string(), z.number()), answers: z.number(), correct: z.number(), baseline: z.number().nullable(), recent: z.number().nullable(),
  daily: z.array(z.object({ day: z.string(), stars: z.number(), visits: z.number() })),
}));
export const getDashboard = createServerFn({ method: "GET" }).handler(async () => {
  const { requireTeacher } = await import("./progress.server");
  await requireTeacher();
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { data, error } = await db.rpc("student_progress_summary");
  if (error) throw new Error("تعذّر تحميل تقدم الطلاب");
  return summarySchema.parse(data).map((s) => ({ ...s, level: accuracyLevel(s.answers, s.correct), completed: completedStages(s.byStage), perVisit: starsPerVisit(s.stars, s.visits), improvement: s.answers >= 20 && s.baseline !== null && s.recent !== null ? s.recent - s.baseline : null }));
});

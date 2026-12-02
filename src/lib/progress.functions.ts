import { createServerFn } from "@tanstack/react-start";
import { useSession } from "@tanstack/react-start/server";
import { z } from "zod";
import { sessionConfig, passwordMatches, isTeacher, requireTeacher, type TeacherSession } from "./progress.server";
import { completedStages, levelFor, starsPerVisit } from "./progress";

const admin = async () => (await import("@/integrations/supabase/client.server")).supabaseAdmin;
const idSchema = z.object({ studentId: z.string().uuid() });

export const listStudents = createServerFn({ method: "GET" }).handler(async () => {
  const db = await admin();
  const { data, error } = await db.from("students").select("id,name").order("name");
  if (error) throw new Error("تعذّر تحميل الأسماء");
  return data ?? [];
});

export const getStudentStars = createServerFn({ method: "GET" })
  .inputValidator((d) => idSchema.parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const { count } = await db.from("star_events").select("id", { count: "exact", head: true }).eq("student_id", data.studentId);
    return { stars: count ?? 0 };
  });

export const recordStar = createServerFn({ method: "POST" })
  .inputValidator((d) => idSchema.extend({ stage: z.number().int().min(0).max(12) }).parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    await db.from("star_events").insert({ student_id: data.studentId, stage: data.stage });
    return { ok: true };
  });

export const recordVisit = createServerFn({ method: "POST" })
  .inputValidator((d) => idSchema.parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    await db.from("visits").insert({ student_id: data.studentId });
    return { ok: true };
  });

export const teacherStatus = createServerFn({ method: "GET" }).handler(async () => ({ teacher: await isTeacher() }));

export const teacherLogin = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ password: z.string().max(200) }).parse(d))
  .handler(async ({ data }) => {
    const expected = process.env["TEACHER_PASSWORD"];
    if (!expected || !passwordMatches(data.password, expected)) return { ok: false };
    const s = await useSession<TeacherSession>(sessionConfig());
    await s.update({ teacher: true });
    return { ok: true };
  });

export const teacherLogout = createServerFn({ method: "POST" }).handler(async () => {
  const s = await useSession<TeacherSession>(sessionConfig());
  await s.clear();
  return { ok: true };
});

export const addStudent = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ name: z.string().trim().min(1).max(60) }).parse(d))
  .handler(async ({ data }) => {
    await requireTeacher();
    const db = await admin();
    const { error } = await db.from("students").insert({ name: data.name });
    if (error) throw new Error("تعذّر إضافة الطالب");
    return { ok: true };
  });

export const removeStudent = createServerFn({ method: "POST" })
  .inputValidator((d) => idSchema.parse(d))
  .handler(async ({ data }) => {
    await requireTeacher();
    const db = await admin();
    await db.from("students").delete().eq("id", data.studentId);
    return { ok: true };
  });

export const getDashboard = createServerFn({ method: "GET" }).handler(async () => {
  await requireTeacher();
  const db = await admin();
  const since = new Date(Date.now() - 13 * 864e5);
  since.setUTCHours(0, 0, 0, 0);
  const [st, ev, vi] = await Promise.all([
    db.from("students").select("id,name").order("name"),
    db.from("star_events").select("student_id,stage,created_at").limit(50000),
    db.from("visits").select("student_id,created_at").limit(50000),
  ]);
  const days = Array.from({ length: 14 }, (_, i) => new Date(since.getTime() + i * 864e5).toISOString().slice(0, 10));
  return (st.data ?? []).map((s) => {
    const mine = (ev.data ?? []).filter((e) => e.student_id === s.id);
    const myVisits = (vi.data ?? []).filter((v) => v.student_id === s.id);
    const byStage: Record<number, number> = {};
    for (const e of mine) byStage[e.stage] = (byStage[e.stage] ?? 0) + 1;
    const stars = mine.length;
    const lvl = levelFor(stars);
    const lastVisit = myVisits.map((v) => v.created_at).sort().at(-1) ?? null;
    return {
      id: s.id, name: s.name, stars, level: `${lvl.emoji} ${lvl.name}`,
      byStage, completed: completedStages(byStage), visits: myVisits.length,
      perVisit: starsPerVisit(stars, myVisits.length), lastVisit,
      daily: days.map((d) => ({
        day: d,
        stars: mine.filter((e) => e.created_at.slice(0, 10) === d).length,
        visits: myVisits.filter((v) => v.created_at.slice(0, 10) === d).length,
      })),
    };
  });
});

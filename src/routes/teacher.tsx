import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { GraduationCap, LogOut, RefreshCw, Plus, ArrowRight, Star, Users, Footprints, Target, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addStudent, teacherLogin, teacherLogout } from "@/lib/progress.functions";
import { dashboardOptions, teacherStatusOptions } from "@/lib/progress.queries";
import { WeeklySummary, weeklySummaryOptions } from "@/components/WeeklySummary";
import { STAGES_TO_DISPLAY } from "@/lib/progress";

export const Route = createFileRoute("/teacher")({
  loader: async ({ context }) => {
    const status = await context.queryClient.fetchQuery(teacherStatusOptions);
    if (status.teacher) await Promise.all([context.queryClient.ensureQueryData(dashboardOptions), context.queryClient.ensureQueryData(weeklySummaryOptions)]);
    return status;
  },
  head: () => ({ meta: [
    { title: "لوحة الأستاذة أحلام — Phonics Star Builder" },
    { name: "description", content: "متابعة نجوم الطلاب وزياراتهم وتطور أدائهم في تدريبات القراءة الإنجليزية." },
    { property: "og:title", content: "لوحة الأستاذة أحلام — Phonics Star Builder" },
    { property: "og:description", content: "متابعة الطلاب والتقدم في المراحل التعليمية." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: TeacherPage,
  pendingComponent: () => <main dir="rtl" className="p-8 text-center">جارٍ فتح لوحة المعلمة…</main>,
  errorComponent: ({ reset }) => <main dir="rtl" className="p-8 text-center"><p>تعذّر فتح اللوحة.</p><Button onClick={reset} className="mt-4">حاولي مرة أخرى</Button><Button variant="ghost" asChild><Link to="/">المراحل</Link></Button></main>,
  notFoundComponent: () => <p dir="rtl">الصفحة غير موجودة</p>,
});
function TeacherPage() {
  const status = Route.useLoaderData();
  return <main dir="rtl" className="min-h-screen bg-background">
    <header className="border-b border-border bg-sky">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-6">
        <div className="flex items-center gap-3"><GraduationCap className="size-10 shrink-0 text-consonant" /><div><p className="text-sm text-muted-foreground" dir="ltr">Phonics Star Builder</p><h1 className="text-2xl font-extrabold sm:text-3xl">لوحة الأستاذة أحلام</h1></div></div>
        <Button asChild variant="outline"><Link to="/"><ArrowRight /> المراحل</Link></Button>
      </div>
    </header>
    {status.teacher ? <Dashboard /> : <Login />}
  </main>;
}
function Login() {
  const login = useServerFn(teacherLogin);
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return <div className="mx-auto max-w-md px-5 py-16">
    <LockKeyhole className="mb-5 size-10 text-consonant" />
    <h2 className="mb-7 text-2xl font-bold">دخول المعلمة</h2>
    <form onSubmit={async (e) => {
      e.preventDefault(); setBusy(true); setError("");
      try { const r = await login({ data: { password } }); if (r.ok) { setPassword(""); await router.invalidate(); } else setError(r.error); }
      catch { setError("تعذّر الدخول، حاولي مرة أخرى."); } finally { setBusy(false); }
    }} className="space-y-4">
      <label className="block font-semibold" htmlFor="teacher-password">كلمة المرور</label>
      <input id="teacher-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required maxLength={200} className="h-12 w-full rounded-lg border border-input bg-card px-3" dir="ltr" />
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <Button type="submit" className="h-12 w-full text-lg" disabled={busy}>{busy ? "جارٍ التحقق…" : "دخول لوحة التحكم"}</Button>
    </form>
  </div>;
}
function Dashboard() {
  const { data: students } = useSuspenseQuery(dashboardOptions);
  const client = useQueryClient();
  const router = useRouter();
  const logout = useServerFn(teacherLogout);
  const create = useServerFn(addStudent);
  const [name, setName] = useState("");
  const [chosen, setChosen] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const student = students.find((s) => s.id === chosen) ?? students[0];
  const totalStars = students.reduce((n, s) => n + s.stars, 0);
  const totalAnswers = students.reduce((n, s) => n + s.answers, 0);
  const totalCorrect = students.reduce((n, s) => n + s.correct, 0);
  const totalVisits = students.reduce((n, s) => n + s.visits, 0);
  const refresh = async () => { await client.invalidateQueries({ queryKey: ["teacher-dashboard"] }); };
  return <div className="mx-auto max-w-6xl px-5 pb-16">
    <div className="flex flex-wrap items-center justify-between gap-3 py-6"><h2 className="text-xl font-bold">نظرة على الصف</h2><div className="flex gap-2">
      <Button variant="outline" title="تحديث البيانات" onClick={() => void refresh()}><RefreshCw /> تحديث</Button>
      <Button variant="ghost" onClick={async () => { await logout(); client.removeQueries({ queryKey: ["teacher-dashboard"] }); client.removeQueries({ queryKey: ["weekly-summary"] }); await router.invalidate(); }}><LogOut /> خروج</Button>
    </div></div>
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {[{ icon: Users, value: students.length, label: "الطلاب", color: "text-consonant" }, { icon: Star, value: totalStars, label: "النجوم", color: "text-star-foreground" }, { icon: Footprints, value: totalVisits, label: "الزيارات", color: "text-vowel" }, { icon: Target, value: totalAnswers ? `${Math.round(totalCorrect / totalAnswers * 100)}٪` : "—", label: "دقة الإجابات", color: "text-success" }].map((m) => <div key={m.label} className="rounded-lg border border-border bg-card p-5"><m.icon className={`mb-3 size-6 ${m.color}`} /><p className="text-3xl font-extrabold">{m.value}</p><p className="mt-1 text-sm text-muted-foreground">{m.label}</p></div>)}
    </div>
    <WeeklySummary />
    <section className="mt-8 border-y border-border py-6">
      <form className="flex flex-wrap items-end gap-3" onSubmit={async (e) => {
        e.preventDefault(); setBusy(true); setError("");
        try { await create({ data: { name: name.trim() } }); setName(""); await Promise.all([refresh(), client.invalidateQueries({ queryKey: ["student-list"] })]); }
        catch { setError("تعذّر إضافة الطالب، حاولي مرة أخرى."); } finally { setBusy(false); }
      }}><div className="min-w-0 flex-1"><label htmlFor="new-student" className="mb-2 block font-bold">إضافة طالب</label><input id="new-student" value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} placeholder="الاسم الأول أو اسم مستعار" className="h-11 w-full rounded-lg border border-input bg-card px-3" /></div><Button type="submit" className="h-11" disabled={!name.trim() || busy}><Plus /> إضافة</Button></form>
      {error && <p role="alert" className="mt-3 text-destructive">{error}</p>}
    </section>
    {students.length === 0 ? <div className="py-14 text-center"><span className="text-5xl">🌱</span><h2 className="mt-4 text-xl font-bold">الصف ينتظر أول طالب</h2><p className="mt-2 text-muted-foreground">لا توجد نتائج مسجلة بعد.</p></div> : <>
      <section className="py-8"><h2 className="mb-4 text-xl font-bold">طلابك</h2><div className="overflow-x-auto"><table className="w-full min-w-[650px] text-right"><thead className="bg-muted text-sm text-muted-foreground"><tr>{["الطالب", "المستوى", "النجوم", "المراحل المنجزة", "الزيارات", "آخر زيارة"].map((h) => <th key={h} className="px-3 py-3 font-semibold">{h}</th>)}</tr></thead><tbody>{students.map((s) => <tr key={s.id} className={`border-b border-border ${student?.id === s.id ? "bg-sky" : ""}`}><td className="px-3 py-4"><Button variant="link" className="h-auto max-w-60 whitespace-normal p-0 text-base font-bold" onClick={() => setChosen(s.id)}>{s.name}</Button></td><td className="px-3 py-4 text-sm">{s.level}</td><td className="px-3 py-4 font-bold text-star-foreground">{s.stars} ⭐</td><td className="px-3 py-4">{s.completed.length} / 12</td><td className="px-3 py-4">{s.visits}</td><td className="px-3 py-4 text-sm">{s.lastVisit ? new Date(s.lastVisit).toLocaleDateString("ar", { timeZone: "UTC" }) : "لم يدخل بعد"}</td></tr>)}</tbody></table></div></section>
      {student && <section aria-label="تفاصيل تقدم الطالب" className="border-t border-border pt-7">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-bold">تقدم {student.name}</h2><select aria-label="الطالب المعروض" value={student.id} onChange={(e) => setChosen(e.target.value)} className="h-11 max-w-full rounded-lg border border-input bg-card px-3">{students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
        <div className="grid gap-8 lg:grid-cols-2">
          <div><h3 className="mb-4 font-bold">تطور الأداء</h3><dl className="space-y-3">{[["الإجابات الصحيحة", `${student.correct} من ${student.answers}`], ["أول 10 إجابات", student.answers >= 10 && student.baseline !== null ? `${student.baseline}٪` : "بانتظار 10 إجابات"], ["آخر 10 إجابات", student.answers >= 20 && student.recent !== null ? `${student.recent}٪` : "بانتظار 20 إجابة"], ["التغير في الدقة", student.improvement === null ? "لم تتوفر مقارنة بعد" : `${student.improvement > 0 ? "+" : ""}${student.improvement} نقطة مئوية`], ["النجوم لكل زيارة", student.perVisit]].map(([k, v]) => <div key={String(k)} className="flex justify-between gap-3 border-b border-border pb-2"><dt className="text-muted-foreground">{k}</dt><dd className="font-bold">{v}</dd></div>)}</dl></div>
          <div><h3 className="mb-4 font-bold">النشاط خلال آخر 14 يوماً</h3><div className="grid h-36 grid-cols-14 items-end gap-1" dir="ltr">{student.daily.map((d) => <div key={d.day} className="flex h-full flex-col justify-end gap-1" title={`${d.day}: ${d.stars} نجوم، ${d.visits} زيارات`}><div className="min-h-1 rounded-t bg-star" style={{ height: `${d.stars ? Math.max(6, d.stars / Math.max(1, ...student.daily.map((x) => x.stars)) * 75) : 0}%` }} /><span className="text-center text-xs text-muted-foreground">{d.day.slice(8)}</span></div>)}</div><p className="mt-2 text-sm text-muted-foreground">⭐ النجوم اليومية · التواريخ بتوقيت UTC</p></div>
        </div>
        <h3 className="mb-4 mt-8 font-bold">المراحل</h3><div className="grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-4 lg:grid-cols-6">{STAGES_TO_DISPLAY.map((n) => { const count = student.byStage[n] ?? 0; const done = student.completed.includes(n); return <div key={n} className="border-b border-border pb-3"><p className="font-bold">المرحلة {n} {done ? "✓" : ""}</p><p className="mt-1 text-star-foreground">{count} ⭐</p><p className="text-xs text-muted-foreground">{done ? "أُنجز التدريب" : count ? "قيد التدريب" : "لم يبدأ"}</p></div>; })}</div>
      </section>}
    </>}
    <footer className="mt-9 space-y-2 border-t border-border pt-5 text-sm text-muted-foreground"><p>المستوى تقدير لدقة الإجابات: أقل من 10 إجابات لا تكفي للتقييم؛ 80٪ فأكثر متقدّم، 60٪ فأكثر نامٍ، وما دون ذلك يحتاج تدريباً. تُنجز المرحلة عند جمع 5 نجوم فيها.</p><p>تغيّر الدقة يقارن أول 10 إجابات بآخر 10 بعد 20 إجابة؛ اختلاف صعوبة المراحل وإعادة المحاولة قد يؤثران في النتيجة. الزيارات والنجوم لا تثبتان وحدهما تحسّن القراءة.</p><p>اختيار الاسم بلا كلمة مرور لا يتحقق من هوية الطالب. استخدمي الاسم الأول أو اسماً مستعاراً، وليس معلومات شخصية كاملة.</p></footer>
  </div>;
}

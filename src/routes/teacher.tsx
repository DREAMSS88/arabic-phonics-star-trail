import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { GraduationCap, LogOut, RefreshCw, Plus, ArrowRight, Star, Users, Footprints, Target, LockKeyhole, CheckCheck, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addStudent, teacherLogin, teacherLogout } from "@/lib/progress.functions";
import { dashboardOptions, teacherStatusOptions } from "@/lib/progress.queries";
import { WeeklySummary, weeklySummaryOptions } from "@/components/WeeklySummary";
import { STAGES_TO_DISPLAY } from "@/lib/progress";
import { LevelChart, ActivityChart, AccuracyChart, StageChart } from "@/components/TeacherCharts";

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
  return <main dir="rtl" className="teacher-dashboard min-h-screen bg-dashboard-surface">
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <div className="flex items-center gap-3"><div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-dashboard-teal/10"><GraduationCap className="size-7 text-dashboard-teal" /></div><div><p className="text-xs text-muted-foreground" dir="ltr">Phonics Star Builder</p><h1 className="mt-1 text-xl font-bold sm:text-2xl">لوحة الأستاذة أحلام</h1></div></div>
        <div className="flex items-center gap-4"><span className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex"><ShieldCheck className="size-4 text-dashboard-teal" /> مساحة المعلمة الخاصة</span><Button asChild variant="outline"><Link to="/"><ArrowRight /> المراحل</Link></Button></div>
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
  const classDaily = Array.from(new Set(students.flatMap((s) => s.daily.map((d) => d.day)))).sort().map((day) => ({
    day,
    stars: students.reduce((sum, s) => sum + (s.daily.find((d) => d.day === day)?.stars ?? 0), 0),
    visits: students.reduce((sum, s) => sum + (s.daily.find((d) => d.day === day)?.visits ?? 0), 0),
  }));
  const refresh = async () => { await client.invalidateQueries({ queryKey: ["teacher-dashboard"] }); };
  return <div className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
    <div className="flex flex-wrap items-center justify-between gap-3 py-8"><div><p className="mb-1 text-xs font-semibold text-dashboard-teal">متابعة التعلم</p><h2 className="text-2xl font-bold sm:text-3xl">نظرة على الصف</h2><p className="mt-2 text-sm text-muted-foreground">كل خطوة في رحلة القراءة، في مكان واحد.</p></div><div className="flex gap-2">
      <Button variant="outline" title="تحديث البيانات" onClick={() => void refresh()}><RefreshCw /> تحديث</Button>
      <Button variant="ghost" onClick={async () => { await logout(); client.removeQueries({ queryKey: ["teacher-dashboard"] }); client.removeQueries({ queryKey: ["weekly-summary"] }); await router.invalidate(); }}><LogOut /> خروج</Button>
    </div></div>
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {[{ icon: Users, value: students.length, label: "طلاب الصف", color: "text-consonant", detail: "أسماء مسجلة" }, { icon: Star, value: totalStars, label: "النجوم المكتسبة", color: "text-star-foreground", detail: "من جميع المراحل" }, { icon: Footprints, value: totalVisits, label: "مرات الدخول", color: "text-dashboard-coral", detail: "مجموع زيارات الطلاب" }, { icon: Target, value: totalAnswers ? `${Math.round(totalCorrect / totalAnswers * 100)}٪` : "—", label: "دقة الإجابات", color: "text-dashboard-teal", detail: `${totalCorrect} صحيحة من ${totalAnswers}` }].map((m) => <div key={m.label} className="rounded-lg border border-border bg-card p-4 sm:p-5"><div className="mb-4 flex items-center justify-between gap-2"><p className="text-xs font-semibold text-muted-foreground sm:text-sm">{m.label}</p><m.icon className={`size-5 shrink-0 ${m.color}`} /></div><p className="text-3xl font-bold tabular-nums sm:text-4xl">{m.value}</p><p className="mt-3 text-xs text-muted-foreground">{m.detail}</p></div>)}
    </div>
    <div className="mt-8 grid gap-8 border-y border-border bg-card/60 py-7 lg:grid-cols-[1fr_1.3fr]">
      <LevelChart students={students} />
      <section aria-label="نشاط الصف" className="min-w-0 lg:border-r lg:border-border lg:pr-8"><ActivityChart daily={classDaily} /></section>
    </div>
    <section className="mt-8 border-b border-border pb-6">
      <form className="flex flex-wrap items-end gap-3" onSubmit={async (e) => {
        e.preventDefault(); setBusy(true); setError("");
        try { await create({ data: { name: name.trim() } }); setName(""); await Promise.all([refresh(), client.invalidateQueries({ queryKey: ["student-list"] })]); }
        catch { setError("تعذّر إضافة الطالب، حاولي مرة أخرى."); } finally { setBusy(false); }
      }}><div className="min-w-0 flex-1"><label htmlFor="new-student" className="mb-2 block font-bold">إضافة طالب</label><input id="new-student" value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} placeholder="الاسم الأول أو اسم مستعار" className="h-11 w-full rounded-lg border border-input bg-card px-3" /></div><Button type="submit" className="h-11" disabled={!name.trim() || busy}><Plus /> إضافة</Button></form>
      {error && <p role="alert" className="mt-3 text-destructive">{error}</p>}
    </section>
    {students.length === 0 ? <div className="py-14 text-center"><span className="text-5xl">🌱</span><h2 className="mt-4 text-xl font-bold">الصف ينتظر أول طالب</h2><p className="mt-2 text-muted-foreground">لا توجد نتائج مسجلة بعد.</p></div> : <>
      <section className="py-8"><div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-bold">طلابك</h2><span className="text-sm text-muted-foreground">{students.length} طالب</span></div><div className="overflow-x-auto rounded-lg border border-border bg-card"><table className="w-full min-w-[650px] text-right"><thead className="bg-muted text-sm text-muted-foreground"><tr>{["الطالب", "المستوى", "النجوم", "المراحل المنجزة", "الزيارات", "آخر زيارة"].map((h) => <th key={h} className="px-4 py-4 font-semibold">{h}</th>)}</tr></thead><tbody>{students.map((s) => <tr key={s.id} className={`border-b border-border last:border-0 ${student?.id === s.id ? "bg-dashboard-teal/5" : ""}`}><td className="px-4 py-4"><Button variant="link" className="h-auto max-w-60 whitespace-normal p-0 text-base font-bold" onClick={() => setChosen(s.id)}>{s.name}</Button></td><td className="px-4 py-4 text-sm"><span className={`inline-flex items-center gap-2 ${s.level === "متقدّم" ? "text-dashboard-teal" : s.level === "بحاجة إلى تدريب" ? "text-dashboard-coral" : "text-muted-foreground"}`}><span className="size-1.5 shrink-0 rounded-full bg-current" />{s.level}</span></td><td className="px-4 py-4 font-bold text-star-foreground">{s.stars} ⭐</td><td className="px-4 py-4"><span className="flex items-center gap-2"><CheckCheck className="size-4 text-muted-foreground" />{s.completed.length} / 12</span></td><td className="px-4 py-4">{s.visits}</td><td className="px-4 py-4 text-sm text-muted-foreground">{s.lastVisit ? new Date(s.lastVisit).toLocaleDateString("ar", { timeZone: "UTC" }) : "لم يدخل بعد"}</td></tr>)}</tbody></table></div></section>
      {student && <section aria-label="تفاصيل تقدم الطالب" className="border-t border-border pt-7">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-bold">تقدم {student.name}</h2><select aria-label="الطالب المعروض" value={student.id} onChange={(e) => setChosen(e.target.value)} className="h-11 max-w-full rounded-lg border border-input bg-card px-3">{students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
        <div className="grid gap-8 border-b border-border pb-7 lg:grid-cols-2"><AccuracyChart student={student} /><ActivityChart daily={student.daily} /></div>
        <div className="grid gap-8 py-7 lg:grid-cols-2">
          <div><h3 className="mb-4 font-bold">تطور الأداء</h3><dl className="space-y-3">{[["الإجابات الصحيحة", `${student.correct} من ${student.answers}`], ["أول 10 إجابات", student.answers >= 10 && student.baseline !== null ? `${student.baseline}٪` : "بانتظار 10 إجابات"], ["آخر 10 إجابات", student.answers >= 20 && student.recent !== null ? `${student.recent}٪` : "بانتظار 20 إجابة"], ["التغير في الدقة", student.improvement === null ? "لم تتوفر مقارنة بعد" : `${student.improvement > 0 ? "+" : ""}${student.improvement} نقطة مئوية`], ["النجوم لكل زيارة", student.perVisit]].map(([k, v]) => <div key={String(k)} className="flex justify-between gap-3 border-b border-border pb-2"><dt className="text-muted-foreground">{k}</dt><dd className="font-bold">{v}</dd></div>)}</dl></div>
          <div className="flex flex-col justify-center border-r-2 border-dashboard-teal pr-5"><p className="text-sm text-muted-foreground">المستوى الحالي</p><p className="mt-2 text-2xl font-bold">{student.level}</p><p className="mt-4 text-sm text-muted-foreground">المراحل المنجزة</p><p className="mt-1 text-2xl font-bold tabular-nums">{student.completed.length} <span className="text-sm font-normal text-muted-foreground">من 12 مرحلة</span></p></div>
        </div>
        <StageChart byStage={student.byStage} />
        <h3 className="mb-4 mt-8 font-bold">المراحل</h3><div className="grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-4 lg:grid-cols-6">{STAGES_TO_DISPLAY.map((n) => { const count = student.byStage[n] ?? 0; const done = student.completed.includes(n); return <div key={n} className="border-b border-border pb-3"><p className="font-bold">المرحلة {n} {done ? "✓" : ""}</p><p className="mt-1 text-star-foreground">{count} ⭐</p><p className="text-xs text-muted-foreground">{done ? "أُنجز التدريب" : count ? "قيد التدريب" : "لم يبدأ"}</p></div>; })}</div>
      </section>}
    </>}
    <WeeklySummary />
    <footer className="mt-9 space-y-2 border-t border-border pt-5 text-sm text-muted-foreground"><p>المستوى تقدير لدقة الإجابات: أقل من 10 إجابات لا تكفي للتقييم؛ 80٪ فأكثر متقدّم، 60٪ فأكثر نامٍ، وما دون ذلك يحتاج تدريباً. تُنجز المرحلة عند جمع 5 نجوم فيها.</p><p>تغيّر الدقة يقارن أول 10 إجابات بآخر 10 بعد 20 إجابة؛ اختلاف صعوبة المراحل وإعادة المحاولة قد يؤثران في النتيجة. الزيارات والنجوم لا تثبتان وحدهما تحسّن القراءة.</p><p>اختيار الاسم بلا كلمة مرور لا يتحقق من هوية الطالب. استخدمي الاسم الأول أو اسماً مستعاراً، وليس معلومات شخصية كاملة.</p></footer>
  </div>;
}

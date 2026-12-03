import { createFileRoute, Link } from "@tanstack/react-router";
import { STAGES } from "@/lib/phonics";
import { useStars } from "@/lib/stars";
import { useSuspenseQuery } from "@tanstack/react-query";
import { StudentPicker } from "@/components/StudentPicker";
import { studentListOptions, studentStatusOptions } from "@/lib/progress.queries";
import { Button } from "@/components/ui/button";
import { StarCounter } from "@/components/StarCounter";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => { await Promise.all([context.queryClient.ensureQueryData(studentListOptions), context.queryClient.ensureQueryData(studentStatusOptions)]); },
  errorComponent: ({ reset }) => <main dir="rtl" className="p-8 text-center"><p>تعذّر تحميل أسماء الطلاب.</p><Button onClick={reset}>حاول مرة أخرى</Button></main>,
  notFoundComponent: () => <p dir="rtl">الصفحة غير موجودة</p>,
  head: () => ({ meta: [
    { title: "Phonics Star Builder — خريطة المراحل" },
    { name: "description", content: "منصة تفاعلية ممتعة لتعليم الأطفال أصوات الحروف الإنجليزية عبر 12 مرحلة." },
    { property: "og:title", content: "Phonics Star Builder" },
    { property: "og:description", content: "Fun phonics roadmap for kids with Arabic instructions." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Index,
});

function Index() {
  const { stars } = useStars();
  useSuspenseQuery(studentListOptions);
  useSuspenseQuery(studentStatusOptions);
  return (
    <main dir="rtl" className="min-h-screen bg-sky px-4 pb-16">
      <header className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 py-6">
        <h1 className="font-display text-3xl font-extrabold text-primary md:text-5xl" dir="ltr">⭐ Phonics Star Builder</h1>
        <StarCounter stars={stars} />
      </header>
      <StudentPicker />
      <p className="mx-auto mb-10 max-w-5xl text-center text-xl text-foreground/80">اختر مرحلتك وابدأ رحلة النجوم! 🚀</p>
      <ol className="mx-auto grid max-w-5xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {STAGES.map((s, i) => {
          const open = s.n <= 12;
          const card = (
            <div className={`relative h-full rounded-3xl border-4 p-6 text-center shadow-pop transition-transform ${open ? "border-primary bg-card hover:-translate-y-2 hover:rotate-1" : "border-border bg-muted opacity-70"}`}
              style={{ animation: `pop-in .5s ${i * 0.05}s both` }}>
              <span className="absolute -top-4 right-4 rounded-full bg-primary px-3 py-1 text-sm font-bold text-primary-foreground">المرحلة {s.n}</span>
              <div className="text-6xl">{open ? s.emoji : "🔒"}</div>
              <h2 className="mt-3 font-display text-2xl font-bold" dir="ltr">{s.title}</h2>
              <p className="mt-1 text-lg text-muted-foreground">{s.ar}</p>
              <div className="mt-3 text-xl">{open ? "🚀" : "قريباً"}</div>
            </div>
          );
          return <li key={s.n}>{open ? (s.n === 1 ? <Link to="/stage-1">{card}</Link> : s.n === 2 ? <Link to="/stage-2">{card}</Link> : s.n === 3 ? <Link to="/stage-3">{card}</Link> : s.n === 4 ? <Link to="/stage-4">{card}</Link> : s.n === 5 ? <Link to="/stage-5">{card}</Link> : s.n === 6 ? <Link to="/stage-6">{card}</Link> : s.n === 7 ? <Link to="/stage-7">{card}</Link> : s.n === 8 ? <Link to="/stage-8">{card}</Link> : s.n === 9 ? <Link to="/stage-9">{card}</Link> : s.n === 10 ? <Link to="/stage-10">{card}</Link> : s.n === 11 ? <Link to="/stage-11">{card}</Link> : <Link to="/stage-12">{card}</Link>) : card}</li>;
        })}
      </ol>
    </main>
  );
}

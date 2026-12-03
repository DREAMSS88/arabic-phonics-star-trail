import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { UserRound, LogOut, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { selectStudent, studentLogout } from "@/lib/progress.functions";
import { studentListOptions, studentStatusOptions } from "@/lib/progress.queries";
import { studentSelected } from "@/lib/stars";

export function StudentPicker() {
  const { data: students } = useSuspenseQuery(studentListOptions);
  const { data: active } = useSuspenseQuery(studentStatusOptions);
  const [id, setId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const select = useServerFn(selectStudent);
  const logout = useServerFn(studentLogout);
  const client = useQueryClient();
  useEffect(() => {
    const fail = () => setError("تعذّر حفظ آخر إجابة. تحقّق من الاتصال.");
    window.addEventListener("psb-save-error", fail);
    return () => window.removeEventListener("psb-save-error", fail);
  }, []);
  async function start() {
    if (!id) return;
    setBusy(true); setError("");
    try {
      await select({ data: { studentId: id } });
      sessionStorage.setItem("psb-visit", "yes");
      studentSelected(true);
      await client.invalidateQueries({ queryKey: ["selected-student"] });
    } catch { setError("تعذّر اختيار الاسم، حاول مرة أخرى."); }
    finally { setBusy(false); }
  }
  async function leave() {
    setBusy(true);
    try {
      await logout();
      sessionStorage.removeItem("psb-visit"); studentSelected(false);
      await client.invalidateQueries({ queryKey: ["selected-student"] });
      setId("");
    } catch { setError("تعذّر تغيير الطالب، حاول مرة أخرى."); }
    finally { setBusy(false); }
  }
  return <section aria-label="دخول الطالب" className="mx-auto mb-7 max-w-5xl border-y border-consonant/20 py-5">
    <div className="flex flex-wrap items-center justify-between gap-4">
      {active ? <div className="flex flex-wrap items-center gap-3"><UserRound className="text-consonant" /><span className="text-xl font-bold">أهلاً يا {active.name}! 🌟</span><Button variant="outline" disabled={busy} onClick={leave}><LogOut /> تغيير الطالب</Button></div> :
        <form className="flex w-full flex-wrap items-center gap-3 sm:w-auto" onSubmit={(e) => { e.preventDefault(); void start(); }}>
          <label htmlFor="student-name" className="text-xl font-bold">أنا</label>
          <select id="student-name" className="h-12 min-w-0 flex-1 rounded-lg border border-input bg-card px-3 text-lg sm:w-52" value={id} onChange={(e) => setId(e.target.value)} disabled={busy}>
            <option value="">اختر اسمك</option>{students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <Button type="submit" disabled={!id || busy} className="h-12 px-5 text-lg">{busy ? "لحظة…" : "لنبدأ! 🚀"}</Button>
        </form>}
      <Button asChild variant="ghost"><Link to="/teacher"><GraduationCap /> لوحة الأستاذة أحلام</Link></Button>
    </div>
    {!active && students.length === 0 && <p className="mt-3 text-muted-foreground">لم تُضَف أسماء بعد.</p>}
    {error && <p role="alert" className="mt-3 text-destructive">{error}</p>}
  </section>;
}

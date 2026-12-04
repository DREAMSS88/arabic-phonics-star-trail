import { useState } from "react";
import { useSuspenseQuery, useQueryClient, queryOptions } from "@tanstack/react-query";
import { Sparkles, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getWeeklySummary } from "@/lib/weekly-summary.functions";
import { summaryEventSchema, weeklyPeriod } from "@/lib/weekly-summary";
export const weeklySummaryOptions = queryOptions({ queryKey: ["weekly-summary"], queryFn: () => getWeeklySummary(), staleTime: 0 });
export function WeeklySummary() {
  const { data: report } = useSuspenseQuery(weeklySummaryOptions);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const client = useQueryClient();
  const period = weeklyPeriod();
  async function generate() {
    if (busy) return;
    setBusy(true); setText(""); setError("");
    try {
      const response = await fetch("/api/public/weekly-summary", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ regenerate: !!report }) });
      if (!response.ok || !response.body) {
        if (response.status === 409) throw new Error("الملخص قيد الإعداد؛ حدّثي اللوحة بعد اكتماله.");
        throw new Error("تعذّر إعداد الملخص، تحقّقي من الدخول والاتصال.");
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let finished = false;
      while (true) {
        const chunk = await reader.read();
        buffer += decoder.decode(chunk.value, { stream: !chunk.done });
        const lines = buffer.split("\n"); buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = summaryEventSchema.parse(JSON.parse(line));
          if (event.type === "delta") setText((t) => t + event.text);
          if (event.type === "done") { setText(event.text); finished = true; }
          if (event.type === "error") throw new Error(event.message);
        }
        if (chunk.done) break;
      }
      if (!finished) throw new Error("انقطع عرض الملخص. حدّثي اللوحة للتحقق من حفظه قبل توليد جديد.");
      await client.invalidateQueries({ queryKey: ["weekly-summary"] });
    } catch (e) { setError(e instanceof Error ? e.message : "تعذّر إعداد الملخص"); }
    finally { setBusy(false); }
  }
  return <section aria-label="الملخص الأسبوعي" className="mt-8 border-y border-border py-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="flex items-center gap-2 text-xl font-bold"><Sparkles className="text-consonant" /> الملخص الأسبوعي</h2><p className="mt-1 text-sm text-muted-foreground" dir="ltr">{period.start} — {period.end} · UTC</p></div>
      <div className="flex flex-wrap gap-2"><Button variant="ghost" title="قراءة الملخص المحفوظ" disabled={busy} onClick={() => void client.invalidateQueries({ queryKey: ["weekly-summary"] })}><RefreshCw /> تحديث</Button><Button onClick={() => void generate()} disabled={busy || report?.status === "generating"}><Sparkles />{busy ? "جارٍ صياغة الملخص…" : report ? "صياغة جديدة" : "إنشاء الملخص الأسبوعي"}</Button></div>
    </div>
    <div aria-live="polite" className="mt-5 whitespace-pre-wrap text-base leading-8">{text || report?.content || (report?.status === "generating" ? "يجري إعداد الملخص…" : "لا يوجد ملخص محفوظ لهذا الأسبوع.")}</div>
    {error && <p role="alert" className="mt-3 text-destructive">{error}</p>}
    {report?.status === "ready" && <p className="mt-3 text-xs text-muted-foreground">حُفظ في <span dir="ltr">{new Date(report.generated_at).toISOString().slice(0, 16).replace("T", " ")} UTC</span></p>}
    <p className="mt-4 text-xs text-muted-foreground">صياغة AI Gateway من أعداد الصف فقط، دون إرسال أسماء الطلاب. الصياغة الجديدة تستهلك رصيد الذكاء الاصطناعي؛ قراءة الملخص المحفوظ لا تعيد توليده.</p>
  </section>;
}

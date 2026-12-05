import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, ChartColumnIncreasing, ChartPie, Target } from "lucide-react";

type ChartStudent = {
  level: string;
  answers: number;
  baseline: number | null;
  recent: number | null;
  improvement: number | null;
  daily: { day: string; stars: number; visits: number }[];
  byStage: Record<number, number>;
};

const activityConfig = {
  stars: { label: "النجوم", color: "var(--dashboard-gold)" },
  visits: { label: "الزيارات", color: "var(--dashboard-teal)" },
  accuracy: { label: "دقة الإجابات", color: "var(--dashboard-teal)" },
} satisfies ChartConfig;

const levels = [
  { name: "متقدّم", key: "advanced", color: "var(--dashboard-teal)", dot: "bg-dashboard-teal" },
  { name: "نامٍ", key: "growing", color: "var(--consonant)", dot: "bg-consonant" },
  { name: "بحاجة إلى تدريب", key: "practice", color: "var(--dashboard-coral)", dot: "bg-dashboard-coral" },
  { name: "بانتظار التقييم", key: "waiting", color: "var(--muted-foreground)", dot: "bg-muted-foreground" },
] as const;

const levelConfig = Object.fromEntries(levels.map((level) => [level.key, { label: level.name, color: level.color }])) satisfies ChartConfig;

export function LevelChart({ students }: { students: ChartStudent[] }) {
  const data = levels.map((level) => ({ ...level, count: students.filter((s) => s.level === level.name).length, fill: level.color }));
  return <section aria-label="توزيع مستويات الطلاب" className="min-w-0">
    <ChartHeading icon={ChartPie} title="توزيع المستويات" subtitle="مستوى الصف وفق دقة الإجابات" />
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative w-full max-w-60 shrink-0">
        <ChartContainer config={levelConfig} className="aspect-square h-60 w-full" dir="ltr">
          <PieChart accessibilityLayer>
            <Pie data={students.length ? data.filter((d) => d.count > 0) : [{ key: "waiting", count: 1, fill: "var(--muted)" }]} dataKey="count" nameKey="key" innerRadius={76} outerRadius={102} paddingAngle={students.length > 1 ? 3 : 0} stroke="var(--card)" strokeWidth={3} isAnimationActive={false} />
            {students.length > 0 && <ChartTooltip content={<ChartTooltipContent nameKey="key" hideLabel />} />}
          </PieChart>
        </ChartContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><strong className="text-4xl font-bold tabular-nums">{students.length.toLocaleString("ar")}</strong><span className="mt-2 text-sm text-muted-foreground">طلاب الصف</span></div>
      </div>
      <ul className="w-full space-y-4 text-sm">{data.map((d) => <li key={d.key} className="flex items-center gap-2"><span className={`size-2.5 shrink-0 rounded-full ${d.dot}`} /><span className="flex-1">{d.name}</span><strong className="tabular-nums">{d.count.toLocaleString("ar")}</strong><span className="w-12 text-left text-xs text-muted-foreground">{students.length ? Math.round(d.count / students.length * 100) : 0}٪</span></li>)}</ul>
    </div>
  </section>;
}

export function ActivityChart({ daily }: { daily: ChartStudent["daily"] }) {
  const [metric, setMetric] = useState("stars");
  return <section aria-label="نشاط الطالب اليومي" className="min-w-0">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <ChartHeading icon={ChartColumnIncreasing} title="النشاط اليومي" subtitle="آخر 14 يوماً · التوقيت العالمي UTC" />
      <Tabs value={metric} onValueChange={setMetric} dir="rtl"><TabsList aria-label="مؤشر النشاط"><TabsTrigger value="stars">النجوم</TabsTrigger><TabsTrigger value="visits">الزيارات</TabsTrigger></TabsList></Tabs>
    </div>
    <ChartContainer config={activityConfig} className="h-60 w-full aspect-auto" dir="ltr">
      <BarChart data={daily} accessibilityLayer margin={{ left: -22, right: 8, top: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 5" />
        <XAxis dataKey="day" tickFormatter={(day: string) => day.slice(5).replace("-", "/")} tickLine={false} axisLine={false} minTickGap={16} tickMargin={12} />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
        <ChartTooltip content={<ChartTooltipContent labelFormatter={(_, payload) => String(payload[0]?.payload.day ?? "")} />} />
        <Bar dataKey={metric} fill={metric === "stars" ? "var(--dashboard-gold)" : "var(--dashboard-teal)"} radius={[4, 4, 0, 0]} maxBarSize={26} isAnimationActive={false} />
      </BarChart>
    </ChartContainer>
    {!daily.some((d) => d[metric === "stars" ? "stars" : "visits"] > 0) && <p className="mt-2 text-sm text-muted-foreground">لا يوجد نشاط مسجل لهذا المؤشر خلال الفترة.</p>}
  </section>;
}

export function AccuracyChart({ student }: { student: ChartStudent }) {
  const canCompare = student.answers >= 20 && student.baseline !== null && student.recent !== null;
  const data = canCompare ? [{ period: "أول 10 إجابات", accuracy: student.baseline }, { period: "آخر 10 إجابات", accuracy: student.recent }] : [];
  return <section aria-label="مقارنة دقة الإجابات" className="min-w-0">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <ChartHeading icon={TrendingUp} title="تطور دقة الإجابات" subtitle="مقارنة البداية بأحدث الأداء" />
      {canCompare && student.improvement !== null && <span className={`rounded-md px-3 py-1.5 text-sm font-bold ${student.improvement >= 0 ? "bg-dashboard-teal/10 text-dashboard-teal" : "bg-dashboard-coral/10 text-dashboard-coral"}`}><span dir="ltr">{student.improvement > 0 ? "+" : ""}{student.improvement}</span> نقطة مئوية</span>}
    </div>
    {canCompare ? <ChartContainer config={activityConfig} className="h-60 w-full aspect-auto" dir="ltr">
      <LineChart data={data} accessibilityLayer margin={{ left: -10, right: 28, top: 12, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 5" />
        <XAxis dataKey="period" tickLine={false} axisLine={false} tickMargin={12} padding={{ left: 28, right: 28 }} />
        <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={(value: number) => `${value}٪`} tickLine={false} axisLine={false} />
        <ChartTooltip content={<ChartTooltipContent formatter={(value) => <span dir="rtl">دقة الإجابات: <strong>{String(value)}٪</strong></span>} />} />
        <Line type="linear" dataKey="accuracy" stroke="var(--dashboard-teal)" strokeWidth={3} dot={{ r: 6, fill: "var(--dashboard-teal)", stroke: "var(--card)", strokeWidth: 3 }} activeDot={{ r: 8 }} isAnimationActive={false} />
      </LineChart>
    </ChartContainer> : <div className="flex h-60 flex-col items-center justify-center gap-3 bg-muted/40 text-center"><Target className="size-8 text-muted-foreground" /><p className="font-semibold">بانتظار بيانات كافية للمقارنة</p><p className="text-sm text-muted-foreground">{student.answers} من 20 إجابة مسجلة</p></div>}
    <p className="mt-2 text-xs text-muted-foreground">نقطتا مقارنة فقط، وليست قياسات يومية؛ التحسن لا يثبت وحده أثر المنصة.</p>
  </section>;
}

export function StageChart({ byStage }: { byStage: ChartStudent["byStage"] }) {
  const data = Array.from({ length: 12 }, (_, i) => ({ stage: String(i + 1), stars: byStage[i + 1] ?? 0 }));
  return <section aria-label="نجوم الطالب حسب المرحلة" className="min-w-0 border-t border-border py-7">
    <ChartHeading icon={ChartColumnIncreasing} title="النجوم حسب المرحلة" subtitle="المراحل التعليمية من 1 إلى 12" />
    <ChartContainer config={activityConfig} className="h-52 w-full aspect-auto" dir="ltr">
      <BarChart data={data} accessibilityLayer margin={{ left: -24, right: 8, top: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 5" />
        <XAxis dataKey="stage" tickLine={false} axisLine={false} tickMargin={10} interval={0} />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
        <ChartTooltip content={<ChartTooltipContent labelFormatter={(_, payload) => `المرحلة ${String(payload[0]?.payload.stage ?? "")}`} />} />
        <Bar dataKey="stars" radius={[4, 4, 0, 0]} maxBarSize={40} isAnimationActive={false}>{data.map((d) => <Cell key={d.stage} fill={d.stars >= 5 ? "var(--dashboard-teal)" : "var(--dashboard-gold)"} />)}</Bar>
      </BarChart>
    </ChartContainer>
  </section>;
}

function ChartHeading({ icon: Icon, title, subtitle }: { icon: typeof Target; title: string; subtitle: string }) {
  return <div className="mb-5"><h3 className="flex items-center gap-2 text-lg font-bold"><Icon className="size-5 text-dashboard-teal" />{title}</h3><p className="mt-1 text-xs text-muted-foreground">{subtitle}</p></div>;
}
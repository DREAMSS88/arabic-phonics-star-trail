import { z } from "zod";
const periodSchema = z.object({ stars: z.number().nonnegative(), visits: z.number().nonnegative(), answers: z.number().nonnegative(), correct: z.number().nonnegative() });
export const weeklyTotalsSchema = z.object({ total_students: z.number().nonnegative(), active_students: z.number().nonnegative(), periods: z.object({ current: periodSchema, previous: periodSchema }) });
export type WeeklyTotals = z.infer<typeof weeklyTotalsSchema>;
export function weeklyPeriod(now = new Date()) {
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  return { end: end.toISOString().slice(0, 10), start: new Date(end.getTime() - 6 * 864e5).toISOString().slice(0, 10) };
}
export function weeklyPrompt(totals: WeeklyTotals, period: { start: string; end: string }) {
  return `اكتب ملخصاً أسبوعياً موجزاً بالعربية للأستاذة أحلام عن صف منصة Phonics Star Builder، في 3 فقرات قصيرة ونصيحة واحدة عملية. استخدم النص العادي بلا تنسيق Markdown. لا تخترع أسماء أو أرقاماً أو نتائج. البيانات أعداد إجمالية بلا أسماء. اذكر عدد النجوم والزيارات والطلاب النشطين هذا الأسبوع، وقارن بالأسبوع السابق إذا توفرت بيانات. دقة الإجابات = الصحيحة / الإجابات؛ لا تقارن دقة أسبوعين إلا إذا سجل كل أسبوع 10 إجابات على الأقل، وإلا صرّح أن البيانات لا تكفي. إعادة المحاولات وصعوبة المراحل تؤثر في الدقة. لا تدّع أن الدخول للموقع سبب تحسّن القراءة أو أن النجوم وحدها تثبت إتقانها. إذا لم يوجد نشاط فقل ذلك بصراحة. الفترة الحالية 7 أيام من ${period.start} إلى ${period.end} شاملة بتوقيت UTC، والفترة السابقة هي الأيام السبعة السابقة. البيانات الموثقة:\n${JSON.stringify(totals)}`;
}
export const summaryEventSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("delta"), text: z.string() }),
  z.object({ type: z.literal("done"), text: z.string() }),
  z.object({ type: z.literal("error"), message: z.string() }),
]);

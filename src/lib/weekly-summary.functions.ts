import { createServerFn } from "@tanstack/react-start";
import { weeklyPeriod } from "./weekly-summary";
export const getWeeklySummary = createServerFn({ method: "GET" }).handler(async () => {
  const { requireTeacher } = await import("./progress.server");
  await requireTeacher();
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { data, error } = await db.from("weekly_summaries").select("period_start,period_end,content,status,generated_at").eq("period_end", weeklyPeriod().end).maybeSingle();
  if (error) throw new Error("تعذّر تحميل الملخص");
  return data;
});

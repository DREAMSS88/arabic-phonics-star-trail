import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { weeklyPeriod, weeklyPrompt, weeklyTotalsSchema } from "./weekly-summary";
import { requireTeacher } from "./progress.server";
import { z } from "zod";

export async function streamWeeklySummary(request: Request) {
  try { await requireTeacher(); } catch { return Response.json({ error: "سجّلي الدخول إلى لوحة المعلمة أولاً" }, { status: 401 }); }
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== new URL(request.url).host) return Response.json({ error: "طلب غير مسموح" }, { status: 403 });
  const body = z.object({ regenerate: z.boolean().default(false) }).safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "طلب غير صحيح" }, { status: 400 });
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const period = weeklyPeriod();
  const { data: existing } = await db.from("weekly_summaries").select("content,status").eq("period_end", period.end).maybeSingle();
  if (existing?.status === "ready" && !body.data.regenerate) {
    return new Response(JSON.stringify({ type: "done", text: existing.content }) + "\n", { headers: { "Content-Type": "application/x-ndjson", "Cache-Control": "private, no-store" } });
  }
  const { data, error } = await db.rpc("weekly_learning_totals");
  if (error) return Response.json({ error: "تعذّر تحميل بيانات الأسبوع" }, { status: 503 });
  const totals = weeklyTotalsSchema.parse(data);
  const { data: reserved, error: reserveError } = await db.rpc("reserve_weekly_summary", { end_date: period.end, start_date: period.start, snapshot: totals, regenerate: body.data.regenerate });
  if (reserveError || !reserved) return Response.json({ error: "يوجد ملخص جارٍ إعداده أو محفوظ بالفعل. حدّثي اللوحة لقراءته." }, { status: 409 });
  const encoder = new TextEncoder();
  let disconnected = false;
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: object) => { if (!disconnected) { try { controller.enqueue(encoder.encode(JSON.stringify(event) + "\n")); } catch { disconnected = true; } } };
      let text = "";
      let completed = false;
      try {
        const response = await streamResponse({
          model: "openai/gpt-6-astra", reasoning: { effort: "low" },
          input: weeklyPrompt(totals, period),
        });
        for await (const event of response) {
          if (event.type === "response.output_text.delta") { text += event.delta; send({ type: "delta", text: event.delta }); }
          if (event.type === "response.completed") completed = true;
          if (event.type === "response.failed" || event.type === "response.incomplete" || event.type === "response.refusal.done") throw new Error("لم يكتمل الملخص");
        }
        if (!completed || !text.trim()) throw new Error("لم يكتمل الملخص");
        const { error: saveError } = await db.from("weekly_summaries").update({ content: text, status: "ready", generated_at: new Date().toISOString() }).eq("period_end", period.end);
        if (saveError) throw new Error("تعذّر حفظ الملخص");
        send({ type: "done", text });
      } catch (error) {
        // Never automatically replay a billed/ambiguous generation.
        if (error instanceof GatewayError) console.error("Weekly summary gateway failure", { code: error.code, ids: error.ids });
        await db.from("weekly_summaries").update({ status: "failed" }).eq("period_end", period.end);
        send({ type: "error", message: "لم يكتمل إعداد الملخص. قد تكون الصياغة بدأت بالفعل؛ لا تعيدي المحاولة إلا إذا رغبتِ بتوليد جديد." });
      } finally { if (!disconnected) controller.close(); }
    },
    cancel() { disconnected = true; },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}

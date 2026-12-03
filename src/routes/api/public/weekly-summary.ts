import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/api/public/weekly-summary")({
  server: { handlers: { POST: async ({ request }) => {
    const { streamWeeklySummary } = await import("@/lib/weekly-summary.server");
    return streamWeeklySummary(request);
  } } },
});

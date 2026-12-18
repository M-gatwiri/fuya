import { failure, withAccount } from "@/server/lib/api";
import { loadReport } from "@/server/modules/reports";
import { reportContent } from "@/lib/report-content";

export const GET = withAccount<RouteContext<"/api/reports/[id]">>(async (userId, request, context) => {
  const report = await loadReport(userId, (await context.params).id);
  if (!report) return failure(404, "not_found", "Report not found.");
  return Response.json({ ...report, includedCount: reportContent(report).includedCount });
});

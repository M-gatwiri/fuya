import { failure, withAccount } from "@/server/lib/api";
import { loadReport, renderReport } from "@/server/modules/reports";
import { readLogo } from "@/server/modules/profile";

export const GET = withAccount<RouteContext<"/api/reports/[id]/pdf">>(async (userId, request, context) => {
  const report = await loadReport(userId, (await context.params).id);
  if (!report) return failure(404, "not_found", "Report not found.");
  const stream = report.author.hasLogo ? await readLogo(userId) : null;
  const logo = stream ? Buffer.from(await new Response(stream).arrayBuffer()) : undefined;
  const pdf = await renderReport(report, logo);
  const name = report.client.name.replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 60);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${name}-SEO-${report.period.periodStart}-${report.period.periodEnd}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
});

import { Suspense } from "react";
import { ReportBuilder } from "@/components/reports/report-builder";

export default function ReportPage({ params }: PageProps<"/clients/[id]/report">) {
  return <Suspense fallback={<p role="status">Opening report…</p>}><ReportBuilder params={params} /></Suspense>;
}

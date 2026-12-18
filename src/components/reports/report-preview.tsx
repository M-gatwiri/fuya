import Image from "next/image";
import { Card } from "@/components/ui/card";
import { displayDate, reportContent } from "@/lib/report-content";
import type { ReportData } from "@/schemas/reports";

export function ReportPreview({ report }: { report: ReportData }) {
  const content = reportContent(report);
  return (
    <Card className="gap-5 border-t-4 border-t-primary p-6 wrap-anywhere">
      {report.author.hasLogo && <Image unoptimized src="/api/profile/logo" alt="Business logo"
        width={120} height={54} className="h-14 w-32 object-contain object-left" />}
      <header>
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">SEO performance report</p>
        <h2 className="mt-2 text-2xl font-bold">{report.client.name}</h2>
        <p className="text-sm text-primary">{report.client.website}</p>
        <p className="mt-2">{content.periodLabel}</p>
      </header>
      <div className="space-y-1 rounded-lg bg-muted p-4 text-sm">
        <p className="font-medium">Prepared by {content.preparedBy}</p>
        <p className="whitespace-pre-line">{content.contact}</p>
        <p>Submitted {displayDate(report.draft.submittedOn)}</p>
      </div>
      {content.sections.map(section => (
        <section key={section.title} className="space-y-3 text-sm">
          <h3 className="text-lg font-semibold text-primary">{section.title}</h3>
          {section.text.trim() && <p className="whitespace-pre-wrap">{section.text}</p>}
          {section.blocks.map((block, i) => (
            <div key={i} className="border-l-2 border-primary/30 pl-3">
              <h4 className="font-semibold">{block.heading}</h4>
              <p className="mb-1 text-xs text-primary">{block.context}</p>
              {block.lines.map((line, j) => <p className="whitespace-pre-wrap" key={j}>{line}</p>)}
            </div>
          ))}
        </section>
      ))}
    </Card>
  );
}

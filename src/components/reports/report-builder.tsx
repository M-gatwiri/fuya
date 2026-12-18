"use client";

import { use, useState } from "react";
import Link from "next/link";
import { subMonths } from "date-fns";
import { ArrowLeft, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useReport, useReportDraft } from "@/hooks/use-report";
import { categories } from "@/schemas/entries";
import { reportPeriod, type Period, type ReportData } from "@/schemas/reports";
import { displayDate, metricKeys, metrics } from "@/lib/report-content";
import { monthBounds } from "@/lib/work-dates";
import { ReportPreview } from "./report-preview";

function month(clientId: string, offset = 0): Period {
  const { from, to } = monthBounds(subMonths(new Date(), offset));
  return { clientId, periodStart: from, periodEnd: to };
}

export function ReportBuilder({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <Builder key={id} clientId={id} />;
}

function Builder({ clientId }: { clientId: string }) {
  const [period, setPeriod] = useState(() => month(clientId));
  const query = useReport(period);
  return (
    <>
      <Link href={`/clients/${clientId}`} className="inline-flex items-center gap-2 text-sm text-primary">
        <ArrowLeft className="size-4" /> Back to client
      </Link>
      <h1 className="text-3xl font-bold tracking-tight">Report builder</h1>
      {query.isPending ? <p role="status">Loading report…</p>
        : query.isError ? <p role="alert">{query.error.message} <Button variant="link" onClick={() => query.refetch()}>Retry</Button></p>
        : <Editor key={query.data.id} report={query.data} changePeriod={setPeriod} />}
    </>
  );
}

function Editor({ report, changePeriod }: { report: ReportData; changePeriod: (period: Period) => void }) {
  const { draft, update, status } = useReportDraft(report);
  const [dates, setDates] = useState(report.period);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  const excluded = new Set(draft.excludedEntryIds);
  const locked = status !== "saved" || downloading;
  const valid = reportPeriod.safeParse(dates).success;
  const changed = dates.periodStart !== report.period.periodStart || dates.periodEnd !== report.period.periodEnd;

  function choose(period: Period) {
    setDates(period);
    changePeriod(period);
  }

  async function download() {
    setDownloading(true);
    setDownloadError(false);
    try {
      const response = await fetch(`/api/reports/${report.id}/pdf`);
      if (!response.ok || !response.headers.get("content-type")?.includes("application/pdf")) throw new Error();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(await response.blob());
      link.download = `${report.client.name}-SEO-${report.period.periodStart}-${report.period.periodEnd}.pdf`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    } catch {
      setDownloadError(true);
    } finally {
      setDownloading(false);
    }
  }

  function textField(key: "summary" | "anchorStrategy" | "nextSteps", label: string) {
    return (
      <label className="grid gap-2 text-sm font-medium">
        {label}
        <textarea className="rounded-lg border border-input p-3 font-normal focus-visible:outline-ring"
          rows={key === "anchorStrategy" ? 2 : 4} maxLength={key === "anchorStrategy" ? 5000 : 10000}
          value={draft[key]} onChange={event => update({ [key]: event.target.value })} />
      </label>
    );
  }

  return (
    <>
      <Card className="gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold wrap-anywhere">{report.client.name}</h2>
          <div className="flex gap-2">
            <Button disabled={locked} variant="outline" onClick={() => choose(month(dates.clientId))}>This month</Button>
            <Button disabled={locked} variant="outline" onClick={() => choose(month(dates.clientId, 1))}>Last month</Button>
          </div>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          {(["periodStart", "periodEnd"] as const).map(key => (
            <label key={key} className="grid min-w-0 gap-1 text-sm font-medium">
              {key === "periodStart" ? "From" : "To"}
              <Input type="date" value={dates[key]} onChange={event => setDates({ ...dates, [key]: event.target.value })} />
            </label>
          ))}
          <Button variant="outline" disabled={locked || !valid || !changed} onClick={() => choose(dates)}>Apply dates</Button>
        </div>
        {!valid && <p role="alert" className="text-destructive">Enter both dates in chronological order.</p>}
        {changed && <p className="text-sm">Apply dates to switch drafts. Edits still belong to the preview period.</p>}
      </Card>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card className="min-w-0 p-5">
          <fieldset disabled={downloading} className="grid min-w-0 gap-5">
            <label className="grid gap-2 text-sm font-medium">Date submitted
              <Input type="date" value={draft.submittedOn} onChange={event => update({ submittedOn: event.target.value })} />
            </label>
            {textField("summary", "Executive summary")}
            <fieldset>
              <legend className="mb-2 font-semibold">Included work ({report.entries.length - excluded.size})</legend>
              <div className="max-h-72 divide-y overflow-y-auto">
                {!report.entries.length && <p className="text-sm text-muted-foreground">No work logged in this period.</p>}
                {report.entries.map(entry => (
                  <label key={entry.id} className="flex items-start gap-3 py-2 text-sm">
                    <input type="checkbox" className="mt-1 size-4 shrink-0 accent-primary" checked={!excluded.has(entry.id)}
                      onChange={event => update({ excludedEntryIds: event.target.checked
                        ? draft.excludedEntryIds.filter(id => id !== entry.id) : [...draft.excludedEntryIds, entry.id] })} />
                    <span className="wrap-anywhere">
                      <span className="block text-xs text-muted-foreground">{displayDate(entry.workDate)} · {categories[entry.category]}</span>
                      {entry.title || entry.description}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="grid gap-3 sm:grid-cols-2">
              <legend className="mb-3 font-semibold">Internal linking</legend>
              {metricKeys.map(key => (
                <label key={key} className="grid content-end gap-1 text-sm">{metrics[key]}
                  <Input type="number" min={0} step={1} max={2147483647} value={draft[key] ?? ""}
                    onChange={event => update({ [key]: event.target.value === "" ? null : event.target.valueAsNumber })} />
                </label>
              ))}
            </fieldset>
            {textField("anchorStrategy", "Anchor text strategy")}
            {textField("nextSteps", "Recommendations and next steps")}
          </fieldset>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span role="status" className="text-sm text-muted-foreground">
              {status === "saved" ? "Draft saved" : status === "saving" ? "Saving…" :
                status === "invalid" ? "Check the date and use whole, nonnegative counts." : "Save failed."}
            </span>
            {status === "failed" && <Button variant="outline" onClick={() => update({})}>Retry save</Button>}
            <Button disabled={locked || changed} onClick={download}>
              <Download aria-hidden="true" />{downloading ? "Generating…" : "Download PDF"}
            </Button>
          </div>
          {downloadError && <p role="alert" className="text-destructive">Could not generate the PDF. Please retry.</p>}
        </Card>
        <div className="min-w-0 space-y-3 lg:sticky lg:top-6 lg:max-h-[90vh] lg:overflow-auto">
          <h2 className="font-semibold">Live preview</h2>
          <ReportPreview report={{ ...report, draft }} />
        </div>
      </div>
    </>
  );
}

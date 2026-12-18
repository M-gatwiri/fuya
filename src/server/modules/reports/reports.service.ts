import "server-only";
import type { Draft, Period, ReportData } from "@/schemas/reports";
import { getClient } from "@/server/modules/clients";
import { listEntries } from "@/server/modules/entries";
import { getProfile } from "@/server/modules/profile";
import { findReport, upsertReport } from "./reports.repository";

export async function saveReport(userId: string, period: Period, draft?: Draft) {
  if (!await getClient(userId, period.clientId)) return null;
  return upsertReport(period, draft);
}

const day = (date: Date) => date.toISOString().slice(0, 10);

export async function loadReport(userId: string, id: string): Promise<ReportData | null> {
  const row = await findReport(id);
  if (!row) return null;
  const client = await getClient(userId, row.clientId);
  if (!client) return null;
  const period = { clientId: client.id, periodStart: day(row.periodStart), periodEnd: day(row.periodEnd) };
  const [author, entries] = await Promise.all([
    getProfile(userId),
    listEntries(userId, { clientId: client.id, from: period.periodStart, to: period.periodEnd }),
  ]);
  if (!author || !entries) return null;
  const excluded = new Set(row.excludedEntryIds);
  return {
    id: row.id, period,
    client: { name: client.name, website: client.website },
    author: {
      name: author.name, businessName: author.businessName, phone: author.phone, email: author.email,
      address: author.address, website: author.website, hours: author.hours, hasLogo: Boolean(author.logoUrl),
    },
    draft: {
      summary: row.summary ?? "", nextSteps: row.nextSteps ?? "", anchorStrategy: row.anchorStrategy ?? "",
      linksAdded: row.linksAdded, pagesLinked: row.pagesLinked,
      orphansFound: row.orphansFound, orphansFixed: row.orphansFixed,
      submittedOn: day(row.submittedOn ?? new Date()),
      excludedEntryIds: entries.filter(entry => excluded.has(entry.id)).map(entry => entry.id),
    },
    // Only report-safe fields cross this boundary, even for unchecked entries.
    entries: entries.map(entry => ({
      id: entry.id, category: entry.category, title: entry.title, description: entry.description,
      workDate: entry.workDate, status: entry.status, url: entry.url, keyword: entry.keyword,
      optimisations: entry.optimisations,
    })),
  };
}

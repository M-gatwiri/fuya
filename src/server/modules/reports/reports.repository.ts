import "server-only";
import { db } from "@/server/lib/db";
import type { Period, Draft } from "@/schemas/reports";

export function findReport(id: string) {
  return db.report.findUnique({ where: { id } });
}

export function upsertReport(period: Period, draft?: Draft) {
  const key = {
    clientId: period.clientId,
    periodStart: new Date(period.periodStart),
    periodEnd: new Date(period.periodEnd),
  };
  const changes = draft ? { ...draft, submittedOn: new Date(draft.submittedOn) } : {};
  return db.report.upsert({
    where: { clientId_periodStart_periodEnd: key },
    create: { ...key, excludedEntryIds: [], ...changes },
    update: changes,
    select: { id: true },
  });
}

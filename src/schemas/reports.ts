import { z } from "zod";
import type { Entry } from "./entries";
import type { Profile } from "./profile";

const numberField = z.number().int().min(0).max(2147483647).nullable();
export const reportPeriod = z.strictObject({
  clientId: z.string().min(1),
  periodStart: z.iso.date(),
  periodEnd: z.iso.date(),
}).refine(data => data.periodStart <= data.periodEnd, "Check the reporting period.");

export const reportDraft = z.strictObject({
  summary: z.string().max(10000),
  nextSteps: z.string().max(10000),
  anchorStrategy: z.string().max(5000),
  linksAdded: numberField,
  pagesLinked: numberField,
  orphansFound: numberField,
  orphansFixed: numberField,
  submittedOn: z.iso.date(),
  excludedEntryIds: z.array(z.string().min(1).max(128)),
});

export const reportRequest = reportPeriod.safeExtend({ draft: reportDraft.optional() });
export type Period = z.infer<typeof reportPeriod>;
export type Draft = z.infer<typeof reportDraft>;
export type ReportEntry = Pick<Entry, "id" | "workDate" | "category" | "title" | "description"
  | "status" | "url" | "keyword" | "optimisations">;
export type ReportData = {
  id: string;
  period: Period;
  draft: Draft;
  client: { name: string; website: string | null };
  author: Omit<Profile, "id" | "logoUrl"> & { hasLogo: boolean };
  entries: ReportEntry[];
};

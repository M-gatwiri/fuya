import { format, parseISO } from "date-fns";
import { categories, optimisations } from "@/schemas/entries";
import type { ReportData, ReportEntry } from "@/schemas/reports";

export const metrics = {
  linksAdded: "Links added", pagesLinked: "Pages receiving links",
  orphansFound: "Orphan pages found", orphansFixed: "Orphan pages fixed",
} as const;
export const metricKeys = Object.keys(metrics) as Array<keyof typeof metrics>;
export const displayDate = (value: string) => value ? format(parseISO(value), "d MMM yyyy") : "";

function entryBlock(entry: ReportEntry) {
  return {
    heading: entry.title || categories[entry.category],
    context: [displayDate(entry.workDate), entry.status === "in_progress" ? "In progress" : "Done"].join("   /   "),
    lines: [
      entry.description,
      entry.url,
      entry.keyword && "Target keyword: " + entry.keyword,
      entry.optimisations?.length && "Optimisations: " + entry.optimisations.map(key => optimisations[key]).join(", "),
    ].filter((value): value is string => Boolean(value)),
  };
}

export function reportContent({ entries, draft, author, period }: ReportData) {
  const excluded = new Set(draft.excludedEntryIds);
  const included = entries.filter(entry => !excluded.has(entry.id));
  const blogs = included.filter(entry => entry.category === "blog");
  const pending = blogs.filter(entry => entry.status === "in_progress").length;
  const linking = metricKeys.filter(key => draft[key] !== null).map(key => metrics[key] + ": " + draft[key]);
  if (draft.anchorStrategy.trim()) linking.push("Anchor text strategy: " + draft.anchorStrategy);
  const sections = [
    { title: "Executive summary", text: draft.summary, blocks: [] },
    { title: "Blogs", text: blogs.length ? `${blogs.length} total   /   ${blogs.length - pending} done   /   ${pending} in progress` : "",
      blocks: blogs.map(entryBlock) },
    { title: "Internal linking", text: linking.join("\n"),
      blocks: included.filter(entry => entry.category === "internal_linking").map(entryBlock) },
    { title: "Other work", text: "", blocks: included.filter(entry =>
      entry.category === "other" || entry.category === "website_update").map(entryBlock) },
    { title: "Recommendations and next steps", text: draft.nextSteps, blocks: [] },
  ].filter(section => section.text.trim() || section.blocks.length);
  return {
    periodLabel: displayDate(period.periodStart) + " – " + displayDate(period.periodEnd),
    preparedBy: [author.name, author.businessName].filter(Boolean).join(" · "),
    contact: [author.email, author.phone, author.website, author.address, author.hours].filter(Boolean).join("\n"),
    sections, includedCount: included.length,
  };
}

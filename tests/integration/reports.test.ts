import { expect, test, vi } from "vitest";
import { writeFile } from "node:fs/promises";
import { reportContent } from "@/lib/report-content";
import { loadReport, renderReport, saveReport } from "@/server/modules/reports";
import { reportRequest } from "@/schemas/reports";

const mocks = vi.hoisted(() => ({
  getClient: vi.fn(), findReport: vi.fn(), upsertReport: vi.fn(), getProfile: vi.fn(), listEntries: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/server/modules/clients", () => mocks);
vi.mock("@/server/modules/entries", () => mocks);
vi.mock("@/server/modules/profile", () => mocks);
vi.mock("@/server/modules/reports/reports.repository", () => mocks);

const period = { clientId: "client", periodStart: "2026-10-01", periodEnd: "2026-10-31" };
const row = {
  id: "draft", clientId: "client", periodStart: new Date(period.periodStart), periodEnd: new Date(period.periodEnd),
  summary: "October focused on making venue guides easier to discover and improving links to booking pages.",
  nextSteps: "Publish the venue guide and review search queries for new opportunities.",
  submittedOn: new Date("2026-11-02"), linksAdded: 12, pagesLinked: 6, orphansFound: 2, orphansFixed: 0,
  anchorStrategy: "Descriptive phrases based on the destination page.", excludedEntryIds: ["omit"],
};
const entry = {
  id: "blog", category: "blog", workDate: "2026-10-14", status: "in_progress",
  title: "Autumn venue guide", description: "Drafted a guide to choosing a venue for small events.",
  keyword: "small event venues", url: "https://example.com/guides/venues",
  optimisations: ["headers", "meta_title"], privateNote: "SECRET ENTRY",
};

test("unknown or foreign clients cannot read or overwrite a report", async () => {
  mocks.findReport.mockResolvedValue(row);
  mocks.getClient.mockResolvedValue(null);
  expect(await saveReport("other", period)).toBeNull();
  expect(await loadReport("other", "draft")).toBeNull();
  expect(mocks.upsertReport).not.toHaveBeenCalled();
  expect(mocks.listEntries).not.toHaveBeenCalled();
});

test("reopening a period does not send blank changes", async () => {
  mocks.getClient.mockResolvedValue({ id: "client" });
  await saveReport("owner", period);
  expect(mocks.upsertReport).toHaveBeenCalledWith(period, undefined);
  expect(reportRequest.safeParse({ ...period, periodEnd: "2026-09-30" }).success).toBe(false);
});

test("preview and PDF use only explicitly allowed fields and included entries", async () => {
  mocks.findReport.mockResolvedValue(row);
  mocks.getClient.mockResolvedValue({ id: "client", name: "Northfield Events", website: "https://example.com", notes: "SECRET CLIENT" });
  mocks.getProfile.mockResolvedValue({
    name: "Alex Lee", businessName: "Studio North", email: "alex@example.org", phone: "+1 555 0100",
    address: "12 Garden Street", website: "studio.example.org", hours: "Mon–Fri, 9 am to 5 pm",
  });
  mocks.listEntries.mockResolvedValue([entry, { ...entry, id: "omit", title: "EXCLUDED" },
    { id: "other", workDate: "2026-10-09", category: "website_update", description: "Updated the booking page.", status: "done" }]);
  const data = (await loadReport("owner", "draft"))!;
  expect(mocks.listEntries).toHaveBeenCalledWith("owner", { clientId: "client", from: period.periodStart, to: period.periodEnd });
  expect(JSON.stringify(data)).not.toContain("SECRET");
  const content = reportContent(data);
  expect(content.includedCount).toBe(2);
  expect(JSON.stringify(content)).not.toContain("EXCLUDED");
  expect(content.sections[1].text).toContain("1 in progress");
  expect(content.sections[2].text).toContain("Orphan pages fixed: 0");
  expect(reportContent({ ...data, entries: [] }).sections.map(s => s.title)).not.toContain("Blogs");
  const pdf = await renderReport(data);
  expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
  if (process.env.FUYA_SAMPLE_PDF) await writeFile(process.env.FUYA_SAMPLE_PDF, pdf);
}, 30000);

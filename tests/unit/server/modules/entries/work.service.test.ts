import { beforeEach, expect, test, vi } from "vitest";
import { entryFields, entryQuery, type EntryFields } from "@/schemas/entries";
import { createEntry, editEntry, listEntries, removeEntry } from "@/server/modules/entries";

const db = vi.hoisted(() => ({
  client: { findMany: vi.fn() },
  entry: { create: vi.fn(), findFirst: vi.fn(), findMany: vi.fn(), updateManyAndReturn: vi.fn(), deleteMany: vi.fn() },
}));
vi.mock("server-only", () => ({}));
vi.mock("@/server/lib/db", () => ({ db }));

const client = { id: "owned", name: "Acme", archivedAt: null };
const fields: EntryFields = {
  clientId: client.id, category: "blog", workDate: "2026-02-28", description: "Published article",
  url: "https://example.com/article", keyword: "article", optimisations: ["headers", "content"],
  privateNote: "Internal only",
};
const row = {
  ...fields, id: "entry", workDate: new Date(fields.workDate), category: "BLOG",
  status: "IN_PROGRESS", optimisations: ["HEADERS", "CONTENT"],
};

beforeEach(() => {
  vi.resetAllMocks();
  db.client.findMany.mockResolvedValue([client]);
});

test("validates required fields, dates, categories and filters", () => {
  for (const patch of [{ description: " " }, { workDate: "2026-02-29" }, { clientId: "" },
    { category: "unsupported" }, { optimisations: ["unknown"] }, { userId: "forged" }]) {
    expect(entryFields.safeParse({ ...fields, ...patch }).success).toBe(false);
  }
  expect(entryQuery.safeParse({ from: "2026-03-01", to: "2026-02-28" }).success).toBe(false);
});

test("round-trips date-only work and defaults to done", async () => {
  db.entry.create.mockImplementation(({ data }) => ({ ...data, id: "entry" }));
  expect(await createEntry("owner", fields)).toMatchObject({ ...fields, status: "done", clientName: "Acme" });
  expect(db.client.findMany.mock.calls[0][0].where).toEqual({ userId: "owner", id: "owned" });
});

test("rejects missing and archived destinations", async () => {
  db.client.findMany.mockResolvedValueOnce([]).mockResolvedValueOnce([{ ...client, archivedAt: new Date() }]);
  expect(await createEntry("owner", fields)).toBeNull();
  expect(await createEntry("owner", fields)).toBeNull();
  expect(db.entry.create).not.toHaveBeenCalled();
});

test("filters reads and deletes by owned IDs", async () => {
  db.entry.findMany.mockResolvedValue([row]);
  const results = await listEntries("owner", { from: fields.workDate, to: fields.workDate });
  expect(results?.[0]).toMatchObject({ status: "in_progress", workDate: fields.workDate });
  expect(db.entry.findMany.mock.calls[0][0].where).toMatchObject({
    clientId: { in: ["owned"] }, workDate: { gte: row.workDate, lte: row.workDate },
  });
  db.entry.deleteMany.mockResolvedValue({ count: 0 });
  expect(await removeEntry("owner", "other")).toBe(false);
  expect(db.entry.deleteMany).toHaveBeenCalledWith({ where: { id: "other", clientId: { in: ["owned"] } } });
});

test("checks both sides of an edit and clears blog metadata on category changes", async () => {
  db.entry.findFirst.mockResolvedValue(row);
  expect(await editEntry("owner", row.id, { clientId: "foreign" })).toBeNull();
  expect(db.entry.updateManyAndReturn).not.toHaveBeenCalled();
  db.entry.updateManyAndReturn.mockImplementation(({ data }) => [{ ...data, id: row.id }]);
  const result = await editEntry("owner", row.id, { category: "other" });
  expect(db.entry.findFirst.mock.calls[0][0].where.clientId.in).toEqual(["owned"]);
  expect(result).toMatchObject({ category: "other", url: "", keyword: "", optimisations: [],
    status: "in_progress", privateNote: fields.privateNote });
});

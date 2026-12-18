import { beforeEach, expect, test, vi } from "vitest";
import { clientFields, clientPatch } from "@/schemas/clients";
import { createClient, editClient, getClient, listClients } from "@/server/modules/clients";
import { monthlyCounts } from "@/server/modules/entries";

const db = vi.hoisted(() => ({
  client: {
    findMany: vi.fn(), findFirst: vi.fn(), create: vi.fn(), updateManyAndReturn: vi.fn(),
  },
  entry: { groupBy: vi.fn() },
}));

vi.mock("server-only", () => ({}));
vi.mock("@/server/lib/db", () => ({ db }));

beforeEach(() => vi.resetAllMocks());

test("only a name is required and ownership cannot be supplied by the browser", async () => {
  await createClient("owner", clientFields.parse({ name: "  Acme  " }));
  expect(db.client.create.mock.calls[0][0].data).toEqual({ name: "Acme", userId: "owner" });
  for (const data of [{ name: " " }, { name: "A", userId: "other" }, { name: "A", reportDay: 32 },
    { name: "A", website: "javascript:alert(1)" }]) {
    expect(clientFields.safeParse(data).success).toBe(false);
  }
  expect(clientPatch.safeParse({ archivedAt: "2026-01-01" }).success).toBe(false);
  expect(clientPatch.safeParse({ reportDay: null }).success).toBe(true);
});

test("filters by account and active status, omitting private notes and counting only listed IDs", async () => {
  db.client.findMany.mockResolvedValue([{ id: "first" }, { id: "second" }]);
  db.entry.groupBy.mockResolvedValue([{ clientId: "first", _count: { _all: 3 } }]);
  expect(await listClients("owner", false, "  Acme ")).toEqual([
    { id: "first", entryCount: 3 }, { id: "second", entryCount: 0 },
  ]);
  const { select, where } = db.client.findMany.mock.calls[0][0];
  expect(select.notes).toBeUndefined();
  expect(where).toMatchObject({ userId: "owner", archivedAt: null });
  expect(where.OR[0].name).toEqual({ contains: "Acme", mode: "insensitive" });
  expect(db.entry.groupBy.mock.calls[0][0].where.clientId.in).toEqual(["first", "second"]);
});

test("archived clients have their own filter and empty results skip entry queries", async () => {
  db.client.findMany.mockResolvedValue([]);
  expect(await listClients("owner", true)).toEqual([]);
  expect(db.client.findMany.mock.calls[0][0].where.archivedAt).toEqual({ not: null });
  expect(db.entry.groupBy).not.toHaveBeenCalled();
});

test("reads, edits, archives and restores target only the owner's record", async () => {
  const where = { userId: "owner", id: "client" };
  db.client.updateManyAndReturn.mockResolvedValue([]);
  await getClient("owner", "client");
  expect(db.client.findFirst.mock.calls[0][0].where).toEqual(where);
  for (const [patch, data] of [
    [{ notes: "note" }, { notes: "note" }],
    [{ archived: true }, { archivedAt: expect.any(Date) }],
    [{ archived: false }, { archivedAt: null }],
  ] as const) {
    expect(await editClient("owner", "client", patch)).toBeNull();
    expect(db.client.updateManyAndReturn).toHaveBeenLastCalledWith(expect.objectContaining({ where, data }));
  }
});

test("December work counts stop at the start of the new year", async () => {
  db.entry.groupBy.mockResolvedValue([]);
  await monthlyCounts(["client"], new Date("2026-12-31T23:59:59Z"));
  expect(db.entry.groupBy.mock.calls[0][0].where.workDate).toEqual({
    gte: new Date("2026-12-01"), lt: new Date("2027-01-01"),
  });
});

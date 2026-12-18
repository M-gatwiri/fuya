import "server-only";
import { db } from "@/server/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import type { EntryQuery } from "@/schemas/entries";

export function countByClient(clientIds: string[], start: Date, end: Date) {
  return db.entry.groupBy({
    by: ["clientId"],
    where: { clientId: { in: clientIds }, workDate: { gte: start, lt: end } },
    _count: { _all: true },
  });
}

export function findEntries(clientIds: string[], { from, to, q, limit }: EntryQuery) {
  const filter = { contains: q?.replace(/[\\%_]/g, "\\$&"), mode: "insensitive" as const };
  return db.entry.findMany({
    where: {
      clientId: { in: clientIds },
      workDate: { gte: from ? new Date(from) : undefined, lte: to ? new Date(to) : undefined },
      OR: q ? [{ title: filter }, { description: filter }, { keyword: filter }, { url: filter }] : undefined,
    },
    orderBy: [{ workDate: "desc" }, { createdAt: "desc" }, { id: "desc" }],
    take: limit,
  });
}

export function findEntry(id: string, clientIds: string[]) {
  return db.entry.findFirst({ where: { id, clientId: { in: clientIds } } });
}

export function insertEntry(data: Prisma.EntryUncheckedCreateInput) {
  return db.entry.create({ data });
}

export async function updateEntry(id: string, clientId: string, data: Prisma.EntryUncheckedUpdateInput) {
  const [entry] = await db.entry.updateManyAndReturn({ where: { id, clientId }, data });
  return entry;
}

export function deleteEntry(id: string, clientIds: string[]) {
  return db.entry.deleteMany({ where: { id, clientId: { in: clientIds } } });
}

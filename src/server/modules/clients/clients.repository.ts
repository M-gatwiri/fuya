import "server-only";
import { db } from "@/server/lib/db";
import type { ClientFields } from "@/schemas/clients";

const summary = { id: true, name: true, website: true, archivedAt: true, reportDay: true };

export function findWorkClients(userId: string, id?: string) {
  return db.client.findMany({ where: { userId, id }, select: { id: true, name: true, archivedAt: true } });
}
const details = { ...summary, contactName: true, phone: true, email: true, address: true, notes: true };

export function findClients(userId: string, archived: boolean, search: string) {
  const contains = search.replace(/[\\%_]/g, "\\$&");
  const filter = { contains, mode: "insensitive" as const };
  return db.client.findMany({
    where: {
      userId,
      archivedAt: archived ? { not: null } : null,
      OR: search ? [{ name: filter }, { website: filter }, { contactName: filter }, { email: filter }] : undefined,
    },
    select: summary,
    orderBy: [{ name: "asc" }, { id: "asc" }],
  });
}

export function findClient(userId: string, id: string) {
  return db.client.findFirst({ where: { userId, id }, select: details });
}

export function insertClient(userId: string, fields: ClientFields) {
  return db.client.create({ data: { ...fields, userId }, select: details });
}

export async function changeClient(userId: string, id: string,
  data: Partial<ClientFields> & { archivedAt?: Date | null }) {
  const [client] = await db.client.updateManyAndReturn({ where: { userId, id }, data, select: details });
  return client ?? null;
}

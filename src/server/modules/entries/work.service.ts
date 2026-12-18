import "server-only";
import { getWorkClients } from "@/server/modules/clients";
import type { Category, EntryStatus, Optimisation, Entry as Row } from "@/generated/prisma/client";
import type { Entry, EntryFields, EntryQuery } from "@/schemas/entries";
import { deleteEntry, findEntries, findEntry, insertEntry, updateEntry } from "./entries.repository";

function stored(fields: EntryFields) {
  const blog = fields.category === "blog";
  return {
    clientId: fields.clientId,
    workDate: new Date(fields.workDate),
    category: fields.category.toUpperCase() as Category,
    description: fields.description,
    title: fields.title || null,
    status: (fields.status ?? "done").toUpperCase() as EntryStatus,
    privateNote: fields.privateNote || null,
    url: blog && fields.url || null,
    keyword: blog && fields.keyword || null,
    optimisations: blog ? [...new Set(fields.optimisations)].map(key => key.toUpperCase() as Optimisation) : [],
  };
}

function present(row: Row, clientName: string): Entry {
  return {
    id: row.id, clientId: row.clientId, clientName,
    workDate: row.workDate.toISOString().slice(0, 10),
    category: row.category.toLowerCase() as Entry["category"],
    description: row.description, title: row.title ?? "",
    status: row.status.toLowerCase() as Entry["status"],
    privateNote: row.privateNote ?? "", url: row.url ?? "", keyword: row.keyword ?? "",
    optimisations: row.optimisations.map(key => key.toLowerCase()) as Entry["optimisations"],
  };
}

export async function listEntries(userId: string, query: EntryQuery) {
  const clients = await getWorkClients(userId, query.clientId);
  if (!clients.length) return query.clientId ? null : [];
  const names = new Map(clients.map(client => [client.id, client.name]));
  const rows = await findEntries([...names.keys()], query);
  return rows.map(row => present(row, names.get(row.clientId)!));
}

export async function createEntry(userId: string, fields: EntryFields) {
  const [client] = await getWorkClients(userId, fields.clientId);
  if (!client || client.archivedAt) return null;
  return present(await insertEntry(stored(fields)), client.name);
}

export async function editEntry(userId: string, id: string, patch: Partial<EntryFields>) {
  const clients = await getWorkClients(userId);
  const row = await findEntry(id, clients.map(client => client.id));
  if (!row) return null;
  const target = clients.find(client => client.id === (patch.clientId ?? row.clientId));
  if (!target || (target.archivedAt && target.id !== row.clientId)) return null;
  const fields = { ...present(row, target.name), ...patch };
  const updated = await updateEntry(id, row.clientId, stored(fields));
  return updated ? present(updated, target.name) : null;
}

export async function removeEntry(userId: string, id: string) {
  const clients = await getWorkClients(userId);
  return (await deleteEntry(id, clients.map(client => client.id))).count > 0;
}

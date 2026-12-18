import "server-only";
import { monthlyCounts } from "@/server/modules/entries";
import type { ClientFields, ClientPatch } from "@/schemas/clients";
import { changeClient, findClient, findClients, findWorkClients, insertClient } from "./clients.repository";

export function getWorkClients(userId: string, clientId?: string) {
  return findWorkClients(userId, clientId);
}

export async function listClients(userId: string, archived = false, search = "") {
  const clients = await findClients(userId, archived, search.trim());
  const counts = await monthlyCounts(clients.map(client => client.id));
  return clients.map(client => ({ ...client, entryCount: counts.get(client.id) ?? 0 }));
}

export function getClient(userId: string, id: string) {
  return findClient(userId, id);
}

export function createClient(userId: string, fields: ClientFields) {
  return insertClient(userId, fields);
}

export function editClient(userId: string, id: string, patch: ClientPatch) {
  const { archived, ...fields } = patch;
  return changeClient(userId, id, {
    ...fields,
    ...(archived === undefined ? {} : { archivedAt: archived ? new Date() : null }),
  });
}

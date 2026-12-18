import "server-only";
import { countByClient } from "./entries.repository";

// Only called with IDs from the account-scoped client directory.
export async function monthlyCounts(clientIds: string[], now = new Date()) {
  if (!clientIds.length) return new Map<string, number>();
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const counts = await countByClient(clientIds, new Date(Date.UTC(year, month, 1)),
    new Date(Date.UTC(year, month + 1, 1)));
  return new Map(counts.map(row => [row.clientId, row._count._all]));
}

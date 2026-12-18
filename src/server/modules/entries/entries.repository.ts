import "server-only";
import { db } from "@/server/lib/db";

export function countByClient(clientIds: string[], start: Date, end: Date) {
  return db.entry.groupBy({
    by: ["clientId"],
    where: { clientId: { in: clientIds }, workDate: { gte: start, lt: end } },
    _count: { _all: true },
  });
}

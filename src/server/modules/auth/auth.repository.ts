import "server-only";
import { db } from "@/server/lib/db";

export function findSessionAccount(id: string) {
  return db.user.findUnique({ where: { id }, select: { passwordHash: true } });
}

export function findAccount(email: string) {
  return db.user.findUnique({
    where: { email },
    select: { id: true, name: true, email: true, passwordHash: true },
  });
}

export function insertFirstAccount(data: {name: string; email: string; passwordHash: string}) {
  return db.$transaction(async tx => {
    if (await tx.user.count()) return false;
    await tx.user.create({ data, select: { id: true } });
    return true;
  }, { isolationLevel: "Serializable" });
}

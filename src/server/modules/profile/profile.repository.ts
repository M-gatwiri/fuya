import "server-only";
import { db } from "@/server/lib/db";
import type { Profile } from "@/schemas/profile";

const select = {
  id: true, name: true, businessName: true, email: true, phone: true,
  website: true, address: true, hours: true, logoUrl: true,
} as const;

export function findProfile(id: string) {
  return db.user.findUnique({ where: { id }, select });
}

export function updateProfile(id: string, data: Partial<Omit<Profile, "id">>) {
  return db.user.update({ where: { id }, data, select });
}

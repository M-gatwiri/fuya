import "server-only";
import { cache } from "react";
import { authenticate } from "@/server/modules/auth";
import type { Profile, ProfileFields } from "@/schemas/profile";
import { findProfile, updateProfile } from "./profile.repository";

type Row = NonNullable<Awaited<ReturnType<typeof findProfile>>>;

function toProfile(row: Row): Profile {
  return {
    id: row.id, name: row.name, email: row.email, logoUrl: row.logoUrl,
    businessName: row.businessName ?? "", phone: row.phone ?? "",
    website: row.website ?? "", address: row.address ?? "", hours: row.hours ?? "",
  };
}

export const getProfile = cache(async (id: string) => {
  const row = await findProfile(id);
  return row ? toProfile(row) : null;
});

export async function saveProfile(id: string, input: Partial<ProfileFields>) {
  const current = await getProfile(id);
  if (!current) return null;
  const { currentPassword, ...changes } = input;
  if (changes.email && changes.email !== current.email) {
    const verified = await authenticate({ email: current.email, password: currentPassword });
    if (verified?.id !== id) return "password_required";
  }
  return toProfile(await updateProfile(id, changes));
}

import "server-only";
import { put, del, get } from "@vercel/blob";
import sharp from "sharp";
import { maxLogoBytes } from "@/schemas/profile";
import { findProfile, updateProfile } from "./profile.repository";

export function logoConfigured() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export async function readLogo(id: string) {
  const profile = await findProfile(id);
  if (!profile?.logoUrl) return null;
  return (await get(profile.logoUrl, { access: "private" }))?.stream ?? null;
}

export async function saveLogo(id: string, file: File) {
  if (!file.size || file.size > maxLogoBytes) return "invalid";
  const profile = await findProfile(id);
  if (!profile) return "missing";
  let png: Buffer;
  try {
    const image = sharp(await file.arrayBuffer(), { limitInputPixels: 16000000 });
    const { format } = await image.metadata();
    if (format !== "png" && format !== "jpeg") return "invalid";
    png = await image.rotate().resize(1024, 1024, { fit: "inside", withoutEnlargement: true }).png().toBuffer();
  } catch {
    return "invalid";
  }
  const blob = await put(`logos/${id}/logo.png`, png, {
    access: "private", addRandomSuffix: true, contentType: "image/png",
  });
  try {
    await updateProfile(id, { logoUrl: blob.url });
  } catch (error) {
    await del(blob.url).catch(() => console.warn("Could not remove unused logo"));
    throw error;
  }
  if (profile.logoUrl) {
    await del(profile.logoUrl).catch(() => console.warn("Could not remove previous logo"));
  }
  return "saved";
}

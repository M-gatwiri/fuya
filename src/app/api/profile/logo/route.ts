import { logoConfigured, readLogo, saveLogo } from "@/server/modules/profile";
import { failure, withAccount } from "@/server/lib/api";
import { maxLogoBytes } from "@/schemas/profile";

const missing = () => failure(404, "not_found", "Logo or profile not found.");
const invalid = () => failure(400, "validation_failed", "Choose a PNG or JPEG up to 2 MB and 16 megapixels.", "logo");

export const GET = withAccount(async id => {
  const stream = await readLogo(id);
  return stream ? new Response(stream, {
    headers: { "Content-Type": "image/png", "Cache-Control": "private, no-store" },
  }) : missing();
});

export const POST = withAccount(async (id, request) => {
  if (!logoConfigured()) return failure(503, "storage_unavailable", "Logo storage is not configured.");
  if (Number(request.headers.get("content-length")) > maxLogoBytes + 16384) return invalid();
  const form = await request.formData().catch(() => null);
  const logo = form?.get("logo");
  if (!(logo instanceof File)) return invalid();
  const result = await saveLogo(id, logo);
  if (result === "invalid") return invalid();
  if (result === "missing") return missing();
  return Response.json({ saved: true });
});

import { failure, withAccount } from "@/server/lib/api";
import { getProfile, saveProfile } from "@/server/modules/profile";
import { profilePatch } from "@/schemas/profile";

const missing = () => failure(404, "not_found", "Profile not found.");

export const GET = withAccount(async id => {
  const profile = await getProfile(id);
  return profile ? Response.json(profile) : missing();
});

export const PATCH = withAccount(async (id, request) => {
  const input = profilePatch.safeParse(await request.json().catch(() => null));
  if (!input.success) {
    const issue = input.error.issues[0];
    return failure(400, "validation_failed", issue.message, issue.path[0]?.toString());
  }
  const profile = await saveProfile(id, input.data);
  if (profile === "password_required") {
    return failure(400, "validation_failed", "Check your current password.", "currentPassword");
  }
  return profile ? Response.json(profile) : missing();
});

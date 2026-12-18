import { resetSchema } from "@/schemas/auth";
import { resetPassword } from "@/server/modules/auth";
import { failure } from "@/server/lib/api";

export async function POST(request: Request) {
  const input = resetSchema.safeParse(await request.json().catch(() => null));
  const invalid = () => failure(400, "invalid_token", "This link is invalid or expired. Request a new one.");
  if (!input.success) {
    const issue = input.error.issues[0];
    return issue.path[0] === "password" ? failure(400, "validation_failed", issue.message, "password") : invalid();
  }
  try {
    const changed = await resetPassword(input.data.token, input.data.password);
    return changed ? Response.json({ changed }) : invalid();
  } catch {
    return failure(500, "internal_error", "Unable to change your password. Try again.");
  }
}

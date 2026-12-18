import { after } from "next/server";
import { forgotSchema } from "@/schemas/auth";
import { recoveryConfig, requestReset } from "@/server/modules/auth";
import { failure } from "@/server/lib/api";

export async function POST(request: Request) {
  const input = forgotSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return failure(400, "validation_failed", "Enter a valid email address.", "email");
  const config = recoveryConfig();
  if (!config) return failure(503, "unavailable", "Password reset email is not configured yet.");
  after(async () => {
    try {
      await requestReset(input.data.email, config);
    } catch {
      console.error("Password reset request failed. Check database and email configuration.");
    }
  });
  return Response.json({ accepted: true }, { status: 202 });
}

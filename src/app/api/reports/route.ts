import { failure, withAccount } from "@/server/lib/api";
import { reportRequest } from "@/schemas/reports";
import { saveReport } from "@/server/modules/reports";

export const PUT = withAccount(async (userId, request) => {
  const parsed = reportRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return failure(400, "validation_failed", issue.message, issue.path.at(-1)?.toString());
  }
  const { draft, ...period } = parsed.data;
  const saved = await saveReport(userId, period, draft);
  return saved ? Response.json(saved) : failure(404, "not_found", "Client not found.");
});

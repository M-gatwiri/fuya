import { failure, withAccount } from "@/server/lib/api";
import { entryPatch } from "@/schemas/entries";
import { editEntry, removeEntry } from "@/server/modules/entries";

type Context = RouteContext<"/api/entries/[id]">;
const missing = () => failure(404, "not_found", "Work entry or client unavailable.");

export const PATCH = withAccount<Context>(async (userId, request, context) => {
  const parsed = entryPatch.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return failure(400, "validation_failed", issue.message, issue.path[0]?.toString());
  }
  const entry = await editEntry(userId, (await context.params).id, parsed.data);
  return entry ? Response.json(entry) : missing();
});

export const DELETE = withAccount<Context>(async (userId, request, context) => {
  const deleted = await removeEntry(userId, (await context.params).id);
  return deleted ? Response.json({ deleted }) : missing();
});

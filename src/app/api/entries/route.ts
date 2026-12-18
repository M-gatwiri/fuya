import { failure, withAccount } from "@/server/lib/api";
import { entryFields, entryQuery } from "@/schemas/entries";
import { createEntry, listEntries } from "@/server/modules/entries";

export const GET = withAccount(async (userId, request) => {
  const parsed = entryQuery.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) return failure(400, "validation_failed", "Invalid work filters.");
  const entries = await listEntries(userId, parsed.data);
  return entries ? Response.json(entries) : failure(404, "not_found", "Client not found.");
});

export const POST = withAccount(async (userId, request) => {
  const parsed = entryFields.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return failure(400, "validation_failed", issue.message, issue.path[0]?.toString());
  }
  const entry = await createEntry(userId, parsed.data);
  return entry ? Response.json(entry, { status: 201 })
    : failure(404, "not_found", "Choose an active client.", "clientId");
});

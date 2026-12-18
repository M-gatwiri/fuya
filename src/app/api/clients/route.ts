import { failure, withAccount } from "@/server/lib/api";
import { createClient, listClients } from "@/server/modules/clients";
import { clientFields } from "@/schemas/clients";

export const GET = withAccount(async (userId, request) => {
  const params = new URL(request.url).searchParams;
  const search = params.get("search") ?? "";
  const archived = params.get("archived") ?? "false";
  if (search.length > 254 || !["true", "false"].includes(archived)) {
    return failure(400, "validation_failed", "Invalid client filters.");
  }
  return Response.json(await listClients(userId, archived === "true", search));
});

export const POST = withAccount(async (userId, request) => {
  const input = clientFields.safeParse(await request.json().catch(() => null));
  if (!input.success) {
    const issue = input.error.issues[0];
    return failure(400, "validation_failed", issue.message, issue.path[0]?.toString());
  }
  return Response.json(await createClient(userId, input.data), { status: 201 });
});

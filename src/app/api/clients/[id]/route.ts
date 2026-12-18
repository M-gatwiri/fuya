import { failure, withAccount } from "@/server/lib/api";
import { getClient, editClient } from "@/server/modules/clients";
import { clientPatch } from "@/schemas/clients";

type Context = RouteContext<"/api/clients/[id]">;
const missing = () => failure(404, "not_found", "Client not found.");

export const GET = withAccount<Context>(async (userId, request, context) => {
  const { id } = await context.params;
  const client = await getClient(userId, id);
  return client ? Response.json(client) : missing();
});

export const PATCH = withAccount<Context>(async (userId, request, context) => {
  const { id } = await context.params;
  const input = clientPatch.safeParse(await request.json().catch(() => null));
  if (!input.success) {
    const issue = input.error.issues[0];
    return failure(400, "validation_failed", issue.message, issue.path[0]?.toString());
  }
  const client = await editClient(userId, id, input.data);
  return client ? Response.json(client) : missing();
});

import "server-only";
import { auth } from "./auth";

export function failure(status: number, code: string, message: string, field?: string) {
  return Response.json({ error: { code, message, field } }, { status });
}

export function withAccount(handler: (id: string, request: Request) => Promise<Response>) {
  return async (request: Request) => {
    const id = (await auth())?.user?.id;
    if (!id) return failure(401, "unauthorized", "Please sign in.");
    if (request.method !== "GET" && request.headers.get("sec-fetch-site") === "cross-site") {
      return failure(403, "forbidden", "Request rejected.");
    }
    try {
      return await handler(id, request);
    } catch {
      return failure(500, "internal_error", "Unable to access your profile. Try again.");
    }
  };
}

import { auth } from "@/server/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: { code: "unauthorized", message: "Please sign in." } }, { status: 401 });
  }
  const { id, email, name } = session.user;
  return Response.json({ id, email, name });
}

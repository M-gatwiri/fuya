import "server-only";
import { io } from "next/cache";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authenticate } from "@/server/modules/auth";

export const { auth: readSession, handlers } = NextAuth({
  providers: [Credentials({ authorize: authenticate })],
  pages: { signIn: "/login" },
  // Localhost cookies are shared across ports, including other Auth.js apps.
  cookies: process.env.NODE_ENV === "development"
    ? { sessionToken: { name: "fuya.dev.session-token", options: {} } }
    : undefined,
  session: { strategy: "jwt", maxAge: 60 * 60 * 12 },
  callbacks: {
    session({ session, token }) {
      if (!token.sub) throw new Error("Missing account ID");
      session.user.id = token.sub;
      return session;
    },
  },
});

// Auth.js uses request-specific randomness when reading the session.
export async function auth() {
  await io();
  return readSession();
}

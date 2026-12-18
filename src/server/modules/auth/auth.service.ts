import "server-only";
import { compare, hash } from "bcryptjs";
import { account, credentials } from "@/schemas/auth";
import { createHash } from "node:crypto";
import { findAccount, findSessionAccount, insertFirstAccount, replaceAccount } from "./auth.repository";

// Keep the password comparison cost for unknown email addresses.
const dummyHash = "$2b$12$" + ".".repeat(53);

async function verify(input: unknown) {
  const parsed = credentials.safeParse(input);
  if (!parsed.success) return null;
  const user = await findAccount(parsed.data.email);
  const valid = await compare(parsed.data.password, user?.passwordHash ?? dummyHash);
  if (!valid || !user) return null;
  return user;
}

export async function authenticate(input: unknown) {
  const user = await verify(input);
  return user ? { id: user.id, email: user.email, name: user.name } : null;
}

const version = (hash: string) => createHash("sha256").update(hash).digest("hex");

export async function authorizeSession(input: unknown) {
  const user = await verify(input);
  if (!user) return null;
  return { id: user.id, email: user.email, name: user.name, passwordVersion: version(user.passwordHash) };
}

export async function sessionIsCurrent(id: string, passwordVersion: unknown) {
  if (typeof passwordVersion !== "string") return false;
  const user = await findSessionAccount(id);
  return !!user && version(user.passwordHash) === passwordVersion;
}

export async function setupAccount(input: unknown, replaceEmail?: string) {
  const parsed = account.safeParse(input);
  if (!parsed.success) return parsed.error.issues[0].message;
  const { password, ...profile } = parsed.data;
  const data = { ...profile, passwordHash: await hash(password, 12) };
  if (replaceEmail !== undefined) {
    const email = credentials.shape.email.safeParse(replaceEmail);
    if (!email.success) return "Enter the current account email. No changes made.";
    const replaced = await replaceAccount(email.data, data);
    return replaced ? null : "The current email must match the only account. No changes made.";
  }
  const created = await insertFirstAccount(data);
  return created ? null : "An account already exists. No changes made.";
}

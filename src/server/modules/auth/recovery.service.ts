import "server-only";
import { createHash, createHmac, randomBytes } from "node:crypto";
import { hash } from "bcryptjs";
import { Resend } from "resend";
import { findAccount } from "./auth.repository";
import { consumeToken, discardToken, issueToken, lookupToken } from "./recovery.repository";

const digest = (value: string) => createHash("sha256").update(value).digest("hex");

// Changing either the email address or the password invalidates outstanding links.
function signature(nonce: string, user: { email: string; passwordHash: string }) {
  return createHmac("sha256", user.passwordHash).update(nonce + ":" + user.email).digest("base64url");
}

export function recoveryConfig() {
  const { RESEND_API_KEY, EMAIL_FROM, APP_URL } = process.env;
  if (!RESEND_API_KEY || !EMAIL_FROM || !APP_URL || !URL.canParse(APP_URL)) return null;
  const url = new URL(APP_URL);
  const local = process.env.NODE_ENV !== "production" && ["localhost", "127.0.0.1"].includes(url.hostname);
  if (url.protocol !== "https:" && !(local && url.protocol === "http:")) return null;
  return { key: RESEND_API_KEY, from: EMAIL_FROM, origin: url.origin };
}

export async function requestReset(email: string, config: NonNullable<ReturnType<typeof recoveryConfig>>) {
  const user = await findAccount(email);
  if (!user) return;
  const nonce = randomBytes(32).toString("base64url");
  const token = nonce + "." + signature(nonce, user);
  const tokenHash = digest(token);
  const now = new Date();
  if (!await issueToken(user.id, tokenHash, now, new Date(now.getTime() + 30 * 60_000))) return;
  const link = new URL("/login/reset", config.origin);
  link.hash = token;
  try {
    const { error } = await new Resend(config.key).emails.send({
      from: config.from, to: user.email, subject: "Reset your Fuya password",
      text: [
        "Use this link within 30 minutes to choose a new Fuya password.",
        link.href,
        "If you did not request a password reset, you can ignore this email.",
      ].join("\n\n"),
    });
    if (error) throw new Error("Email delivery failed");
  } catch {
    await discardToken(tokenHash);
    throw new Error("Unable to send password reset email");
  }
}

export async function resetPassword(token: string, password: string) {
  const tokenHash = digest(token);
  const row = await lookupToken(tokenHash, new Date());
  const [nonce, mac] = token.split(".");
  if (!row || mac !== signature(nonce, row.user)) return false;
  return consumeToken(tokenHash, row.user, await hash(password, 12));
}

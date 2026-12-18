import { beforeEach, expect, test, vi } from "vitest";
import { compare, hash } from "bcryptjs";
import { createHash } from "node:crypto";
import { authorizeSession, requestReset, resetPassword, sessionIsCurrent } from "@/server/modules/auth";
import { resetSchema } from "@/schemas/auth";

const mocks = vi.hoisted(() => ({
  findAccount: vi.fn(), findSessionAccount: vi.fn(), send: vi.fn(), issueToken: vi.fn(),
  discardToken: vi.fn(), lookupToken: vi.fn(), consumeToken: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/server/modules/auth/auth.repository", () => mocks);
vi.mock("@/server/modules/auth/recovery.repository", () => mocks);
vi.mock("resend", () => ({ Resend: class { emails = { send: mocks.send }; } }));

const user = { id: "owner", name: "Test", email: "test@example.org", passwordHash: "original" };
const config = { from: "sender@example.org", key: "test", origin: "https://example.org" };
const password = "new fixture password";

beforeEach(() => {
  vi.resetAllMocks();
  mocks.findAccount.mockResolvedValue(user);
  mocks.issueToken.mockResolvedValue(true);
  mocks.send.mockResolvedValue({ error: null });
});

async function sentToken() {
  await requestReset(user.email, config);
  const url = new URL(mocks.send.mock.calls[0][0].text.split("\n\n")[1]);
  expect(url.origin + url.pathname).toBe("https://example.org/login/reset");
  return url.hash.slice(1);
}

test("stores only a digest, sets a 30-minute expiry and hashes the new password", async () => {
  const token = await sentToken();
  const [, digest, now, expires] = mocks.issueToken.mock.calls[0];
  expect(resetSchema.safeParse({ token, password }).success).toBe(true);
  expect(digest).toBe(createHash("sha256").update(token).digest("hex"));
  expect(+expires - +now).toBe(1800000);
  mocks.lookupToken.mockResolvedValueOnce({ user }).mockResolvedValueOnce(null);
  mocks.consumeToken.mockResolvedValue(true);
  expect(await resetPassword(token, password)).toBe(true);
  expect(await compare(password, mocks.consumeToken.mock.calls[0][2])).toBe(true);
  expect(await resetPassword(token, password)).toBe(false);
  expect(mocks.consumeToken).toHaveBeenCalledTimes(1);
}, 15000);

test("invalidates a link after email or password changes", async () => {
  const token = await sentToken();
  for (const change of [{ email: "new@example.org" }, { passwordHash: "changed" }]) {
    mocks.lookupToken.mockResolvedValue({ user: { ...user, ...change } });
    expect(await resetPassword(token, password)).toBe(false);
  }
  expect(mocks.consumeToken).not.toHaveBeenCalled();
});

test("unknown email and throttled requests do not send messages", async () => {
  mocks.findAccount.mockResolvedValueOnce(null);
  await requestReset(user.email, config);
  mocks.issueToken.mockResolvedValueOnce(false);
  await requestReset(user.email, config);
  expect(mocks.send).not.toHaveBeenCalled();
});

test("failed sends discard the token", async () => {
  mocks.send.mockResolvedValue({ error: true });
  await expect(requestReset(user.email, config)).rejects.toThrow();
  expect(mocks.discardToken).toHaveBeenCalledWith(mocks.issueToken.mock.calls[0][1]);
});

test("a changed password invalidates the prior sign-in", async () => {
  const account = { ...user, passwordHash: await hash(password, 4) };
  mocks.findAccount.mockResolvedValue(account);
  const session = await authorizeSession({ email: user.email, password });
  expect(session).not.toHaveProperty("passwordHash");
  mocks.findSessionAccount.mockResolvedValueOnce(account).mockResolvedValueOnce(user);
  expect(await sessionIsCurrent(user.id, session?.passwordVersion)).toBe(true);
  expect(await sessionIsCurrent(user.id, session?.passwordVersion)).toBe(false);
});

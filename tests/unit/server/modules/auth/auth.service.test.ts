import { expect, test, vi } from "vitest";
import { authenticate, setupAccount } from "@/server/modules/auth/auth.service";
import { findAccount, insertFirstAccount } from "@/server/modules/auth/auth.repository";

vi.mock("server-only", () => ({}));
vi.mock("@/server/modules/auth/auth.repository", () => ({
  findAccount: vi.fn(),
  insertFirstAccount: vi.fn(),
}));

const input = { email: " Test@Example.org ", name: "Test", password: "temporary fixture password" };

test("stores a hash, normalizes email and returns only public fields", async () => {
  vi.mocked(insertFirstAccount).mockResolvedValueOnce(true);
  expect(await setupAccount(input)).toBeNull();
  const saved = vi.mocked(insertFirstAccount).mock.calls[0][0];
  expect(saved.passwordHash).toMatch(/^\$2[ab]\$12\$/);
  expect(saved.email).toBe("test@example.org");
  vi.mocked(findAccount).mockResolvedValue({ ...saved, id: "1" });
  expect(await authenticate(input)).toEqual({ id: "1", name: "Test", email: saved.email });
  expect(await authenticate({ ...input, password: "wrong" })).toBeNull();
  vi.mocked(findAccount).mockResolvedValue(null);
  expect(await authenticate(input)).toBeNull();
  vi.mocked(insertFirstAccount).mockResolvedValueOnce(false);
  expect(await setupAccount(input)).toMatch(/already exists/);
}, 15000);

test("rejects short setup passwords and passwords bcrypt would truncate", async () => {
  expect(await setupAccount({ ...input, password: "short" })).toMatch(/15/);
  expect(await authenticate({ ...input, password: "é".repeat(37) })).toBeNull();
});

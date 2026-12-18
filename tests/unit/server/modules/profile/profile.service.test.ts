import { expect, test, vi, beforeEach } from "vitest";
import sharp from "sharp";
import { del, put } from "@vercel/blob";
import { authenticate } from "@/server/modules/auth";
import { getProfile, saveLogo, saveProfile } from "@/server/modules/profile";
import { findProfile, updateProfile } from "@/server/modules/profile/profile.repository";
import { profilePatch } from "@/schemas/profile";

vi.mock("server-only", () => ({}));
vi.mock("@/server/modules/auth", () => ({ authenticate: vi.fn() }));
vi.mock("@vercel/blob", () => ({ put: vi.fn(), del: vi.fn(), get: vi.fn() }));
vi.mock("@/server/modules/profile/profile.repository", () => ({
  findProfile: vi.fn(), updateProfile: vi.fn(),
}));

const row = {
  id: "account", email: "owner@example.com", name: "Owner", businessName: null,
  logoUrl: "old", address: null, website: null, phone: null, hours: null,
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(findProfile).mockResolvedValue(row);
  vi.mocked(updateProfile).mockResolvedValue(row);
});

test("validates partial updates and excludes privileged fields", () => {
  expect(profilePatch.parse({ name: "  Taylor " })).toEqual({ name: "Taylor" });
  for (const input of [{}, { name: "" }, { id: "other" }, { logoUrl: "remote" },
    { passwordHash: "hash" }, { website: "javascript:void(0)" }]) {
    expect(profilePatch.safeParse(input).success).toBe(false);
  }
});

test("reads and edits the signed-in profile without persisting a password", async () => {
  expect(await getProfile(row.id)).toMatchObject({ phone: "", hours: "" });
  await saveProfile(row.id, { phone: "123", currentPassword: "unused" });
  expect(updateProfile).toHaveBeenCalledWith(row.id, { phone: "123" });
});

test("requires matching credentials before changing sign-in email", async () => {
  const changes = { email: "new@example.org", currentPassword: "fixture" };
  vi.mocked(authenticate).mockResolvedValueOnce(null).mockResolvedValueOnce(row);
  expect(await saveProfile(row.id, changes)).toBe("password_required");
  expect(updateProfile).not.toHaveBeenCalled();
  await saveProfile(row.id, changes);
  expect(authenticate).toHaveBeenCalledWith({ email: row.email, password: "fixture" });
  expect(updateProfile).toHaveBeenCalledWith(row.id, { email: changes.email });
});

test("rejects disguised files before writing to storage", async () => {
  expect(await saveLogo(row.id, new File(["invalid"], "fake.png", { type: "image/png" }))).toBe("invalid");
  expect(put).not.toHaveBeenCalled();
});

test("converts a JPEG to private PNG and replaces the old logo", async () => {
  const bytes = await sharp({ create: { width: 5, height: 5, channels: 3, background: "red" } }).jpeg().toBuffer();
  vi.mocked(put).mockResolvedValue({ url: "new" } as Awaited<ReturnType<typeof put>>);
  vi.mocked(del).mockResolvedValue(undefined);
  expect(await saveLogo(row.id, new File([new Uint8Array(bytes)], "logo.jpg"))).toBe("saved");
  expect(put).toHaveBeenCalledWith("logos/account/logo.png", expect.any(Buffer),
    expect.objectContaining({ access: "private", contentType: "image/png" }));
  expect(updateProfile).toHaveBeenCalledWith(row.id, { logoUrl: "new" });
  expect(del).toHaveBeenCalledWith("old");
});

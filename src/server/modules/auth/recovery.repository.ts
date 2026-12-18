import "server-only";
import { db } from "@/server/lib/db";

export function issueToken(userId: string, tokenHash: string, now: Date, expiresAt: Date) {
  return db.$transaction(async tx => {
    const recent = await tx.passwordResetToken.findFirst({
      where: { userId, createdAt: { gt: new Date(now.getTime() - 60_000) } },
      select: { id: true },
    });
    if (recent) return false;
    await tx.passwordResetToken.deleteMany({ where: { userId, expiresAt: { lte: now } } });
    await tx.passwordResetToken.create({ data: { userId, tokenHash, expiresAt } });
    return true;
  }, { isolationLevel: "Serializable" });
}

export function discardToken(tokenHash: string) {
  return db.passwordResetToken.deleteMany({ where: { tokenHash } });
}

export function lookupToken(tokenHash: string, now: Date) {
  return db.passwordResetToken.findFirst({
    where: { tokenHash, usedAt: null, expiresAt: { gt: now } },
    select: { user: { select: { id: true, email: true, passwordHash: true } } },
  });
}

export function consumeToken(tokenHash: string, user: { id: string; email: string; passwordHash: string },
  passwordHash: string) {
  return db.$transaction(async tx => {
    const now = new Date();
    const claimed = await tx.passwordResetToken.updateMany({
      where: { userId: user.id, tokenHash, usedAt: null, expiresAt: { gt: now } },
      data: { usedAt: now },
    });
    if (!claimed.count) return false;
    const updated = await tx.user.updateMany({
      where: { id: user.id, email: user.email, passwordHash: user.passwordHash },
      data: { passwordHash },
    });
    if (!updated.count) return false;
    await tx.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } });
    return true;
  });
}

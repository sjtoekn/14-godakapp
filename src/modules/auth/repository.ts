import { db } from "@/lib/db";
import type { AuthTokenType } from "@/generated/prisma/client";

export const authTokensRepository = {
  /** Replaces any unused token of this type for the user, so only the newest link works. */
  async replace(userId: string, type: AuthTokenType, tokenHash: string, expiresAt: Date) {
    await db.$transaction([
      db.authToken.deleteMany({ where: { userId, type, usedAt: null } }),
      db.authToken.create({ data: { userId, type, tokenHash, expiresAt } }),
    ]);
  },

  /** Marks a valid, unused, unexpired token as used (atomic: works only once). Returns the user id. */
  async consume(tokenHash: string, type: AuthTokenType): Promise<string | null> {
    const { count } = await db.authToken.updateMany({
      where: { tokenHash, type, usedAt: null, expiresAt: { gt: new Date() } },
      data: { usedAt: new Date() },
    });
    if (count === 0) return null;
    const row = await db.authToken.findUnique({ where: { tokenHash }, select: { userId: true } });
    return row?.userId ?? null;
  },
};

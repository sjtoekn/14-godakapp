import { createHash, randomBytes } from "node:crypto";
import type { AuthTokenType } from "@/generated/prisma/client";
import { authTokensRepository } from "./repository";

const TTL_MS = {
  EMAIL_VERIFICATION: 24 * 60 * 60 * 1000, // 24 hours
  PASSWORD_RESET: 60 * 60 * 1000, // 1 hour
} satisfies Record<AuthTokenType, number>;

const hashToken = (raw: string) => createHash("sha256").update(raw).digest("hex");

/** Creates a token and returns the RAW value (goes into the emailed link only; DB keeps the hash). */
export async function issueToken(userId: string, type: AuthTokenType): Promise<string> {
  const raw = randomBytes(32).toString("base64url");
  await authTokensRepository.replace(userId, type, hashToken(raw), new Date(Date.now() + TTL_MS[type]));
  return raw;
}

/** Returns the user id when the token is valid (and burns it), otherwise null. */
export function consumeToken(raw: string, type: AuthTokenType): Promise<string | null> {
  return authTokensRepository.consume(hashToken(raw), type);
}

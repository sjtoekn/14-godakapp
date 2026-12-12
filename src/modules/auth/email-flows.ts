import { env } from "@/lib/env";
import { sendMail } from "@/modules/notifications";
import { usersRepository } from "@/modules/users";
import { hashPassword } from "./password";
import { consumeToken, issueToken } from "./tokens";

export async function sendVerificationEmail(user: { id: string; email: string }): Promise<void> {
  const token = await issueToken(user.id, "EMAIL_VERIFICATION");
  const link = `${env.APP_URL}/verify-email?token=${encodeURIComponent(token)}`;
  await sendMail({
    to: user.email,
    subject: "Verify your email address",
    text: `Confirm your email address by opening this link (valid for 24 hours):\n\n${link}\n\nIf you did not create an account, ignore this email.`,
    html: `<p>Confirm your email address (link valid for 24 hours):</p><p><a href="${link}">Verify email</a></p><p>If you did not create an account, ignore this email.</p>`,
  });
}

/** Email problems must never break or slow down the request, so errors are only logged. */
export function sendVerificationEmailInBackground(user: { id: string; email: string }): void {
  sendVerificationEmail(user).catch((e) => console.error("verification email failed", e));
}

/** True when the token was valid; the user's email is then marked verified. */
export async function verifyEmail(rawToken: string): Promise<boolean> {
  const userId = await consumeToken(rawToken, "EMAIL_VERIFICATION");
  if (!userId) return false;
  await usersRepository.markEmailVerified(userId);
  return true;
}

/** Always resolves the same way, whether or not the email exists (no account enumeration here). */
export async function resendVerification(email: string): Promise<void> {
  const user = await usersRepository.findByEmail(email);
  if (!user || user.emailVerifiedAt || user.status !== "ACTIVE") return;
  sendVerificationEmailInBackground(user);
}

export async function sendPasswordResetEmail(user: { id: string; email: string }): Promise<void> {
  const token = await issueToken(user.id, "PASSWORD_RESET");
  const link = `${env.APP_URL}/reset-password?token=${encodeURIComponent(token)}`;
  await sendMail({
    to: user.email,
    subject: "Reset your password",
    text: `Reset your password by opening this link (valid for 1 hour):\n\n${link}\n\nIf you did not request this, ignore this email. Your password stays unchanged.`,
    html: `<p>Reset your password (link valid for 1 hour):</p><p><a href="${link}">Reset password</a></p><p>If you did not request this, ignore this email. Your password stays unchanged.</p>`,
  });
}

/** Resolves the same way whether or not the email exists (no account enumeration). */
export async function requestPasswordReset(email: string): Promise<void> {
  const user = await usersRepository.findByEmail(email);
  if (!user || user.status !== "ACTIVE") return;
  sendPasswordResetEmail(user).catch((e) => console.error("password reset email failed", e));
}

/** True when the token was valid (it is burned) and the new password has been set. */
export async function resetPassword(rawToken: string, newPassword: string): Promise<boolean> {
  const userId = await consumeToken(rawToken, "PASSWORD_RESET");
  if (!userId) return false;
  await usersRepository.setPassword(userId, await hashPassword(newPassword));
  // Receiving the reset email also proves the user owns the address.
  await usersRepository.markEmailVerified(userId);
  return true;
}

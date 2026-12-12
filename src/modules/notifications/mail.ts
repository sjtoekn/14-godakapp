import nodemailer from "nodemailer";
import { env } from "@/lib/env";

// One transporter per process (cached on globalThis so dev hot-reload does not recreate it).
const globalForMail = globalThis as unknown as { mailer?: nodemailer.Transporter };

function getTransport(): nodemailer.Transporter {
  return (globalForMail.mailer ??= nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT),
    secure: Number(env.SMTP_PORT) === 465,
    auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
  }));
}

export type MailMessage = { to: string; subject: string; text: string; html?: string };

/** Sends one email. Dev: caught by Mailpit (http://localhost:8025). */
export async function sendMail(message: MailMessage): Promise<void> {
  await getTransport().sendMail({ from: env.MAIL_FROM, ...message });
}

import { z } from "zod";

const email = z.string().trim().toLowerCase().pipe(z.email().max(254));
export const passwordField = z.string().min(10, "At least 10 characters").max(128);
const token = z.string().min(20).max(200);

export const registerSchema = z.object({
  email,
  password: passwordField,
  name: z.string().trim().min(1).max(80).optional(),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1).max(128),
});

export const emailOnlySchema = z.object({ email });
export const tokenSchema = z.object({ token });
export const resetPasswordSchema = z.object({ token, password: passwordField });

export type RegisterInput = z.infer<typeof registerSchema>;

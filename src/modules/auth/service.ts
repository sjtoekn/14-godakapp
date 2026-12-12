import { usersRepository } from "@/modules/users";
import { sendVerificationEmailInBackground } from "./email-flows";
import { hashPassword, verifyPassword } from "./password";
import { loginSchema, type RegisterInput } from "./schemas";

export class EmailTakenError extends Error {
  constructor() {
    super("email_taken");
  }
}

export class EmailNotVerifiedError extends Error {
  constructor() {
    super("email_not_verified");
  }
}

export async function registerUser(input: RegisterInput) {
  if (await usersRepository.findByEmail(input.email)) throw new EmailTakenError();

  const passwordHash = await hashPassword(input.password);
  try {
    const user = await usersRepository.createWithDefaultRole({
      email: input.email,
      passwordHash,
      name: input.name,
    });
    sendVerificationEmailInBackground(user);
    return user;
  } catch (e) {
    // Unique violation: two registrations with the same email raced.
    if ((e as { code?: string }).code === "P2002") throw new EmailTakenError();
    throw e;
  }
}

// Used to spend the same time when the email does not exist (timing equalizer).
let dummyHash: Promise<string> | undefined;
const getDummyHash = () => (dummyHash ??= hashPassword("timing-equalizer-not-a-real-password"));

export type AuthUser = { id: string; email: string; name: string | null; roles: string[] };

/** Returns the user when credentials are valid and the account is active, otherwise null. */
export async function authenticate(credentials: unknown): Promise<AuthUser | null> {
  const parsed = loginSchema.safeParse(credentials);
  if (!parsed.success) return null;
  const { email, password } = parsed.data;

  const user = await usersRepository.findByEmail(email);
  if (!user || !user.passwordHash) {
    await verifyPassword(await getDummyHash(), password);
    return null;
  }
  if (!(await verifyPassword(user.passwordHash, password))) return null;
  if (user.status !== "ACTIVE") return null;
  if (!user.emailVerifiedAt) throw new EmailNotVerifiedError();

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    roles: user.roles.map((r) => r.role.key),
  };
}

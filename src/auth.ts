import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authenticate, EmailNotVerifiedError } from "@/modules/auth";

// Lets the login form show a specific message. It is only thrown after the
// password was correct, so it does not reveal which emails are registered.
class EmailNotVerifiedSignin extends CredentialsSignin {
  code = "email_not_verified";
}

// Credentials provider only supports JWT sessions (stored in an httpOnly cookie).
export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      authorize: async (credentials) => {
        try {
          return await authenticate(credentials);
        } catch (e) {
          if (e instanceof EmailNotVerifiedError) throw new EmailNotVerifiedSignin();
          throw e;
        }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.roles = user.roles ?? [];
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = (token.id as string | undefined) ?? "";
      session.user.roles = (token.roles as string[] | undefined) ?? [];
      return session;
    },
  },
});

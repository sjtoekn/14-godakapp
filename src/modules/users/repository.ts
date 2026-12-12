import { db } from "@/lib/db";

export const usersRepository = {
  findByEmail(email: string) {
    return db.user.findUnique({
      where: { email },
      include: { roles: { include: { role: true } } },
    });
  },

  async createWithDefaultRole(data: { email: string; passwordHash: string; name?: string }) {
    const role = await db.role.findUnique({ where: { key: "user" } });
    if (!role) throw new Error("Default role 'user' is missing. Run: npm run db:seed");
    return db.user.create({
      data: {
        email: data.email,
        passwordHash: data.passwordHash,
        name: data.name,
        roles: { create: { roleId: role.id } },
      },
    });
  },

  markEmailVerified(id: string) {
    return db.user.updateMany({ where: { id, emailVerifiedAt: null }, data: { emailVerifiedAt: new Date() } });
  },

  setPassword(id: string, passwordHash: string) {
    return db.user.update({ where: { id }, data: { passwordHash } });
  },
};

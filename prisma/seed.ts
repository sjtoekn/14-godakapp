import { db } from "../src/lib/db";

/**
 * Idempotent seed: safe to run many times.
 * Admin-managed fields (isEnabled, sortOrder, setting values, translations)
 * are NOT overwritten on re-run. No fake apps, downloads or reviews.
 */

const PERMISSIONS = [
  "admin.access",
  "users.read",
  "users.manage",
  "developers.read",
  "developers.manage",
  "apps.read",
  "apps.review",
  "apps.manage",
  "security.review",
  "finance.read",
  "finance.manage",
  "commission.propose",
  "commission.approve",
  "settings.manage",
  "homepage.manage",
  "categories.manage",
  "languages.manage",
  "countries.manage",
  "audit.read",
  "support.manage",
  "roles.manage",
];

const ROLES: { key: string; name: string; description: string; perms: string[] | "*" }[] = [
  { key: "super_admin", name: "Super Admin", description: "Full access", perms: "*" },
  {
    key: "admin",
    name: "Admin",
    description: "General administration (no role management or commission approval)",
    perms: [
      "admin.access", "users.read", "users.manage", "developers.read", "developers.manage",
      "apps.read", "apps.manage", "homepage.manage", "categories.manage", "languages.manage",
      "countries.manage", "audit.read", "support.manage", "settings.manage",
    ],
  },
  {
    key: "app_reviewer",
    name: "Application Reviewer",
    description: "Reviews app submissions",
    perms: ["admin.access", "apps.read", "apps.review", "developers.read"],
  },
  {
    key: "security_reviewer",
    name: "Security Reviewer",
    description: "Reviews security scan results",
    perms: ["admin.access", "apps.read", "security.review"],
  },
  {
    key: "finance_admin",
    name: "Finance Administrator",
    description: "Financial reports and commission proposals",
    perms: ["admin.access", "finance.read", "finance.manage", "commission.propose"],
  },
  {
    key: "support",
    name: "Customer Support",
    description: "Handles support cases",
    perms: ["admin.access", "users.read", "support.manage", "apps.read"],
  },
  { key: "developer", name: "Developer", description: "App publisher", perms: [] },
  { key: "user", name: "User", description: "Regular user", perms: [] },
];

const LANGUAGES = [
  { code: "en", name: "English", nativeName: "English", isEnabled: true, isDefault: true },
  { code: "si", name: "Sinhala", nativeName: "සිංහල", isEnabled: true, isDefault: false },
];

// "All Apps" is a navigation filter, not a real category, so it is not seeded.
const CATEGORIES: { slug: string; en: string; si: string }[] = [
  { slug: "productivity", en: "Productivity", si: "ඵලදායිතාව" },
  { slug: "education", en: "Education", si: "අධ්‍යාපනය" },
  { slug: "games", en: "Games", si: "ක්‍රීඩා" },
  { slug: "entertainment", en: "Entertainment", si: "විනෝදාස්වාදය" },
  { slug: "health-fitness", en: "Health & Fitness", si: "සෞඛ්‍යය සහ යෝග්‍යතාව" },
  { slug: "photography", en: "Photography", si: "ඡායාරූපකරණය" },
  { slug: "art-design", en: "Art & Design", si: "කලා සහ සැලසුම්" },
  { slug: "shopping", en: "Shopping", si: "සාප්පු සවාරි" },
  { slug: "tools", en: "Tools", si: "මෙවලම්" },
  { slug: "business", en: "Business", si: "ව්‍යාපාර" },
  { slug: "communication", en: "Communication", si: "සන්නිවේදනය" },
  { slug: "finance", en: "Finance", si: "මූල්‍ය" },
  { slug: "travel", en: "Travel", si: "සංචාරය" },
  { slug: "lifestyle", en: "Lifestyle", si: "ජීවන රටාව" },
  { slug: "utilities", en: "Utilities", si: "උපයෝගිතා" },
];

// Provisional brand defaults. Editable later from the Admin Panel.
const SETTINGS: Record<string, unknown> = {
  "brand.name": "GodakApp",
  "brand.shortName": "GodakApp",
  "brand.tagline": "Discover More. Do More.",
  "brand.companyName": "Sri Lanka Technology Group",
};

async function main() {
  for (const l of LANGUAGES) {
    await db.language.upsert({
      where: { code: l.code },
      update: { name: l.name, nativeName: l.nativeName },
      create: l,
    });
  }

  await db.country.upsert({
    where: { code: "LK" },
    update: {},
    create: { code: "LK", name: "Sri Lanka", defaultCurrency: "LKR", isEnabled: true },
  });

  const permId = new Map<string, string>();
  for (const key of PERMISSIONS) {
    const p = await db.permission.upsert({ where: { key }, update: {}, create: { key } });
    permId.set(key, p.id);
  }

  for (const r of ROLES) {
    const role = await db.role.upsert({
      where: { key: r.key },
      update: { name: r.name, description: r.description },
      create: { key: r.key, name: r.name, description: r.description, isSystem: true },
    });
    const keys = r.perms === "*" ? PERMISSIONS : r.perms;
    await db.rolePermission.createMany({
      data: keys.map((k) => ({ roleId: role.id, permissionId: permId.get(k)! })),
      skipDuplicates: true,
    });
  }

  for (const [i, c] of CATEGORIES.entries()) {
    const cat = await db.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: { slug: c.slug, sortOrder: (i + 1) * 10 },
    });
    for (const [languageCode, name] of [["en", c.en], ["si", c.si]] as const) {
      await db.categoryTranslation.upsert({
        where: { categoryId_languageCode: { categoryId: cat.id, languageCode } },
        update: {},
        create: { categoryId: cat.id, languageCode, name },
      });
    }
  }

  for (const [key, value] of Object.entries(SETTINGS)) {
    await db.siteSetting.upsert({
      where: { key },
      update: {},
      create: { key, value: value as object },
    });
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());

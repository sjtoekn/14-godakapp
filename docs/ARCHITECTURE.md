# GodakApp – Architecture (Task 7)

> Status: **Proposal v1** – කේත ලියන්නේ නැහැ. Phase 1 ආරම්භ කිරීමට පෙර review කරන්න.
> Repo state: ආරම්භක repo (docs පමණයි). Existing code නැති නිසා project එක පිරිසිදුව ආරම්භ කරනවා.

---

## 1. Recommended Project Structure

```
14-godakapp/
├─ docs/
│  ├─ GODAKAPP-TASK-PLAN.md
│  ├─ ARCHITECTURE.md
│  └─ design/homepage-mockup.png
├─ prisma/
│  ├─ schema.prisma
│  ├─ migrations/
│  └─ seed.ts                  # categories, roles, languages, default settings (fake apps නැහැ)
├─ messages/
│  ├─ en.json                  # fallback
│  └─ si.json
├─ src/
│  ├─ app/                     # Next.js App Router
│  │  ├─ (public)/             # home, apps, categories, search, about, support
│  │  ├─ (account)/            # profile, saved, downloads, settings
│  │  ├─ developer/            # Developer Portal
│  │  ├─ admin/                # Admin Panel
│  │  └─ api/                  # Route Handlers (thin – services call කරනවා)
│  ├─ modules/                 # Modular monolith (business logic මෙතන)
│  │  ├─ users/
│  │  ├─ auth/
│  │  ├─ developers/
│  │  ├─ catalogue/            # apps, versions, assets, categories
│  │  ├─ submissions/
│  │  ├─ review/
│  │  ├─ scanning/
│  │  ├─ downloads/
│  │  ├─ search/
│  │  ├─ ratings/
│  │  ├─ payments/             # provider abstraction (Phase 8)
│  │  ├─ commission/           # central commission config service
│  │  ├─ notifications/
│  │  ├─ support/
│  │  ├─ analytics/
│  │  ├─ admin/
│  │  ├─ audit/
│  │  ├─ settings/             # site/brand settings
│  │  ├─ i18n/
│  │  └─ regions/              # countries, currencies
│  │     (each module: service.ts, repository.ts, schemas.ts (zod), types.ts, index.ts)
│  ├─ components/
│  │  ├─ ui/                   # shadcn/ui
│  │  └─ shared/               # AppCard, SectionHeader, EmptyState ...
│  ├─ lib/                     # db client, env validation, logger, storage client, queue client
│  ├─ jobs/                    # BullMQ workers (scan, image, notify)
│  └─ middleware.ts
├─ tests/
│  ├─ unit/                    # Vitest
│  └─ e2e/                     # Playwright
├─ docker/
├─ docker-compose.yml          # app, postgres, redis, minio (local S3)
├─ Dockerfile
├─ .env.example
└─ package.json
```

**නීති:**
- `app/api` route handlers තුනී විය යුතුයි. Business logic `modules/*/service.ts` වල.
- DB access කරන්නේ `repository.ts` වලින් පමණයි.
- සියලු external input `zod` schema වලින් validate කළ යුතුයි.
- UI text `messages/*.json` keys වලින් පමණයි.

---

## 2. Architecture Overview

```
Browser ──► Next.js (SSR + Route Handlers) ──► Modules (services)
                                              ├─► PostgreSQL (Prisma)
                                              ├─► Redis (cache, rate limit, BullMQ)
                                              └─► S3 storage (APK, images) ──► CDN
BullMQ Workers ──► Scan sandbox (isolated) ──► results ──► DB
```

- **Modular Monolith:** එක deployable app, modules වෙන් කර තියෙනවා. පසුව අවශ්‍ය module එක services බවට පත් කළ හැකියි.
- **Three surfaces, one system:** Public Store, Developer Portal (`/developer`), Admin Panel (`/admin`).
- **Central config services:** `settings` (brand) සහ `commission` (fee %) – සෑම තැනකම භාවිත වන එකම source.
- **Background jobs:** scanning, image processing, notifications, reports.
- **Untrusted APK:** production server මත කිසි විටෙක execute නොකරන්න; scanning වෙනම isolated worker/sandbox එකක.

---

## 3. Technology Confirmation

| Area | Choice | Note |
| --- | --- | --- |
| Language | TypeScript (strict) | `any` අවම |
| Framework | Next.js App Router + React | |
| UI | Tailwind + shadcn/ui + Lucide | |
| DB | PostgreSQL + Prisma | migrations |
| Auth | Auth.js | DB sessions |
| Jobs | Redis + BullMQ | |
| Storage | S3-compatible | local dev: MinIO |
| Validation | zod | |
| i18n | next-intl (propose) | en fallback, si |
| Tests | Vitest + Playwright | |
| Deploy | Docker | |

**Cost note:** Local development සම්පූර්ණයෙන්ම නොමිලේ (Docker: Postgres + Redis + MinIO). Hosting/CDN/S3 ගෙවීම් ඕනෑ වන්නේ staging/production වලට පමණයි.

---

## 4. Database Schema Proposal (logical v1)

සියලු PK: `cuid`/`uuid` (stable IDs). Brand නම හෝ app නම PK ලෙස භාවිත නොකරන්න.

### Phase 1 (foundation) tables
| Table | Key columns |
| --- | --- |
| `users` | id, email (unique), emailVerifiedAt, passwordHash, status, preferredLanguage, countryCode, createdAt |
| `accounts` / `sessions` / `verification_tokens` | Auth.js standard |
| `roles` | id, key (super_admin, admin, app_reviewer, security_reviewer, finance_admin, support, developer, user) |
| `permissions` | id, key |
| `role_permissions` | roleId, permissionId |
| `user_roles` | userId, roleId |
| `site_settings` | key (unique), value (json), updatedBy, updatedAt |  ← brand name, tagline, logo, colors
| `categories` | id, slug (unique), sortOrder, isActive |
| `category_translations` | categoryId, language, name |
| `languages` | code, name, isEnabled, isDefault, isRtl |
| `countries` | code, name, defaultCurrency, isEnabled |
| `audit_logs` | id, actorId, action, entityType, entityId, before (json), after (json), ip, createdAt |

### Later-phase tables (design only, migrations later)
- **Developers:** `developers`, `developer_verifications`
- **Catalogue:** `applications`, `application_versions`, `application_assets`, `application_permissions`, `application_categories`, `application_translations`
- **Review:** `review_tasks`, `security_scan_results`, `application_status_history`
- **Downloads:** `downloads`, `download_events`, `saved_applications`
- **Community:** `application_reviews`, `application_ratings`, `developer_responses`, `reports`
- **Money:** `commission_settings` (value, effectiveFrom, reason, status, createdBy, approvedBy), `transactions` (stores commission rate applied), `developer_earnings`, `payouts`, `refunds`
- **Other:** `notifications`, `support_tickets`, `currencies`, `translations`

### Key constraints
- `application_versions`: unique (applicationId, versionCode); stores sha256 checksum, package name, signing cert fingerprint.
- `applications`: packageName unique; signing fingerprint ගැලපිය යුතුයි (identity replace prevention).
- `transactions`: commission rate **snapshot** රඳවා ගැනීම (historical rules වෙනස් නොවන්න).
- Indexes: slug, status, categoryId, createdAt, search fields (Postgres full-text → vector පසුව).

---

## 5. Authentication Design

- **Auth.js** with database sessions; secure, httpOnly, sameSite cookies.
- Email + password (argon2id hashing). Email verification අනිවාර්යයි.
- Password reset: single-use, short-expiry token.
- **RBAC:** `user_roles` → permissions; server-side check සෑම route/service එකකම (UI hide පමණක් ප්‍රමාණවත් නැහැ).
- Admin: optional MFA (TOTP) පසුව force කළ හැකි; admin login history; session revocation.
- Rate limiting: login, register, reset (Redis).
- Account security emails (new login, password change).
- Admin සහ public auth වෙන් කර route protection (`/admin/**` → admin role පමණයි).

---

## 6. Security Design

| Area | Design |
| --- | --- |
| Transport | HTTPS only, HSTS |
| Input | zod validation, output encoding, Prisma parameterized queries |
| Sessions/CSRF | sameSite cookies, CSRF tokens for state-changing forms |
| Rate limiting | Redis sliding window per IP + per user |
| Uploads | type/size limits, content sniffing, random object keys, private bucket |
| APK handling | scan in isolated worker; never execute on prod; checksum (sha256) |
| Downloads | signed, short-lived URLs; only approved + published versions |
| Secrets | env vars only; `.env` gitignored; `.env.example` placeholders |
| Admin | least privilege, MFA option, audit logs for all privileged actions |
| Financial/security settings | extra protection (second approver for commission change) |
| Logging | structured logs, no secrets/PII in logs |
| Backups | scheduled DB backups + restore test (Phase 10) |
| Privacy | collect minimum data; account deletion flow; developers see no user private data |

**Security-sensitive components:** auth, upload/download, scanning pipeline, commission config, payments, admin panel, audit logs.

---

## 7. Development Roadmap

Follows `docs/GODAKAPP-TASK-PLAN.md`:
Phase 0 Brand → 1 Foundation → 2 Public Marketplace → 3 User Accounts → 4 Developer Portal → 5 Admin Panel → 6 Review/Security/Distribution → 7 Ratings/Analytics → 8 Payments → 9 International → 10 Launch → 11 Android.

---

## 8. Phase 1 Implementation Plan (Tasks 8–21)

| Task | Work | Done when |
| --- | --- | --- |
| 8 | `create-next-app` (TypeScript strict, App Router, Tailwind) | `npm run dev` works |
| 9 | shadcn/ui + Lucide + design tokens (blue/white) | sample Button renders |
| 10 | Folder structure from §1 | folders + index files exist |
| 11 | Docker compose: postgres, redis, minio | `docker compose up` healthy |
| 12 | `.env.example` + env validation (zod) | app fails fast on missing env |
| 13 | Prisma init, first migration | `prisma migrate dev` OK |
| 14 | Core schema v1 (§4 Phase 1 tables) + seed (roles, categories, languages) | seed runs, no fake apps |
| 15 | Auth.js register/login/session | login works in browser |
| 16 | Email verification + password reset | flows tested (dev mail catcher) |
| 17 | RBAC helpers + route guards | unauthorized → 403 test |
| 18 | `settings` service (brand name, tagline from DB) | header reads brand from DB |
| 19 | Logger + error handling + health check endpoint | `/api/health` OK |
| 20 | Vitest + Playwright + GitHub Actions CI | CI green |
| 21 | i18n (en + si) with fallback | language switch works |

**Each task: ඉවර වූ පසු `npm run build` + tests pass → git commit → push.**

---

## 9. Open Decisions (ඔබගේ තීරණ)

1. i18n library: `next-intl` (recommended) – ok?
2. Local email testing: Mailpit (free) – ok?
3. Package manager: `npm` හෝ `pnpm`?
4. Hosting (staging) ඉදිරියට තීරණය කරන්න (Phase 10 වලදී).

## Decision log

- Task 15: Auth.js Credentials provider supports only JWT sessions (not database sessions). Using JWT (7 days, httpOnly cookie). Server-side session revocation is to be added in Task 75.

- Task 16: Email verification + password reset. One-time tokens are stored as SHA-256 hashes in `auth_tokens` (raw token only in the emailed link); verification links last 24 hours, reset links 1 hour; a new token replaces older unused ones of the same type; tokens are burned atomically on use. Login is blocked until the email is verified (the specific message is shown only after a correct password). Verification happens on a button click, not on page load, so email scanners cannot burn the token. Forgot-password and resend-verification always answer 200 (no account enumeration there). A successful password reset also marks the email as verified. Dev email goes to Mailpit (SMTP :1025, UI http://localhost:8025); emails are sent in the background and failures are only logged.
- Known limitations (Task 16): no rate limiting on login, register, forgot-password or resend-verification (Task 108); `POST /api/register` still answers 409 for an existing email, which reveals that the email is registered; JWT sessions cannot be revoked, so after a password reset old sessions stay valid until they expire (Task 75); email subjects/bodies do not use the brand name yet (comes from Site Settings in Task 18); no automated tests yet (Task 20).

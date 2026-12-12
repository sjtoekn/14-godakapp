# GodakApp – Project Specification & Task Plan

**Brand:** GodakApp
**Tagline:** Discover More. Do More.
**Hero line:** A World of Apps in One Place
**Meaning:** Godak (ගොඩක්) = "a lot" + App = Applications → *ගොඩක් Apps එකම තැනකින්*
**Company (provisional):** Sri Lanka Technology Group – *Technology with Humanity*
**Product:** Global App Marketplace (Web Store + Developer Portal + Admin Panel; Android client later)

---

## 0. ක්‍රියාත්මක කරන ආකාරය (How to use this file)

1. එක chat එකකදී **එක් Task අංකයක්** (හෝ කුඩා Task 2–3ක්) පමණක් ඉල්ලන්න.
2. Task එක ඉල්ලන්න කලින් Claude ට repo එක inspect කරන්න කියන්න.
3. එක Task එකක් අවසන් වූ පසු `npm run build` සහ tests pass දැයි බලන්න.
4. අවසන් වූ Task එකට `[x]` ලකුණු දමන්න.
5. Business rules (8% commission, tech stack) Claude ට වෙනස් කරන්න ඉඩ නොදෙන්න.

**නීති (Rules for Claude):**
- TypeScript strict. `any` අවම.
- Fake data / fake statistics / fake reviews නැහැ. Database හිස් නම් Empty State පෙන්වන්න.
- Brand name, tagline, commission % **hard-code නොකරන්න** – Admin Panel settings වලින් පමණක්.
- වැඩ නොකරන button නැහැ. UI පමණක් ඇති feature එකක් "complete" කියා නොකියන්න.
- Secrets Git එකට නැහැ. `.env` පමණයි.
- සෑම Phase එකකම අවසානයේ: වෙනස් වූ files, DB changes, env variables, run/test commands, known limitations, ඊළඟ phase එක.

---

## 1. Tech Stack (Fixed)

| Area | Technology |
| --- | --- |
| Frontend | TypeScript, Next.js (App Router), React |
| UI | Tailwind CSS, shadcn/ui, Lucide Icons |
| Backend | Next.js Route Handlers (Modular Monolith) |
| Database | PostgreSQL + Prisma |
| Auth | Auth.js (+ optional MFA for admins) |
| Jobs / Cache | Redis + BullMQ |
| Storage | S3-compatible storage + CDN |
| Testing | Vitest + Playwright |
| Deployment | Docker (dev / staging / production) |
| Android (later) | Kotlin + Jetpack |

---

## 2. Brand & Design Direction

- Primary: Blue, Secondary: White, Neutral backgrounds.
- Rounded app cards, consistent spacing, accessible contrast.
- Languages: English (fallback) + Sinhala first.
- Hero headline: **A World of Apps in One Place**
- Sub text: *Discover More. Do More.*
- Buttons: **Browse Apps** | **For Developers**

---

## 3. Task List

### PHASE 0 – Brand & Preparation

1. GodakApp නම සඳහා domain availability පරීක්ෂා කරන්න (godakapp.com / .lk / .app).
2. GodakApp trademark / නමේ conflicts පරීක්ෂා කරන්න (Sri Lanka + ජාත්‍යන්තර).
3. Logo concept 3ක් සකස් කරන්න (blue + white).
4. Brand colors, fonts, spacing tokens තීරණය කරන්න.
5. Company Identity settings ලැයිස්තුව තීරණය කරන්න (name, short name, tagline, logo, favicon, colors, description, contact).
6. Homepage mockup (Desktop + Mobile) සකස් කරන්න.

### PHASE 1 – Foundation

7. Repository inspect කර, Recommended Project Structure, Architecture Overview සහ Database schema proposal ලබාගන්න (කේත ලියන්නේ නැහැ).
8. Next.js + TypeScript (strict) project setup.
9. Tailwind CSS + shadcn/ui + Lucide setup.
10. Modular folder structure (22 modules සඳහා) සෑදීම.
11. Docker + docker-compose (app, PostgreSQL, Redis).
12. Environment configuration (`.env.example`, dev/staging/prod).
13. PostgreSQL + Prisma setup, migration workflow.
14. Core database schema v1 (users, roles, site_settings, categories, languages, countries, audit_logs).
15. Auth.js foundation (register, login, sessions).
16. Email verification + Password reset.
17. Role-based access control (RBAC) foundation.
18. Central Site Settings service (brand name, tagline, logo – DB එකෙන්).
19. Logging + error handling foundation.
20. Vitest + Playwright setup, basic CI pipeline.
21. i18n architecture (translation keys, English + Sinhala files, fallback).

### PHASE 2 – Public Marketplace

22. Header + Navigation (Home, Apps, Developers, Categories, About Us, Support, Search, Language selector, Account menu).
23. Footer + responsive layout (desktop/tablet/mobile).
24. Hero section (Admin configurable data model සමඟ).
25. Category system (16 initial categories, add/edit/reorder/enable/disable).
26. Category navigation bar.
27. App card component (rounded card, icon, name, developer, rating).
28. Homepage sections: Featured, Top Downloads, Trending, Recently Added.
29. Homepage sections: Recommended, Popular Categories, Editor's Choice, New Releases, Developer Spotlight, Promo Banners.
30. Professional Empty States (data නැති විට).
31. App Detail page – basic info (name, icon, developer, descriptions, category).
32. App Detail page – screenshots, promo images, version, size, supported Android, languages.
33. App Detail page – permissions, privacy policy, developer website, support contact.
34. App Detail page – version history + release notes.
35. Download button logic (approved + published versions පමණක් enable).
36. Free / Paid labels, transparent price display.
37. Search (name, developer, category, keywords, description, language).
38. Search suggestions + popular searches.
39. Filters (Free/Paid, Category, Recently updated, Popularity, Rating, Language) + Sorting.
40. Pagination + Category browsing pages.
41. About Us + Support + legal pages (Terms, Privacy).

### PHASE 3 – User Accounts

42. User profile page (edit profile, preferred language, country).
43. Saved applications.
44. Downloaded apps + download history.
45. Notification preferences.
46. Report suspicious app.
47. Support ticket (Contact support).
48. Account deletion (verified process) + data privacy controls.

### PHASE 4 – Developer Portal

49. Developer registration + developer profile.
50. Developer verification (identity/business) flow.
51. Developer dashboard (real data only).
52. App submission wizard – step 1: basic info + category.
53. App submission wizard – step 2: icon, screenshots, promo images upload (S3).
54. App submission wizard – step 3: APK upload + metadata extraction.
55. Permissions declaration + privacy policy URL.
56. Pricing settings (free / paid where supported).
57. Version management (new version, release notes).
58. Submission status tracking + rejection explanations.
59. Resubmission + Appeals.
60. Developer Support contact.

### PHASE 5 – Admin Panel

61. Admin authentication + MFA (optional) + admin login history.
62. Admin roles & permissions (Super Admin, Admin, App Reviewer, Security Reviewer, Finance Admin, Customer Support).
63. Admin Dashboard (real data).
64. User management.
65. Developer management (verification, suspend, appeals).
66. Application management (view, visibility, suspend).
67. Review queue + review console.
68. Homepage management (hero, sections, featured, trending, promo, category order, spotlight).
69. Company Identity management (name, tagline, logo, favicon, colors, contact).
70. **Commission Management** – "Global Developer Commission (%)", initial proposed value 8.00, reason, effective date, preview, history.
71. Commission change approval by 2nd admin.
72. Audit logs (tamper-evident where practical).
73. Language management.
74. Country management.
75. Security management (sessions, alerts, access controls).

### PHASE 6 – Review, Security & Distribution

76. Application state machine (Draft → Submitted → In Review → Changes Requested → Approved/Rejected → Published → Suspended → Removed) + status history.
77. File + package format validation.
78. Metadata validation.
79. Package name + signing certificate validation (identity replace prevention).
80. Permission review + privacy policy review.
81. Automated security scanning pipeline (BullMQ + isolated environment).
82. Manual review + approve/reject workflow.
83. Publication workflow.
84. Secure downloads (signed URLs, CDN, checksum, integrity verification).
85. Download statistics + rate limiting + abuse prevention.
86. Update management (update availability, staged rollout, emergency suspension, rollback).

### PHASE 7 – Ratings, Reviews & Analytics

87. Ratings (1–5) + written reviews.
88. Review reporting + moderation + spam detection.
89. Developer responses to reviews.
90. Verified download indicator for reviews.
91. Developer analytics (downloads, ratings, performance).
92. Admin analytics (downloads, users, countries, languages).
93. Notifications system (email + in-app).

### PHASE 8 – Payments (legal readiness check කළ පසුව පමණයි)

94. Payment provider abstraction layer.
95. Transaction records + payment status.
96. Commission calculation engine (central config service, historical rules retained).
97. Developer earnings + commission statements.
98. Refunds, reversals, chargebacks handling.
99. Payout workflow + payout statements.
100. Financial reconciliation + financial audit logs.
101. Payments test mode (live payments activate කරන්නේ නැහැ).
102. Legal / tax / provider onboarding review (live payments activate කිරීමට පෙර).

### PHASE 9 – International Expansion

103. Additional languages (Tamil, Hindi, Bengali, Indonesian, Malay, Thai, Vietnamese, Filipino, Japanese, Korean, Arabic, Nepali).
104. RTL layout support.
105. Country availability + regional policies + legal notices.
106. Currency display + locale formatting (commission calculation වෙන්ව).
107. International payment providers.

### PHASE 10 – Quality & Launch

108. Security hardening (CSRF, rate limiting, headers, upload validation).
109. Performance (caching, image optimization, query optimization).
110. Backups, monitoring, health checks, disaster recovery.
111. End-to-end tests (Playwright) for critical flows.
112. Staging deployment + production deployment.
113. Beta launch in Sri Lanka.

### PHASE 11 – Android Client (Kotlin)

114. Android app foundation (Kotlin + Jetpack).
115. Account integration + app discovery.
116. Download management + update notifications.
117. Secure API integration + Android distribution rules review.

---

## 4. Initial Prompt for Claude (පළමු chat එකට)

```
මම GodakApp නමින් App Marketplace එකක් හදනවා.
Tagline: Discover More. Do More.
මුලින්ම repository එක inspect කරලා පහත දේවල් දෙන්න (කේත ලියන්න එපා):
1. Recommended project structure
2. Architecture overview
3. Technology confirmation
4. Database schema proposal
5. Authentication design
6. Security design
7. Development roadmap
8. Phase 1 implementation plan
```

---

## 5. Important Notes

- 8% commission යනු **යෝජිත අගයක්** පමණයි. Admin Panel එකෙන් වෙනස් කළ හැකි විය යුතුයි.
- මුල් අදියරේ **Web App** පමණයි. Android පසුව.
- සජීවී ගෙවීම් (live payments) legal + tax + provider onboarding අවසන් වන තුරු activate නොකරන්න.
- iOS distribution Apple නීති නිසා වෙනම පර්යේෂණයක් අවශ්‍යයි.
- Security scanning යනු අවදානම අඩු කිරීමකි, 100% ආරක්ෂාවේ සහතිකයක් නොවේ.
- Untrusted APK files production servers මත execute නොකරන්න.

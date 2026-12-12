# Modules

Business logic lives here (modular monolith). Route handlers in `src/app/api` stay thin and call these services.

Each module may contain:

- `service.ts`    – business rules
- `repository.ts` – the only place that talks to the database (Prisma)
- `schemas.ts`    – zod validation for external input
- `types.ts`      – module types
- `index.ts`      – public API of the module (other modules import only from here)

Rules:

- Do not import another module's internal files; use its `index.ts`.
- Validate all external input with zod.
- No user-facing text here; use translation keys.
- Brand name and commission % come from the `settings` and `commission` modules, never hard-coded.

# Confusion Tracker

A full-stack SaaS web app for students to track learning confusions, weak topics, and study progress. Dark premium UI with purple/blue gradients, glassmorphism, and Framer Motion animations.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/confusion-tracker run dev` — run the React frontend (proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, `VITE_CLERK_PUBLISHABLE_KEY` — Clerk auth

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite, Wouter routing, TailwindCSS v4, Framer Motion, Recharts
- API: Express 5
- Auth: Clerk (`@clerk/react`, `@clerk/express`)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec → React Query hooks + Zod schemas)
- Build: esbuild (CJS bundle for server)

## Where things live

- `lib/db/src/schema/` — Drizzle schema (confusions, user_profiles tables)
- `lib/api-spec/openapi.yaml` — OpenAPI 3.1 spec (source of truth for API contract)
- `lib/api-client-react/src/generated/` — Orval-generated React Query hooks
- `lib/api-zod/src/generated/` — Orval-generated Zod schemas
- `artifacts/api-server/src/routes/` — Express route handlers (confusions, analytics, profile, health)
- `artifacts/confusion-tracker/src/pages/` — React pages (dashboard, confusions, analytics, profile, settings, auth)
- `artifacts/confusion-tracker/src/components/layout/` — Sidebar and Layout components

## Architecture decisions

- Contract-first API: OpenAPI spec drives codegen for both client hooks and server Zod validators
- Clerk for auth: Clerk session cookie is automatically sent by browser; `clerkMiddleware()` validates on server; no manual token wiring needed for web
- Dark mode by default: `localStorage.setItem("theme", "dark")` in main.tsx, togglable via Settings
- All API routes protected by Clerk JWT — unauthenticated requests return 401
- Drizzle ORM with postgres-js driver; schema pushed via `drizzle-kit push` in dev, migrations in prod

## Product

- **Dashboard**: Stats overview (total/resolved/unresolved confusions, streak, productivity), weekly area chart, weak subject tracker, recent activity feed
- **Confusions**: Full CRUD list with search, filter by subject/status/difficulty, sort, resolve action, add/edit/delete dialogs with react-hook-form + zod validation
- **Analytics**: Weekly trend line chart, status distribution pie chart, subject breakdown bar chart
- **Profile**: User avatar, stats (total resolved, streak, productivity score), achievement badges
- **Settings**: Display name editor, dark/light mode toggle, sign out

## User preferences

- Dark premium UI with deep indigo/violet as primary color
- No emojis in UI
- Dense but breathable layout — information-rich like Linear

## Gotchas

- After running codegen, the barrel file `lib/api-zod/src/index.ts` is overwritten by the codegen script — it should only export from `./generated/api`
- Vite config has `tailwindcss({ optimize: false })` — required for Clerk themes to work correctly in production
- index.css must declare `@layer theme, base, clerk, components, utilities;` BEFORE `@import "tailwindcss"` for Clerk styling to work
- Never run `pnpm dev` at workspace root — use `restart_workflow` or individual `--filter` commands

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details

<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# AGENTS.md — Next.js Boilerplate

## Most-tripped wires in this stack

- **`middleware.ts` is now `proxy.ts`** in Next 16 (functionality identical).
- **Prisma 7 dropped `url = env("DATABASE_URL")`** from `schema.prisma`. URL lives in `prisma.config.ts`. `PrismaClient` requires a **driver adapter** (`@prisma/adapter-pg`).
- **Prisma seed config moved** from `package.json` → `prisma.config.ts` (`migrations.seed`).
- **Auth.js v5 with Credentials provider forces JWT session strategy.** `strategy: "database"` + Credentials = `CredentialsSignin` errors. JWT is non-negotiable here.
- **App Router `searchParams` is a `Promise`** in Next 16 — must be awaited.

## Purpose

Reusable starting point: Next.js + Auth.js v5 + Prisma 7 + PostgreSQL (Docker) + Tailwind 4. Includes Credentials + OAuth (GitHub, Google), role-based access, admin user management, account-linking settings page, responsive sidebar (dark-mode aware), and worked examples of all three data-fetching patterns.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 App Router, TypeScript |
| Auth | Auth.js v5 (`next-auth@beta`) |
| Database | PostgreSQL (Docker for dev, managed in prod) |
| ORM | Prisma 7 with `@prisma/adapter-pg` |
| Styling | Tailwind 4 (no UI library) |

## Project structure

```
/prisma
  schema.prisma                   → User, Account, Session, VerificationToken
  migrations/                     → committed migration history
  seed.ts                         → seeds admin@example.com + user@example.com
prisma.config.ts                  → Prisma 7 config: datasource url + migrations.seed
proxy.ts                          → Next 16 proxy (was middleware) — gates /dashboard, /admin, /settings
docker-compose.yml                → Postgres 16 container on :5432

/src
  auth.ts                         → Auth.js config (handlers, auth, signIn, signOut)
  lib/
    prisma.ts                     → PrismaClient singleton w/ driver adapter
    session.ts                    → getCurrentUser / requireAuth / requireRole
  types/
    next-auth.d.ts                → Session + JWT augmentation
  components/
    site-nav.tsx                  → responsive sidebar + mobile drawer
    sign-out-button.tsx           → leftover; usable but nav handles sign-out
  actions/
    example.ts                    → updateName (server action demo)
    admin.ts                      → setUserRole, deleteUser
    settings.ts                   → setPassword, removePassword, unlinkAccount
  app/
    layout.tsx                    → SessionProvider + SiteNav + flex layout
    page.tsx                      → public home (links to everything)
    globals.css                   → @theme tokens (bg-background / text-foreground)
    (auth)/
      sign-in/page.tsx            → server wrapper (reads error param)
      sign-in/sign-in-form.tsx    → client form + OAuth buttons
      sign-up/page.tsx            → credentials registration
      error/page.tsx              → Auth.js error landing
    (protected)/
      dashboard/page.tsx          → role: user|admin
      settings/page.tsx           → password + OAuth linking
      settings/link-buttons.tsx   → client component for signIn-link flow
      admin/page.tsx              → role: admin
      admin/users/page.tsx        → list / promote / demote / delete users
    examples/                     → client-fetch, server-fetch, server-action
    api/
      auth/[...nextauth]/route.ts → re-exports Auth.js handlers
      auth/register/route.ts      → credentials sign-up
      examples/server-fetch/route.ts
      examples/protected/route.ts → role-gated example
```

There is **no `middleware.ts`** — see `proxy.ts` at repo root.

## Environment

`.env` is gitignored. `.env.example` is committed. Local dev needs:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/boilerplate?schema=public"
AUTH_SECRET=                # npx auth secret
NEXTAUTH_URL="http://localhost:3000"
AUTH_GITHUB_ID=
AUTH_GITHUB_SECRET=
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=
```

Postgres is single-port (no pgBouncer dance) since it's local. In prod, point `DATABASE_URL` at a managed Postgres.

## Local DB lifecycle

```bash
npm run db:up        # docker compose up -d
npm run db:down      # docker compose down
npm run db:reset     # prisma migrate reset (wipes + reseeds)
npm run db:seed      # prisma db seed
npx prisma studio    # visual browser at :5555
```

## Prisma 7 — what's different

**`schema.prisma` has no `url`** in the datasource block. It's defined in `prisma.config.ts`:

```ts
// prisma.config.ts
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: 'ts-node --compiler-options {"module":"CommonJS"} prisma/seed.ts',
  },
  datasource: { url: process.env["DATABASE_URL"] },
});
```

**`PrismaClient` requires a driver adapter** — direct connection-string construction was removed:

```ts
// src/lib/prisma.ts
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
export const prisma = global._prisma ?? new PrismaClient({ adapter });
if (process.env.NODE_ENV !== "production") global._prisma = prisma;
```

**Generator stays `prisma-client-js`** so imports remain `from "@prisma/client"`. The new `prisma-client` generator with an `output` path also works but moves imports.

## Schema

```prisma
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  password      String?
  name          String?
  image         String?
  emailVerified DateTime?
  role          String    @default("user")    // "user" | "admin"
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  accounts      Account[]
  sessions      Session[]                     // unused under JWT, adapter needs it
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?
  session_state     String?
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime
  @@unique([identifier, token])
}
```

`onDelete: Cascade` on `Account` / `Session` means deleting a `User` automatically wipes their linked accounts and sessions — the admin delete action relies on this.

## Auth.js v5 decisions

| Decision | Why |
|---|---|
| `session: { strategy: "jwt" }` | Credentials + database strategy throws `CredentialsSignin` in Auth.js v5. JWT also avoids a DB round-trip per request. |
| Role on the JWT | Set in `jwt` callback from the User row; mirrored to `session.user.role` in the `session` callback. |
| `allowDangerousEmailAccountLinking: true` on **Google only** | Google enforces email verification — safe to auto-link by email. Do NOT enable on GitHub (allows unverified emails → account-takeover risk). |
| `@auth/prisma-adapter` kept | Even under JWT, the adapter creates `User` + `Account` rows for OAuth, which we need for linked-accounts UX. The `Session` table goes unused. |
| Pages: `/sign-in`, `/error` | Custom UI. Sign-in page is a server component that reads `?error=` and surfaces a human-readable banner via `sign-in-form.tsx`. |

### JWT staleness

`role` and other token fields **only refresh on sign-in**. If an admin changes a user's role, that user must sign out and back in before the new role is on their JWT. Same goes for unlinking accounts. The settings page hints at this.

### OAuthAccountNotLinked

When a User with email X exists without an Account row for provider P, and someone tries to sign in with P at email X, Auth.js refuses by default → redirect to `/sign-in?error=OAuthAccountNotLinked`. The sign-in page surfaces a readable message. To resolve in dev: delete the User row, or have the user sign in with their original method and link via Settings.

## Proxy (was middleware)

`proxy.ts` lives at repo root (not in `src/`). It uses the Auth.js wrapper:

```ts
import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  // gate /admin to role=admin; gate /dashboard + /settings to signed-in
});

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/settings/:path*"],
};
```

**Proxy is NOT a substitute for in-handler auth checks.** Server actions and route handlers must call `requireAuth()` / `requireRole()` themselves — that's why every action in `src/actions/` re-validates.

## Session helpers

`src/lib/session.ts`:
- `getCurrentUser()` — returns user or null
- `requireAuth()` — redirects to `/sign-in` if not authed; returns user
- `requireRole("admin")` — `requireAuth()` then redirects to `/dashboard` if role mismatch

## Data-fetching patterns (worked examples)

Three patterns under `src/app/examples/`:

| Pattern | When to use |
|---|---|
| **Client fetch** (`useEffect` + `fetch`) | Data needs to load after hydration, depends on interaction, or polls. |
| **Server fetch** (async server component) | Data fetched at request time, no loading state, no JS to ship. Default for protected pages. |
| **Server action** (`'use server'` + `<form action={...}>`) | Mutations. No API route needed. Use `revalidatePath()` to invalidate caches. |

## Common tasks

### Add a protected page

1. Drop the route under `src/app/(protected)/<route>/page.tsx`.
2. Call `requireAuth()` (or `requireRole(...)`) at the top.
3. Add the path to `proxy.ts` matcher (defense in depth; the page-level call is the actual guard).

### Add a new server action

1. Create `src/actions/<name>.ts` with `"use server";` at the top.
2. Inside each exported function: `const user = await requireAuth();` (or `requireRole`).
3. Call `revalidatePath(...)` after mutations.
4. Use from a form: `<form action={myAction}><input name="..." /></form>`.

### Add a new OAuth provider

1. Add to `providers` array in `src/auth.ts`.
2. Add `AUTH_<PROVIDER>_ID` / `AUTH_<PROVIDER>_SECRET` to `.env` + `.env.example`.
3. Register the OAuth app with callback URL `http://localhost:3000/api/auth/callback/<provider>`.
4. Add a button in `sign-in-form.tsx` and to `OAUTH_PROVIDERS` in `settings/page.tsx`.
5. Decide on `allowDangerousEmailAccountLinking` — only if the provider enforces email verification.

### Add a new model

1. Edit `prisma/schema.prisma`.
2. `npx prisma migrate dev --name <descriptive_name>` — creates + applies migration.
3. Migration files in `prisma/migrations/` **must be committed**.

## Admin

`src/app/(protected)/admin/users/page.tsx` lists all users with avatar, role pill, verified pill, per-provider account cards (provider + providerAccountId + scope + token expiry — **tokens themselves are never selected from Prisma, much less rendered**), and createdAt/updatedAt.

Server actions in `src/actions/admin.ts`:
- `setUserRole` — refuses self-demotion
- `deleteUser` — refuses self-delete; cascade handles Account/Session cleanup

## Settings (account linking)

`src/app/(protected)/settings/page.tsx` lets users:
- Set / change / remove their password
- Link / unlink OAuth providers
- See linked account details

Linking flow: authenticated user clicks "Link X" → `signIn("x", { callbackUrl: "/settings" })`. Auth.js detects the session and attaches the new Account to the current User (instead of creating one).

Server actions in `src/actions/settings.ts` enforce:
- Password ≥ 8 chars
- Cannot remove your only sign-in method (last OAuth + no password, or only password)
- Cannot unlink the Account of a different user (defense against forged form params)

## Tailwind / dark mode

`globals.css` declares `--background` / `--foreground` and switches via `@media (prefers-color-scheme: dark)`. They're exposed to Tailwind as `bg-background` / `text-foreground` through `@theme inline`. Always use those tokens for layout backgrounds and primary text; use `bg-black/X dark:bg-white/X` for overlays/borders/hovers. Hardcoded `bg-white` is a readability bug in dark mode.

The sidebar in `site-nav.tsx` is auto-width: a single `BTN = "w-44"` constant drives all button widths, and the sidebar sizes around them via `md:self-stretch` on the aside + `md:flex-row` on `<body>`. To resize, change `BTN` only.

## Deployment

- Use a managed Postgres in prod (Vercel Postgres, Neon, Supabase, RDS). **Do not** point prod at the local Docker container.
- Regenerate `AUTH_SECRET` for prod (`npx auth secret`).
- `NEXTAUTH_URL` must be the production URL.
- Register OAuth apps with production callback URLs.
- Build/deploy step: `npx prisma migrate deploy` (NOT `migrate dev`).

## Constraints

- **Never** mix Auth.js v4 patterns (`getServerSession`, `[...nextauth]` config file under `/pages/api/auth`). v5 only.
- **Never** add `url = env("DATABASE_URL")` back into `schema.prisma` — Prisma 7 errors out.
- **Never** instantiate `PrismaClient` outside `src/lib/prisma.ts`.
- **Never** select `access_token`, `refresh_token`, `id_token` from the Account table for display.
- **Never** rename `proxy.ts` back to `middleware.ts` — Next 16 deprecation.
- **Never** enable `allowDangerousEmailAccountLinking` on a provider that allows unverified emails (GitHub).
- **Never** assume `session.user.role` reflects the current DB value mid-session — JWT only updates on sign-in.

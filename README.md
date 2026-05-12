# Next.js Boilerplate

Reusable starting point: **Next.js 16 (App Router) + Auth.js v5 + Prisma 7 + PostgreSQL (Docker) + Tailwind 4**.

## What's inside

- **Auth** — Email/password (Credentials) + GitHub + Google via Auth.js v5, JWT session strategy with role on the token
- **DB** — PostgreSQL in Docker; Prisma 7 with the `@prisma/adapter-pg` driver adapter
- **Role-based access** — `/admin` gated to `role === "admin"`; admin user management page (list, change role, delete)
- **Nav** — Responsive sidebar (desktop) + hamburger drawer (mobile), auth- and role-aware, dark-mode aware
- **Data-fetching examples** — Client fetch (`useEffect`), Server fetch (async server component), Server Action (form mutation)
- **Route protection** — Next.js 16 `proxy.ts` (renamed from `middleware.ts`)

## Prereqs

- Node 20+
- Docker (for local Postgres)

## Quickstart

```bash
# 1. Install
npm install

# 2. Copy env and fill in AUTH_SECRET (and OAuth IDs if you want OAuth)
cp .env.example .env
npx auth secret   # paste the output into AUTH_SECRET in .env

# 3. Start Postgres
npm run db:up

# 4. Apply schema + seed
npx prisma migrate dev
npx prisma db seed

# 5. Run the app
npm run dev
```

Open http://localhost:3000.

**Seeded accounts** (both password `password`):
- `admin@example.com` — role `admin`
- `user@example.com` — role `user`

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Next.js dev server |
| `npm run build` / `start` | Production build / start |
| `npm run lint` | ESLint |
| `npm run db:up` / `db:down` | Start / stop the Postgres container |
| `npm run db:reset` | `prisma migrate reset` — wipes the DB and re-applies migrations + seed |
| `npm run db:seed` | Run the seed script |

Useful one-offs:
- `npx prisma studio` — visual DB browser at http://localhost:5555
- `npx prisma migrate dev --name <name>` — create + apply a new migration

## Project structure

```
/prisma
  schema.prisma                 → models (User, Account, Session, VerificationToken)
  migrations/                   → committed migration history
  seed.ts                       → seed admin + user
prisma.config.ts                → Prisma 7 config (datasource URL + migrations.seed)
proxy.ts                        → Next 16 "proxy" (was middleware) — gates /dashboard, /admin
docker-compose.yml              → Postgres 16 container

/src
  auth.ts                       → Auth.js config: providers + JWT callbacks
  lib/
    prisma.ts                   → PrismaClient singleton (driver adapter)
    session.ts                  → getCurrentUser, requireAuth, requireRole
  types/next-auth.d.ts          → session/JWT type augmentation
  components/site-nav.tsx       → responsive sidebar + mobile drawer
  actions/
    example.ts                  → Server Action example (updateName)
    admin.ts                    → Admin Server Actions (setUserRole, deleteUser)
  app/
    (auth)/sign-in, sign-up, error
    (protected)/dashboard       → role: user|admin
    (protected)/admin           → role: admin only
    (protected)/admin/users     → admin user management
    examples/                   → client-fetch, server-fetch, server-action
    api/
      auth/[...nextauth]        → NextAuth handler
      auth/register             → manual sign-up
      examples/                 → server-fetch + protected API examples
```

## Auth notes

- **Session strategy: JWT.** Credentials sign-in + `strategy: "database"` is incompatible in Auth.js v5 — the Credentials provider can't write a `Session` row through the adapter, which causes `CredentialsSignin` errors. JWT also avoids a DB round-trip per request.
- **`User` + `Account` rows are still written** for OAuth via the Prisma adapter, so you can query users normally; only the `Session` table goes unused under JWT.
- **`role` flows onto the JWT** via the `jwt` callback, then onto `session.user.role` via the `session` callback. Promote a user to admin by editing their `User.role` to `"admin"` (Prisma Studio or `psql`) — they need to sign out and back in for the new role to land on the JWT.
- **OAuthAccountNotLinked**: if a Credentials-registered user later signs in with the same email via OAuth, Auth.js refuses to silently link (account-takeover protection). Either delete the existing `User` row in dev, or build a proper "link account" flow for production.

### Adding GitHub OAuth

1. https://github.com/settings/developers → **New OAuth App**
2. Authorization callback URL: `http://localhost:3000/api/auth/callback/github`
3. Generate a client secret
4. Put values in `.env`:
   ```env
   AUTH_GITHUB_ID=...
   AUTH_GITHUB_SECRET=...
   ```
5. Restart the dev server (env changes don't hot-reload)

Google is the same idea via Google Cloud Console → Credentials → OAuth client.

## Prisma 7 notes (differs from older docs)

- **No `url` in `schema.prisma`** — the connection URL lives in `prisma.config.ts` under `datasource.url`.
- **Driver adapter required** — `PrismaClient` is constructed with `new PrismaPg({ connectionString: ... })`. See [src/lib/prisma.ts](src/lib/prisma.ts).
- **Seed config moved to `prisma.config.ts`** under `migrations.seed`, not `package.json`.

## Next.js 16 notes

- **`middleware.ts` is now `proxy.ts`** (same functionality, renamed).
- App Router only — no `pages/`.
- `searchParams` in pages is a `Promise` and must be awaited.

## Deployment

For Vercel / production:
- Provision a managed Postgres (Vercel Postgres, Neon, Supabase, RDS, etc.) — **do not** point production at the local Docker DB.
- Set the env vars from `.env.example` in your hosting provider.
- Regenerate `AUTH_SECRET` for production (don't reuse the dev one).
- Set `NEXTAUTH_URL` to your production URL.
- Register OAuth apps with production callback URLs (`https://your-domain/api/auth/callback/{github,google}`).
- Migrations: `npx prisma migrate deploy` as a build/deploy step.

## License

MIT

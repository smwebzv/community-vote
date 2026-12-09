# Community Vote — frontend (`apps/web`)

Next.js frontend for Community Vote: communities, elections, anonymous voting,
one-time email voting links, public results and Paddle subscriptions.
It talks to the NestJS API in `apps/api`; it has no database of its own.
The types it shares with the API are in `packages/shared` (see the root README).

## Stack

- Next.js 16 (App Router, `output: "standalone"`), React 19, TypeScript 6
- Tailwind CSS 4, framer-motion, recharts, lucide-react, zod
- Paddle.js for checkout
- UI languages: `en`, `el`
- Package manager: **pnpm** (Node 22+)

## Run locally

```bash
cp .env.example .env.local   # point NEXT_PUBLIC_API_URL at the API (apps/api)
pnpm install                 # anywhere in the repo: one install for the workspace
pnpm dev                     # http://localhost:3000
```

| Command      | What it does                  |
| ------------ | ----------------------------- |
| `pnpm dev`   | dev server                    |
| `pnpm build` | production build (standalone) |
| `pnpm start` | run the production build      |
| `pnpm lint`  | ESLint (flat config)          |
| `pnpm test`  | Vitest (pure logic in `lib/`) |
| `pnpm test:e2e` | Playwright: a real browser votes with an email link (see below) |

### End-to-end test

It drives a real browser against the real frontend, the real API (`apps/api`) and a
real Postgres, then checks the database. Start the API on a database with all
migrations applied, build the frontend, then:

```bash
pnpm exec playwright install chromium     # once
NEXT_PUBLIC_API_URL=http://localhost:3061 pnpm build
E2E_DATABASE_URL=postgresql://u:p@localhost:5432/app NEXT_PUBLIC_API_URL=http://localhost:3061 pnpm test:e2e
```

The test reseeds (truncates) that database: never point it at real data.

### Demo admin screens

`app/dev/screens/{overview,results}` show the real admin screens filled with
made-up data (`lib/demo/admin-screens.ts`), and `app/dev/screens/ballot` the
demo ballot used for the ad images. Development only: a 404 in production.

### Content-Security-Policy

`next.config.ts` sends the CSP as `Content-Security-Policy-Report-Only`, so nothing
is blocked yet. Open pricing/checkout, login and voting with the browser console
open, add any source it reports, then rename the header to
`Content-Security-Policy` to enforce it.

## Environment

| Variable                                | Purpose                         |
| --------------------------------------- | ------------------------------- |
| `NEXT_PUBLIC_API_URL`                   | base URL of the API (`apps/api`) |
| `NEXT_PUBLIC_APP_URL`                   | public URL of this site         |
| `NEXT_PUBLIC_GA_ID`                     | Google Analytics (optional)     |
| `NEXT_PUBLIC_GOOGLE_ADS_ID`             | Google Ads (optional)           |
| `NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL` | Ads purchase label (optional)   |

`NEXT_PUBLIC_*` values are baked in at build time (see the Dockerfile `ARG`s).

## Structure

- `app/` — routes (`login`, `register`, `community`, `vote`, `admin`, `billing`,
  `pricing`, `v/[token]` one-time vote link, `r/[token]` public results, ...)
- `app/actions/` — Server Actions, grouped by domain (`user`, `community`,
  `election`, `vote`, `billing`). They are the only place that calls the API.
- `lib/api.ts` — `apiFetch`: adds the Bearer token from cookies and retries once
  after a refresh on `401`.
- `proxy.ts` — Next 16 proxy (the former middleware): protects routes and
  renews the access token before the page renders.
- `components/`, `lib/i18n`, `lib/pricing`, `lib/server` — UI, translations,
  plans, server helpers.

## Auth flow

The API returns a Supabase JWT (`access_token`) and a `refresh_token`, both
stored in httpOnly cookies. `proxy.ts` refreshes them when the access token is
about to expire; `apiFetch` does the same as a fallback on `401`.

## Deploy

Multi-stage `Dockerfile` (pnpm, Node 22), built with the repository root as
context (`docker build -f apps/web/Dockerfile .`), and served behind Caddy (HTTPS).

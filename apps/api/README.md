# Community Vote — backend (`apps/api`)

NestJS API for Community Vote: communities, elections, anonymous voting,
one-time email voting links, public results and Paddle subscriptions.
The frontend lives in `apps/web`; the types the two share are in
`packages/shared` (see the root README).

## Stack

- NestJS 11, TypeScript 5, Node 22
- PostgreSQL via Prisma 7 (`@prisma/adapter-pg`), client generated to `generated/prisma`
- Supabase Auth (JWT), Resend/SMTP mail, Paddle billing
- `@nestjs/schedule` (status + reminder crons), `@nestjs/throttler` (rate limiting), `helmet`
- `@nestjs/config` + zod (the app refuses to start on a bad environment), Sentry (optional)
- Package manager: **pnpm**

## Run locally

```bash
cp .env.example .env              # fill in DB, Supabase, mail, Paddle
pnpm install                      # anywhere in the repo: one install for the workspace
pnpm exec prisma generate
pnpm exec prisma migrate deploy   # or `prisma migrate dev` while developing
pnpm start:dev                    # http://localhost:3001
```

| Command            | What it does                    |
| ------------------ | ------------------------------- |
| `pnpm start:dev`   | watch mode                      |
| `pnpm build`       | compile to `dist/`              |
| `pnpm start:prod`  | run `dist/main`                 |
| `pnpm test`        | unit tests (Jest)               |
| `pnpm test:integration` | tests against a real Postgres (`TEST_DATABASE_URL`, migrations applied) |
| `pnpm test:cov`    | coverage                        |
| `pnpm lint`        | ESLint (with `--fix`)           |
| `pnpm repl`        | Nest REPL                       |

## Modules (`src/`)

| Module         | Responsibility                                                     |
| -------------- | ------------------------------------------------------------------ |
| `auth`         | register, login, refresh, email confirmation + reminders           |
| `users`        | user profile / locale                                              |
| `community`    | communities and members (PENDING / APPROVED / REJECTED, VOTER / ADMIN) |
| `elections`    | elections, questions, candidates, status cron, public results link |
| `vote`         | casting a ballot (see "Secret ballot" below)                       |
| `vote-invites` | one-time email voting links (only the SHA-256 of the token is stored) + reminders |
| `billing`      | Paddle checkout, webhook, subscription mirror, plan limits (voters per vote; members unlimited), votes paid once (`VotePass`) |
| `admin`        | admin endpoints                                                    |
| `mail`         | templates and delivery                                             |
| `prisma`, `supabase` | infrastructure                                               |
| `health`       | `GET /health` (checks the database) for Docker and the proxy       |
| `mcp`          | the Claude connector: `/mcp`, its OAuth metadata, the consent routes (below) |
| `common`       | `SupabaseAuthGuard` (global), `RolesGuard`, exception filter, `@Public()`, `@CurrentUser()`, `runExclusive` (cron lock) |

## Claude connector (MCP)

Users add `https://api.communityvote.app/mcp` in Claude (claude.ai: Settings →
Connectors → Add custom connector; Claude Code:
`claude mcp add --transport http communityvote https://api.communityvote.app/mcp`).

- Supabase's OAuth 2.1 server issues the tokens: it registers Claude as a client
  and does the code and token exchange. We keep no OAuth tables.
- `GET /.well-known/oauth-protected-resource/mcp` names Supabase as the issuer.
  `/mcp` without a valid token answers 401 pointing there.
- Supabase sends the user to the site's `/oauth/consent` ("Allow Claude?"), which
  calls `GET /oauth/authorizations/:id` and `POST /oauth/authorizations/:id/consent`
  here; those pass the call on to Supabase with the user's own token.
- A token issued to an OAuth app carries `client_id`. `SupabaseAuthGuard` refuses
  it everywhere, so it works on `/mcp` only.
- Tools: `whoami` (name and email), `list_communities` (approved memberships,
  admin or not), `list_votes` (the votes in the user's communities, their
  ballots, and whether the user voted), `create_vote` (admins only, start in
  the future, through `AdminService.addElection`) and `cast_vote` (through
  `VoteService.submitVote`). No tool may ever reveal how anyone voted.
  When a tool reads more, update the consent page text (`consentLead`).

Supabase dashboard (once): Authentication → OAuth Server: enable it, allow
dynamic client registration, Authorization Path `/oauth/consent`. The Site URL
(Authentication → URL Configuration) must be `https://communityvote.app`.

## Secret ballot

A vote is split in two tables that nothing joins:

- `VoteReceipt` (member, election): **that** the member voted. Powers "has voted",
  turnout, reminders and the one-vote rule (`@@unique([voterId, electionId])`).
- `Vote` (election, question, candidate): **what** was chosen. It has no voter and
  no timestamp, and its id is a random UUID.

Both rows are written in one transaction, so the app can never show a member their
own choice after the fact, and a database dump cannot either. `test/integration`
proves this against a real Postgres.

Writing both rows in one transaction would leave them sharing Postgres's hidden
`xmin`, which can be joined. A scheduler (`BallotScrubScheduler`) rewrites an
election's ballots every 10 minutes and when it closes, which detaches them. Read
`docs/adr/0001-secret-ballot.md` for what this does and does not protect against.

## Audit log and data rights

- `GET /admin/communities/:communityId/audit`: who did what (append-only table).
- `GET /privacy/export` and `POST /privacy/delete-account` for the signed-in member.
- API docs at `/docs` (Swagger), only outside production.

## Operations

`docs/RUNBOOK.md` (what to do when it breaks), `docs/adr/` (why things are built
this way), `scripts/backup.sh` and `scripts/restore-check.sh` (backup, and proof
that a backup restores).

## Scheduled jobs

Every `@Cron` job runs inside `runExclusive`, a Postgres advisory lock, so running
two API instances does not send duplicate emails.

Every route requires a Supabase Bearer token unless it is marked `@Public()`.
Rate limits: 120 req/min/IP globally, 10/min on `auth/*`, 30/min on `vote` and
`vote-invites`; the Paddle webhook is exempt.

## Deploy

Multi-stage `Dockerfile` (pnpm), built with the repository root as context
(`docker build -f apps/api/Dockerfile .`). `docker-entrypoint.sh` runs
`prisma migrate deploy` (with retries while the DB is unreachable) and then
starts the app.
The app runs behind Caddy, so `trust proxy` is enabled.

# Community Vote

Secret-ballot voting for buildings, clubs and teams. Live at
**https://communityvote.app**.

This is a snapshot of the production code, published to show how it is built.
The commit history and the server configuration are left out.

## What it does

- **Communities:** an admin creates one, people ask to join, the admin approves them.
- **Votes:** one or more questions, a scheduled start and end. Each member gets a
  personal voting link by email.
- **CommunityVoteAI:** an admin describes the vote in a chat and AI writes the
  ballot. It runs on Claude and sees only that chat, never the members or their
  votes. Nothing is created until the admin presses the button
  ([how it works](apps/api/src/admin/vote-chat.service.ts)).
- **Secret ballot by design:** a receipt records *that* a member voted, the
  ballot records *what* was chosen, and nothing joins the two
  ([ADR 0001](apps/api/docs/adr/0001-secret-ballot.md)).
- **Results:** turnout while a vote is open, results and a shareable link when
  it closes, and a printable record.
- **Billing:** monthly or yearly plans, or a one-off pass for a single vote,
  through Paddle.
- **Sign-in:** email and password, or Continue with Google, which needs no
  confirmation email ([how it works](apps/api/src/auth/google-auth.service.ts)).
- **Languages:** English and Greek.
- **Claude connector (MCP):** members can list their votes and vote from Claude,
  and admins can create votes. Sign-in is OAuth 2.1 through Supabase
  ([how to use it](https://communityvote.app/claude),
  [how it is built](apps/api/README.md#claude-connector-mcp)).

## How it is built

| Folder            | What it is                                                                 |
| ----------------- | -------------------------------------------------------------------------- |
| `apps/web`        | The site: Next.js 16, React 19, Tailwind 4 ([README](apps/web/README.md))   |
| `apps/api`        | The API: NestJS 11, Prisma 7, PostgreSQL ([README](apps/api/README.md))     |
| `packages/shared` | The types both apps compile against (below)                                 |

- **Services:** Supabase (database and auth), Resend (email), Paddle (payments),
  Sentry (errors).
- **Tests:** Jest for the API, Vitest for the site, and a Playwright end-to-end
  test against a real browser, API and database. GitHub Actions runs them on
  every push.
- **Background jobs:** they run under Postgres advisory locks, so two API
  instances never send the same email twice
  ([ADR 0002](apps/api/docs/adr/0002-advisory-locks-for-cron.md)).
- **Audit log and data rights:** see
  [ADR 0003](apps/api/docs/adr/0003-audit-log-and-data-rights.md).
- **Deploy:** Docker images behind Caddy, with a runbook and a backup-restore
  check in `apps/api/docs` and `apps/api/scripts`.

## Working on it

```bash
pnpm install                          # once, anywhere in the repo
cp apps/web/.env.example apps/web/.env.local
cp apps/api/.env.example apps/api/.env
pnpm --filter @community-vote/api exec prisma generate
pnpm dev                              # site on :3000, API on :3001
```

| From the root    | What it does                                     |
| ---------------- | ------------------------------------------------ |
| `pnpm dev`       | both apps in watch mode                          |
| `pnpm build`     | builds the API and the site                      |
| `pnpm test`      | the API's Jest tests and the site's Vitest tests |
| `pnpm typecheck` | type-checks all three packages                   |

For one app, work in its folder (`cd apps/api && pnpm test`) or filter from
the root (`pnpm --filter @community-vote/web lint`).

## Shared types (`packages/shared`)

What the API sends and the site reads is described once:

- **Values**: vote and member statuses, roles, plans, billing intervals,
  vote-pass sizes, languages, the community-search minimum.
- **Error codes the site acts on** (`ApiErrorCode`).
- **Answers**: public results, the printable vote record, the personal-link
  ballot, billing status.
- **Request bodies**: casting a vote, from the app and from the email link.

Both apps compile against them, so a change on one side that the other does
not follow fails a build instead of breaking in production:

- The API declares its answers with `Sendable<T>`
  (`get(...): Promise<Sendable<PublicResults>>`). JSON turns a `Date` into its
  ISO string, so `Sendable` lets the API hand over a `Date` wherever the answer
  has a string.
- The DTOs `implement` the request bodies; error codes are declared with
  `satisfies ApiErrorCode`.
- `apps/api/src/common/shared-contract.ts` checks that the Prisma enums hold
  the same values as the shared ones.
- The site re-exports the shared types from where they used to live
  (`@/lib/types` and the components), so its imports did not change.

The package holds **types only** and is never built: both apps read its
TypeScript directly, and the API's build leaves it out of `dist/`. Import with
`import type`. It exports only a `types` condition, so importing a value from
it fails the site's build and the API's tests at once.

To share another answer: add its type to `packages/shared/src`, export it from
`index.ts`, annotate the API handler with `Sendable<...>`, and use the type
where the site reads it.

## Licence

© 2026 Slavisa Markovic. All rights reserved. The code is shared for viewing
only; no licence is granted to use, copy or distribute it.

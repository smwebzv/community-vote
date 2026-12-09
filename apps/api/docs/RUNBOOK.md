# Runbook

What to do when something breaks. Written for whoever is on call at 3 a.m.

## First look (2 minutes)

```bash
curl -s https://api.communityvote.app/health      # {"status":"ok"} or 503
docker compose ps                                 # is anything restarting?
docker compose logs --tail 100 backend
```

`/health` answers 200 only while the API can reach the database.

## Symptoms

| Symptom | Likely cause | Do this |
| --- | --- | --- |
| `/health` is 503 | Database down or unreachable | Check Supabase status and `DATABASE_URL`. The API recovers on its own once the database is back; the cron jobs just skip a tick. |
| Backend restart-loops with `Invalid environment configuration` | A required variable is missing or wrong | The log lists every bad variable. Fix `backend/.env`, `docker compose up -d backend`. |
| Backend restart-loops in `prisma migrate deploy` | A migration failed | See "Failed migration" below. Do not skip it. |
| Members say the vote link does not load | Frontend cannot reach the API | `NEXT_PUBLIC_API_URL` is baked in at build time. Rebuild the frontend if it changed. |
| Nobody gets emails | Resend/SMTP problem | Check `RESEND_API_KEY` / `MAIL_*`, then the provider's dashboard. Invites and reminders retry on the next cron run; nothing is lost. |
| Duplicate emails | Two API instances without the lock | Every `@Cron` uses `runExclusive`. Check `docker compose ps` for a stray instance. |
| Paddle webhook returns 503 | `PADDLE_WEBHOOK_SECRET_*` empty | Set it. Paddle retries, so events are not lost. |
| Errors in Sentry | Real server faults (5xx only) | Open the event; the request path and stack are attached. No user data or ballots are sent. |

## Failed migration

1. Do **not** run `prisma migrate resolve --applied` to make the error go away.
2. Read the error: `docker compose logs backend`.
3. If the database is half-migrated, restore the pre-deploy backup (below) into a
   scratch database first, find the cause there, fix the migration, redeploy.
4. `20261123190000_anonymous_ballots` rebuilds the `Vote` table. It is the one
   migration that is **not** reversible: take a backup before it runs.

## Backup and restore

```bash
DATABASE_URL=... ./scripts/backup.sh /safe/place          # also verifies it is readable
RESTORE_URL=postgresql://.../postgres ./scripts/restore-check.sh /safe/place/x.dump
```

- Back up before every deploy that contains a migration, and daily.
- Keep dumps off the server and encrypted: they hold every member's name and email.
- **Run `restore-check.sh` monthly.** A backup that was never restored is untested.
- Older dumps (before `20261123190000`) still contain the old `Vote` table with
  `voterId`. Delete them once they are no longer needed.

## Secret ballot: what to know

- `Vote` holds the choice, `VoteReceipt` holds that the member voted. Nothing joins them.
- A scheduler rewrites ballots every 10 minutes and when an election closes, so a
  receipt and its ballot never share a hidden transaction id for long
  (see ADR 0001). To scrub on demand: close the election, or restart the API and
  wait for the next run.
- Never add a column to `Vote` that identifies a person or a time.

## Account deletion and data export

Members can use `GET /privacy/export` and `POST /privacy/delete-account` (body:
their email). Deletion is refused while a subscription is billing or when the
person is the only admin of a community that still has members. If the profile is
deleted but the login is not (Supabase unreachable), the member can simply retry:
the call is idempotent.

## Rollback

Code: redeploy the previous image tag. Database: migrations only go forward.
Restore from the backup taken before the deploy if a migration must be undone.

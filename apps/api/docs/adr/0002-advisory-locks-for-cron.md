# ADR 0002: Postgres advisory locks for scheduled jobs

Status: accepted

## Context

`@nestjs/schedule` runs every `@Cron` on every API instance. With two instances,
each reminder email would go out twice. Redis was installed for this kind of thing
but was never used.

## Decision

Wrap every cron job in `runExclusive(prisma, name, job)`. It opens a transaction
and takes `pg_try_advisory_xact_lock(hashtext(name))`. If another instance holds
the lock the tick is skipped. The lock is released when the transaction ends, even
if the process dies, so a crash cannot leave a job stuck.

## Consequences

- No new infrastructure: the database is already required.
- Redis was removed. Add it back only when something actually needs it.
- A job runs inside a transaction with a 10-minute timeout.
- Verified by `test/integration`: five simultaneous callers, exactly one runs.

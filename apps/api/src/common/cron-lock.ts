import { PrismaService } from 'src/prisma/prisma.service';

/** Longest a locked job may run before its transaction is cut off. */
const MAX_JOB_MS = 10 * 60 * 1000;

/**
 * Runs `job` only if no other API instance is running the same job right now.
 *
 * It takes a Postgres transaction-level advisory lock keyed by `name`: with two
 * instances behind the proxy, every @Cron would otherwise fire twice and members
 * would get duplicate emails. The lock is released when the transaction ends,
 * even if this process dies, so a crash can never leave a job stuck.
 *
 * Returns false when another instance holds the lock (the job is skipped).
 */
export async function runExclusive(
  prisma: PrismaService,
  name: string,
  job: () => Promise<void>,
): Promise<boolean> {
  let ran = false;
  await prisma.$transaction(
    async (tx) => {
      const rows = await tx.$queryRaw<{ locked: boolean }[]>`
        SELECT pg_try_advisory_xact_lock(hashtext(${name})) AS locked
      `;
      if (!rows[0]?.locked) return;
      ran = true;
      await job();
    },
    { timeout: MAX_JOB_MS, maxWait: 5_000 },
  );
  return ran;
}

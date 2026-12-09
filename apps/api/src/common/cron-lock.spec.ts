import { runExclusive } from './cron-lock';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

function fakePrisma(locked: boolean) {
  const tx = { $queryRaw: jest.fn().mockResolvedValue([{ locked }]) };
  const prisma = {
    $transaction: jest.fn((fn: (t: typeof tx) => Promise<void>) => fn(tx)),
  };
  return { prisma, tx };
}

describe('runExclusive', () => {
  it('runs the job when it gets the lock', async () => {
    const { prisma } = fakePrisma(true);
    const job = jest.fn().mockResolvedValue(undefined);

    await expect(runExclusive(prisma as never, 'x', job)).resolves.toBe(true);
    expect(job).toHaveBeenCalledTimes(1);
  });

  it('skips the job when another instance holds the lock', async () => {
    const { prisma } = fakePrisma(false);
    const job = jest.fn();

    await expect(runExclusive(prisma as never, 'x', job)).resolves.toBe(false);
    expect(job).not.toHaveBeenCalled();
  });

  it('lets a failing job reject so the scheduler can handle it', async () => {
    const { prisma } = fakePrisma(true);
    await expect(
      runExclusive(prisma as never, 'x', () => Promise.reject(new Error('boom'))),
    ).rejects.toThrow('boom');
  });

  it('locks by job name, so different jobs never block each other', async () => {
    const { prisma, tx } = fakePrisma(true);
    await runExclusive(prisma as never, 'election-status', jest.fn());
    const sql = JSON.stringify(tx.$queryRaw.mock.calls[0]);
    expect(sql).toContain('election-status');
    expect(sql).toContain('pg_try_advisory_xact_lock');
  });
});

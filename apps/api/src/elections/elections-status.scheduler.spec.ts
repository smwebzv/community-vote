import { ElectionStatusScheduler } from './elections-status.scheduler';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

describe('ElectionStatusScheduler', () => {
  it('swallows a DNS blip and lets the next minute retry', async () => {
    const electionService = {
      checkElections: jest.fn().mockRejectedValue({
        code: 'EAI_AGAIN',
        message: 'getaddrinfo EAI_AGAIN aws-1-us-east-1.pooler.supabase.com',
      }),
    };
    const prisma = fakePrisma(true);
    const scheduler = new ElectionStatusScheduler(
      electionService as never,
      prisma as never,
    );

    await expect(scheduler.updateElectionStatus()).resolves.toBeUndefined();
    expect(electionService.checkElections).toHaveBeenCalled();
  });

  it('does nothing when another instance already runs this tick', async () => {
    const electionService = { checkElections: jest.fn() };
    const scheduler = new ElectionStatusScheduler(
      electionService as never,
      fakePrisma(false) as never,
    );

    await scheduler.updateElectionStatus();
    expect(electionService.checkElections).not.toHaveBeenCalled();
  });
});

function fakePrisma(locked: boolean) {
  const tx = { $queryRaw: jest.fn().mockResolvedValue([{ locked }]) };
  return {
    $transaction: jest.fn((fn: (t: typeof tx) => Promise<void>) => fn(tx)),
  };
}

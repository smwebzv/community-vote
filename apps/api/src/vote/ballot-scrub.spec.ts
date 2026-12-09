import { scrubBallots, shuffle } from './ballot-scrub';
import { BallotScrubScheduler } from './ballot-scrub.scheduler';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

function fakePrisma(ballots: { questionId: string; candidateId: string }[]) {
  const tx = {
    $executeRaw: jest.fn().mockResolvedValue(0),
    vote: {
      findMany: jest.fn().mockResolvedValue(ballots),
      deleteMany: jest.fn().mockResolvedValue({ count: ballots.length }),
      createMany: jest.fn().mockResolvedValue({ count: ballots.length }),
    },
  };
  const prisma = {
    $transaction: jest.fn((fn: (t: typeof tx) => Promise<number>) => fn(tx)),
  };
  return { prisma, tx };
}

describe('scrubBallots', () => {
  const ballots = [
    { questionId: 'q1', candidateId: 'yes' },
    { questionId: 'q1', candidateId: 'no' },
    { questionId: 'q1', candidateId: 'yes' },
  ];

  it('rewrites every ballot of the election in one transaction', async () => {
    const { prisma, tx } = fakePrisma(ballots);

    await expect(scrubBallots(prisma as never, 'e1')).resolves.toBe(3);

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(tx.vote.deleteMany).toHaveBeenCalledWith({ where: { electionId: 'e1' } });
    expect(tx.vote.createMany).toHaveBeenCalledTimes(1);
  });

  it('never changes the tally', async () => {
    const { prisma, tx } = fakePrisma(ballots);
    await scrubBallots(prisma as never, 'e1');

    const written = tx.vote.createMany.mock.calls[0][0].data as {
      candidateId: string;
    }[];
    const count = (rows: { candidateId: string }[], id: string) =>
      rows.filter((r) => r.candidateId === id).length;

    expect(written).toHaveLength(ballots.length);
    expect(count(written, 'yes')).toBe(2);
    expect(count(written, 'no')).toBe(1);
  });

  it('does not write a voter or an id (the database makes a fresh one)', async () => {
    const { prisma, tx } = fakePrisma(ballots);
    await scrubBallots(prisma as never, 'e1');

    const json = JSON.stringify(tx.vote.createMany.mock.calls[0][0]);
    expect(json).not.toContain('voterId');
    expect(json).not.toContain('"id"');
  });

  it('does nothing when there are no ballots', async () => {
    const { prisma, tx } = fakePrisma([]);

    await expect(scrubBallots(prisma as never, 'e1')).resolves.toBe(0);
    expect(tx.vote.deleteMany).not.toHaveBeenCalled();
  });

  it('locks per election so it never interleaves with a vote being cast', async () => {
    const { prisma, tx } = fakePrisma(ballots);
    await scrubBallots(prisma as never, 'e1');

    expect(JSON.stringify(tx.$executeRaw.mock.calls[0])).toContain('ballots:');
  });
});

describe('BallotScrubScheduler', () => {
  const setup = (locked: boolean) => {
    const tx = { $queryRaw: jest.fn().mockResolvedValue([{ locked }]) };
    const prisma = {
      $transaction: jest.fn((fn: (t: typeof tx) => Promise<unknown>) => fn(tx)),
      election: { findMany: jest.fn().mockResolvedValue([]) },
    };
    return { prisma, scheduler: new BallotScrubScheduler(prisma as never) };
  };

  it('scrubs on start-up, so a fresh deploy is never left linked', async () => {
    const { prisma, scheduler } = setup(true);

    scheduler.onApplicationBootstrap();
    await new Promise((resolve) => setImmediate(resolve));

    expect(prisma.election.findMany).toHaveBeenCalledTimes(1);
  });

  it('does not scrub when another instance already is', async () => {
    const { prisma, scheduler } = setup(false);

    await scheduler.scrubOpenElections();

    expect(prisma.election.findMany).not.toHaveBeenCalled();
  });

  it('never lets a failing start-up scrub stop the app from starting', async () => {
    const { prisma, scheduler } = setup(true);
    prisma.election.findMany.mockRejectedValue(new Error('boom'));

    expect(() => scheduler.onApplicationBootstrap()).not.toThrow();
    await new Promise((resolve) => setImmediate(resolve));
  });
});

describe('shuffle', () => {
  it('keeps every element', () => {
    const input = Array.from({ length: 50 }, (_, i) => i);
    expect([...shuffle(input)].sort((a, b) => a - b)).toEqual(input);
  });

  it('does not touch the input', () => {
    const input = [1, 2, 3, 4, 5];
    shuffle(input);
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });

  it('actually changes the order', () => {
    const input = Array.from({ length: 30 }, (_, i) => i);
    // 30! orderings: the chance of an identical order is negligible.
    expect(shuffle(input)).not.toEqual(input);
  });
});

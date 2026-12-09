import { sealOpenTally } from './seal-tally';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

const option = (id: string, votes: number) => ({
  id,
  name: id,
  votes: Array.from({ length: votes }, (_, i) => ({ id: `${id}${i}` })),
});

const election = (status: string) => ({
  id: 'e1',
  status,
  candidates: [option('yes', 3), option('no', 1)],
  questions: [
    { id: 'q1', candidates: [option('yes', 3), option('no', 1)] },
    { id: 'q2', candidates: [option('red', 2)] },
  ],
});

const counts = (e: ReturnType<typeof election>) => [
  e.candidates.map((c) => c.votes.length),
  e.questions.map((q) => q.candidates.map((c) => c.votes.length)),
];

describe('sealOpenTally', () => {
  it.each(['LIVE', 'DRAFT'])('hides every count while %s', (status) => {
    const sealed = sealOpenTally(election(status));
    expect(counts(sealed)).toEqual([
      [0, 0],
      [[0, 0], [0]],
    ]);
    // Everything else about the ballot is still there.
    expect(sealed.questions[0].candidates.map((c) => c.name)).toEqual([
      'yes',
      'no',
    ]);
  });

  it('shows the counts once the vote is closed', () => {
    expect(counts(sealOpenTally(election('CLOSED')))).toEqual([
      [3, 1],
      [[3, 1], [2]],
    ]);
  });

  it('does not change the election it was given', () => {
    const live = election('LIVE');
    sealOpenTally(live);
    expect(live.candidates[0].votes).toHaveLength(3);
  });
});

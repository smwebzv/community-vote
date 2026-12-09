import { closingSnapshot, toTurnout, turnoutByElection } from './turnout';

describe('toTurnout', () => {
  it('is 0% when nobody is eligible', () => {
    expect(toTurnout(0, 0)).toEqual({ eligible: 0, voted: 0, percent: 0 });
  });

  it('rounds 8 of 24 to 33%', () => {
    expect(toTurnout(8, 24)).toEqual({ eligible: 24, voted: 8, percent: 33 });
  });

  it('is 100% when everyone voted', () => {
    expect(toTurnout(15, 15)).toEqual({
      eligible: 15,
      voted: 15,
      percent: 100,
    });
  });
});

describe('turnoutByElection', () => {
  const prisma = (approvedNow: number, voted: Record<string, number>) => ({
    communityMembers: { count: jest.fn().mockResolvedValue(approvedNow) },
    voteReceipt: {
      groupBy: jest.fn().mockResolvedValue(
        Object.entries(voted).map(([electionId, n]) => ({
          electionId,
          _count: { _all: n },
        })),
      ),
    },
  });

  it('keeps a closed vote on the member count of the moment it ended', async () => {
    const db = prisma(20, { closed: 12, open: 3 });
    const map = await turnoutByElection(db as never, 'c1', [
      { id: 'closed', eligibleAtClose: 14 },
      { id: 'open', eligibleAtClose: null },
    ]);
    expect(map.get('closed')).toEqual({ eligible: 14, voted: 12, percent: 86 });
    expect(map.get('open')).toEqual({ eligible: 20, voted: 3, percent: 15 });
  });

  it('does not count members when every vote has its own count', async () => {
    const db = prisma(20, {});
    await turnoutByElection(db as never, 'c1', [
      { id: 'e1', eligibleAtClose: 5 },
    ]);
    expect(db.communityMembers.count).not.toHaveBeenCalled();
  });

  it('asks nothing for no elections', async () => {
    const db = prisma(20, {});
    expect((await turnoutByElection(db as never, 'c1', [])).size).toBe(0);
    expect(db.voteReceipt.groupBy).not.toHaveBeenCalled();
  });
});

describe('closingSnapshot', () => {
  it('stores the end and the approved members at that moment', async () => {
    const count = jest.fn().mockResolvedValue(7);
    const at = new Date('2026-08-01T18:00:00Z');
    await expect(
      closingSnapshot({ communityMembers: { count } } as never, 'c1', at),
    ).resolves.toEqual({ closedAt: at, eligibleAtClose: 7 });
    expect(count).toHaveBeenCalledWith({
      where: { communityId: 'c1', memberStatus: 'APPROVED' },
    });
  });
});

import { Test, TestingModule } from '@nestjs/testing';
import { ElectionsService } from './elections.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { ElectionErrorCodes } from './constants/elections.errors';
import { VoteInvitesService } from 'src/vote-invites/vote-invites.service';
import { ResultsShareService } from './results-share.service';

jest.mock('@nestjs-modules/mailer', () => ({
  MailerService: class MailerService {},
}));

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

describe('ElectionsService', () => {
  let service: ElectionsService;
  let prisma: {
    election: { findUnique: jest.Mock; findMany: jest.Mock; update: jest.Mock };
    voteReceipt: {
      findUnique: jest.Mock;
      findMany: jest.Mock;
      groupBy: jest.Mock;
    };
    communityMembers: { findFirst: jest.Mock; count: jest.Mock };
  };
  const approved = (role = 'VOTER') => ({
    memberStatus: 'APPROVED',
    memberRole: role,
  });

  beforeEach(async () => {
    prisma = {
      election: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
      },
      voteReceipt: {
        findUnique: jest.fn().mockResolvedValue(null),
        findMany: jest.fn().mockResolvedValue([]),
        groupBy: jest.fn().mockResolvedValue([]),
      },
      communityMembers: {
        findFirst: jest.fn().mockResolvedValue(approved()),
        count: jest.fn().mockResolvedValue(0),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ElectionsService,
        { provide: PrismaService, useValue: prisma },
        {
          provide: VoteInvitesService,
          useValue: { dispatchForElection: jest.fn() },
        },
        {
          provide: ResultsShareService,
          useValue: { dispatchClosed: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<ElectionsService>(ElectionsService);
  });

  it('throws NotFound if election is not in the database', async () => {
    prisma.election.findUnique.mockResolvedValue(null);

    await expect(service.findOne('e1', 'u1', 'c1')).rejects.toMatchObject({
      response: { code: ElectionErrorCodes.ELECTION_NOT_FOUND },
    });

    expect(prisma.election.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'e1', communityId: 'c1' },
      }),
    );
    expect(prisma.voteReceipt.findUnique).not.toHaveBeenCalled();
  });

  it('updates DRAFT to LIVE and LIVE to CLOSED in one run', async () => {
    const end = new Date('2026-08-01T18:00:00Z');
    prisma.election.findMany
      .mockResolvedValueOnce([{ id: 'e1', communityId: 'c1', endDate: end }])
      .mockResolvedValueOnce([{ id: 'e2' }])
      .mockResolvedValueOnce([]);
    prisma.communityMembers.count.mockResolvedValue(14);

    await service.checkElections();
    expect(prisma.election.update).toHaveBeenCalledTimes(2);

    // Ended at its end date, with the members who could vote at that point.
    expect(prisma.election.update).toHaveBeenNthCalledWith(1, {
      where: { id: 'e1' },
      data: { status: 'CLOSED', closedAt: end, eligibleAtClose: 14 },
    });

    expect(prisma.election.update).toHaveBeenNthCalledWith(2, {
      where: { id: 'e2' },
      data: { status: 'LIVE' },
    });
  });

  it('does nothing when there are no elections to update', async () => {
    prisma.election.findMany.mockResolvedValueOnce([]).mockResolvedValue([]);

    await service.checkElections();
    expect(prisma.election.update).not.toHaveBeenCalled();
  });

  it('says the member voted, from the receipt, without what they chose', async () => {
    const election = { id: 'e1', title: 'Test', candidates: [] };
    const votedAt = new Date('2024-01-01');
    prisma.election.findUnique.mockResolvedValue(election);
    prisma.voteReceipt.findUnique.mockResolvedValue({ createdAt: votedAt });
    prisma.voteReceipt.groupBy.mockResolvedValue([
      { electionId: 'e1', _count: { _all: 1 } },
    ]);
    prisma.communityMembers.count.mockResolvedValue(24);
    const result = await service.findOne('e1', 'u1', 'c1');

    expect(result).toEqual({
      ...election,
      hasVoted: true,
      votedAt,
      turnout: { eligible: 24, voted: 1, percent: 4 },
    });
    expect(result).not.toHaveProperty('myVote');
    expect(result).not.toHaveProperty('myVotes');
    expect(prisma.voteReceipt.findUnique).toHaveBeenCalledWith({
      where: { voterId_electionId: { voterId: 'u1', electionId: 'e1' } },
      select: { createdAt: true },
    });
  });

  describe('the tally while voting is open', () => {
    const withVotes = (status: string) => ({
      id: 'e1',
      title: 'Roof',
      status,
      candidates: [{ id: 'k1', votes: [{ id: 'v1' }, { id: 'v2' }] }],
      questions: [
        {
          id: 'q1',
          candidates: [{ id: 'k1', votes: [{ id: 'v1' }, { id: 'v2' }] }],
        },
      ],
    });

    it('sends no votes for a live election, only turnout', async () => {
      prisma.election.findUnique.mockResolvedValue(withVotes('LIVE'));
      prisma.voteReceipt.groupBy.mockResolvedValue([
        { electionId: 'e1', _count: { _all: 2 } },
      ]);
      prisma.communityMembers.count.mockResolvedValue(5);

      const result = await service.findOne('e1', 'u1', 'c1');

      expect(result.candidates[0].votes).toEqual([]);
      expect(result.questions[0].candidates[0].votes).toEqual([]);
      expect(result.turnout).toEqual({ eligible: 5, voted: 2, percent: 40 });
    });

    it('sends the votes once the election is closed', async () => {
      prisma.election.findUnique.mockResolvedValue(withVotes('CLOSED'));
      const result = await service.findOne('e1', 'u1', 'c1');
      expect(result.questions[0].candidates[0].votes).toHaveLength(2);
    });

    it('seals each election of the list on its own', async () => {
      prisma.election.findMany.mockResolvedValue([
        withVotes('LIVE'),
        { ...withVotes('CLOSED'), id: 'e2' },
      ]);
      const [live, closed] = await service.findAll('c1', 'u1');
      expect(live.candidates[0].votes).toEqual([]);
      expect(closed.candidates[0].votes).toHaveLength(2);
    });
  });

  it('says the member has not voted yet', async () => {
    const election = { id: 'e1', title: 'Test', candidates: [] };
    prisma.election.findUnique.mockResolvedValue(election);
    const result = await service.findOne('e1', 'u1', 'c1');
    expect(result).toEqual({
      ...election,
      hasVoted: false,
      votedAt: null,
      turnout: { eligible: 0, voted: 0, percent: 0 },
    });
  });

  describe('who may look', () => {
    it('refuses someone who is not in the community', async () => {
      prisma.communityMembers.findFirst.mockResolvedValue(null);
      await expect(service.findAll('c1', 'stranger')).rejects.toThrow(
        'Not an approved member',
      );
      await expect(service.findOne('e1', 'stranger', 'c1')).rejects.toThrow(
        'Not an approved member',
      );
      expect(prisma.election.findMany).not.toHaveBeenCalled();
    });

    it('refuses a member who is still pending', async () => {
      prisma.communityMembers.findFirst.mockResolvedValue({
        memberStatus: 'PENDING',
        memberRole: 'VOTER',
      });
      await expect(service.findAll('c1', 'u1')).rejects.toThrow(
        'Not an approved member',
      );
    });
  });

  describe('the ballot is secret', () => {
    it('only ever asks the database for vote columns that name no voter', async () => {
      prisma.election.findMany.mockResolvedValue([]);
      await service.findAll('c1', 'admin');

      const query = JSON.stringify(prisma.election.findMany.mock.calls[0][0]);
      expect(query).toContain('candidateId');
      expect(query).not.toContain('voter');
      expect(query).not.toContain('createdAt');
    });

    it('flags which elections the caller voted in, and nothing else', async () => {
      prisma.communityMembers.findFirst.mockResolvedValue(approved('ADMIN'));
      prisma.election.findMany.mockResolvedValue([
        {
          id: 'e1',
          status: 'CLOSED',
          candidates: [{ id: 'c1', votes: [{ id: 'v1' }] }],
        },
        { id: 'e2', status: 'LIVE', candidates: [] },
      ]);
      prisma.voteReceipt.findMany.mockResolvedValue([{ electionId: 'e1' }]);

      const [first, second] = await service.findAll('c1', 'admin');

      expect(first.hasVoted).toBe(true);
      expect(second.hasVoted).toBe(false);
      expect(first.candidates[0].votes).toEqual([{ id: 'v1' }]);
      expect(JSON.stringify(first)).not.toContain('voterId');
    });
  });
});


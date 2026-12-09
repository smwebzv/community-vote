import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { VoteService } from './vote.service';
import { VoteErrorCodes } from './constants/vote.errors';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

function mockApprovedUser(overrides: { status?: string } = {}) {
  return { memberStatus: overrides.status ?? 'APPROVED' };
}

function mockValidElection(
  overides: { status?: string; startDate?: Date; endDate?: Date } = {},
) {
  return {
    status: 'LIVE',
    communityId: 'com1',
    startDate: new Date(Date.now() - 3600000),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    ...overides,
  };
}

const dto = { electionId: 'e1', candidateId: 'c1', communityId: 'com1' };

describe('VoteService', () => {
  let service: VoteService;
  let tx: {
    $executeRaw: jest.Mock;
    voteReceipt: { create: jest.Mock };
    vote: { createMany: jest.Mock };
  };
  let prisma: {
    communityMembers: { findFirst: jest.Mock };
    election: { findUnique: jest.Mock };
    candidate: { findUnique: jest.Mock };
    question: { findMany: jest.Mock };
    voteReceipt: { findUnique: jest.Mock };
    $transaction: jest.Mock;
  };

  beforeEach(async () => {
    tx = {
      $executeRaw: jest.fn().mockResolvedValue(0),
      voteReceipt: { create: jest.fn().mockResolvedValue({}) },
      vote: { createMany: jest.fn().mockResolvedValue({ count: 1 }) },
    };
    prisma = {
      communityMembers: { findFirst: jest.fn() },
      election: { findUnique: jest.fn() },
      candidate: { findUnique: jest.fn() },
      question: { findMany: jest.fn() },
      voteReceipt: { findUnique: jest.fn().mockResolvedValue(null) },
      $transaction: jest.fn((fn: (t: typeof tx) => unknown) => fn(tx)),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [VoteService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<VoteService>(VoteService);
  });

  it('throws NotFound when user dont exists in database', async () => {
    prisma.communityMembers.findFirst.mockResolvedValue(null);
    await expect(service.submitVote(dto, 'user-1')).rejects.toMatchObject({
      response: { code: VoteErrorCodes.USER_NOT_FOUND },
    });
  });

  it('throws Forbidden when user is not APPROVED', async () => {
    prisma.communityMembers.findFirst.mockResolvedValue(
      mockApprovedUser({ status: 'PENDING' }),
    );

    await expect(service.submitVote(dto, 'user-1')).rejects.toMatchObject({
      response: { code: VoteErrorCodes.USER_NOT_AUTHORIZED },
    });
  });

  it('throws NotFoundException when election is not found by id', async () => {
    prisma.communityMembers.findFirst.mockResolvedValue(mockApprovedUser());
    prisma.election.findUnique.mockResolvedValue(null);
    await expect(service.submitVote(dto, 'user-1')).rejects.toMatchObject({
      response: { code: VoteErrorCodes.ELECTION_NOT_FOUND },
    });
  });

  it('refuses an election from another community than the one the member belongs to', async () => {
    // Attacker is an approved admin of their own community 'com1' but targets
    // an election that lives in 'victim-community'.
    prisma.communityMembers.findFirst.mockResolvedValue(mockApprovedUser());
    prisma.election.findUnique.mockResolvedValue({
      ...mockValidElection(),
      communityId: 'victim-community',
    });
    await expect(service.submitVote(dto, 'user-1')).rejects.toMatchObject({
      response: { code: VoteErrorCodes.ELECTION_NOT_FOUND },
    });
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('throws BadRequest when election has missing startDate and endData', async () => {
    prisma.communityMembers.findFirst.mockResolvedValue(mockApprovedUser());
    prisma.election.findUnique.mockResolvedValue({
      status: 'LIVE',
      communityId: 'com1',
    });
    await expect(service.submitVote(dto, 'user-1')).rejects.toMatchObject({
      response: { code: VoteErrorCodes.ELECTION_DATES_MISSING },
    });
  });

  it('throws BadRequestException when election is not LIVE by date', async () => {
    prisma.communityMembers.findFirst.mockResolvedValue(mockApprovedUser());
    prisma.election.findUnique.mockResolvedValue(
      mockValidElection({ startDate: new Date(Date.now() + 3600000) }),
    );

    await expect(service.submitVote(dto, 'user-1')).rejects.toMatchObject({
      response: { code: VoteErrorCodes.ELECTION_NOT_ACTIVE_BY_DATE },
    });
  });

  it('throws BadRequestException when election is not LIVE by status', async () => {
    prisma.communityMembers.findFirst.mockResolvedValue(mockApprovedUser());
    prisma.election.findUnique.mockResolvedValue(
      mockValidElection({ status: 'CLOSED' }),
    );

    await expect(service.submitVote(dto, 'user-1')).rejects.toMatchObject({
      response: { code: VoteErrorCodes.ELECTION_NOT_ACTIVE_BY_STATUS },
    });
  });

  it('throws BadRequestException when candidate doesnt exists', async () => {
    prisma.communityMembers.findFirst.mockResolvedValue(mockApprovedUser());
    prisma.election.findUnique.mockResolvedValue(mockValidElection());
    prisma.candidate.findUnique.mockResolvedValue(null);

    await expect(service.submitVote(dto, 'user-1')).rejects.toMatchObject({
      response: { code: VoteErrorCodes.CANDIDATE_NOT_FOUND },
    });
  });

  it('throws BadRequestException when candidate does not belong to election', async () => {
    prisma.communityMembers.findFirst.mockResolvedValue(mockApprovedUser());
    prisma.election.findUnique.mockResolvedValue(mockValidElection());
    prisma.candidate.findUnique.mockResolvedValue({ electionId: 'e2' });

    await expect(service.submitVote(dto, 'user-1')).rejects.toMatchObject({
      response: { code: VoteErrorCodes.CANDIDATE_ELECTION_MISMATCH },
    });
  });

  it('throws Conflict when user already voted', async () => {
    prisma.communityMembers.findFirst.mockResolvedValue(mockApprovedUser());
    prisma.election.findUnique.mockResolvedValue(mockValidElection());
    prisma.voteReceipt.findUnique.mockResolvedValue({ id: 'receipt-1' });

    await expect(service.submitVote(dto, 'user-1')).rejects.toMatchObject({
      response: { code: VoteErrorCodes.VOTE_ALREADY_CAST },
    });
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  describe('when every rule passes', () => {
    beforeEach(() => {
      prisma.communityMembers.findFirst.mockResolvedValue(mockApprovedUser());
      prisma.election.findUnique.mockResolvedValue(mockValidElection());
      prisma.candidate.findUnique.mockResolvedValue({
        electionId: 'e1',
        questionId: 'q1',
      });
      prisma.question.findMany.mockResolvedValue([
        { id: 'q1', candidates: [{ id: 'c1' }, { id: 'c2' }] },
      ]);
    });

    it('records the receipt and the ballot in one transaction', async () => {
      const result = await service.submitVote(dto, 'user-1');

      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(tx.voteReceipt.create).toHaveBeenCalledWith({
        data: { voterId: 'user-1', electionId: 'e1' },
      });
      expect(tx.vote.createMany).toHaveBeenCalledWith({
        data: [{ electionId: 'e1', questionId: 'q1', candidateId: 'c1' }],
      });
      expect(result).toEqual({ recorded: true });
    });

    it('never stores the voter next to the chosen candidate', async () => {
      await service.submitVote(dto, 'user-1');

      const ballot = JSON.stringify(tx.vote.createMany.mock.calls[0][0]);
      expect(ballot).not.toContain('user-1');
      expect(ballot).not.toContain('voterId');
      // ...and the receipt never says what was chosen.
      const receipt = JSON.stringify(tx.voteReceipt.create.mock.calls[0][0]);
      expect(receipt).not.toContain('c1');
      expect(receipt).not.toContain('candidateId');
    });

    it('answers a ballot with several questions', async () => {
      prisma.question.findMany.mockResolvedValue([
        { id: 'q1', candidates: [{ id: 'c1' }] },
        { id: 'q2', candidates: [{ id: 'c9' }] },
      ]);
      await service.submitVote(
        {
          electionId: 'e1',
          communityId: 'com1',
          answers: [
            { questionId: 'q1', candidateId: 'c1' },
            { questionId: 'q2', candidateId: 'c9' },
          ],
        },
        'user-1',
      );

      expect(tx.vote.createMany).toHaveBeenCalledWith({
        data: [
          { electionId: 'e1', questionId: 'q1', candidateId: 'c1' },
          { electionId: 'e1', questionId: 'q2', candidateId: 'c9' },
        ],
      });
    });

    it('refuses a ballot that leaves a question unanswered', async () => {
      prisma.question.findMany.mockResolvedValue([
        { id: 'q1', candidates: [{ id: 'c1' }] },
        { id: 'q2', candidates: [{ id: 'c9' }] },
      ]);
      await expect(
        service.submitVote(
          {
            electionId: 'e1',
            communityId: 'com1',
            answers: [{ questionId: 'q1', candidateId: 'c1' }],
          },
          'user-1',
        ),
      ).rejects.toMatchObject({
        response: { code: VoteErrorCodes.CANDIDATE_NOT_FOUND },
      });
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('turns a racing second request into "already voted"', async () => {
      prisma.$transaction.mockRejectedValue({ code: 'P2002' });

      await expect(service.submitVote(dto, 'user-1')).rejects.toMatchObject({
        response: { code: VoteErrorCodes.VOTE_ALREADY_CAST },
      });
    });

    it('reports a failed write as a submission failure', async () => {
      prisma.$transaction.mockRejectedValue(new Error('db down'));

      await expect(service.submitVote(dto, 'user-1')).rejects.toMatchObject({
        response: { code: VoteErrorCodes.VOTE_SUBMISSION_FAILED },
      });
    });
  });
});


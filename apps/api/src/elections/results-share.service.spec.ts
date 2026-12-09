import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { MailService } from 'src/mail/mail.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { ResultsShareService } from './results-share.service';

jest.mock('@nestjs-modules/mailer', () => ({
  MailerService: class MailerService {},
}));
jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

describe('ResultsShareService', () => {
  let service: ResultsShareService;
  const prisma = {
    election: {
      findUnique: jest.fn(),
      updateMany: jest.fn(),
    },
    communityMembers: { findMany: jest.fn(), count: jest.fn() },
    voteReceipt: { groupBy: jest.fn() },
  };
  const mail = {
    canSend: true,
    sendVoteResults: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    mail.canSend = true;
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResultsShareService,
        { provide: PrismaService, useValue: prisma },
        { provide: MailService, useValue: mail },
      ],
    }).compile();
    service = module.get(ResultsShareService);
  });

  describe('getByToken', () => {
    it('throws when the token is unknown', async () => {
      prisma.election.findUnique.mockResolvedValue(null);
      await expect(service.getByToken('nope')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('returns counts and hides who voted', async () => {
      prisma.communityMembers.count.mockResolvedValue(24);
      prisma.voteReceipt.groupBy.mockResolvedValue([
        { electionId: 'e1', _count: { _all: 1 } },
      ]);
      prisma.election.findUnique.mockResolvedValue({
        id: 'e1',
        communityId: 'c1',
        title: 'Cameras?',
        description: null,
        status: 'CLOSED',
        endDate: new Date('2026-11-01'),
        community: { title: 'Building A' },
        questions: [
          {
            id: 'q1',
            title: 'Install cameras?',
            candidates: [
              {
                id: 'c1',
                name: 'Yes',
                votes: [{ id: 'v1' }],
              },
              { id: 'c2', name: 'No', votes: [] },
            ],
          },
        ],
        candidates: [],
      });

      const res = await service.getByToken('tok');
      expect(res.title).toBe('Cameras?');
      expect(res.communityTitle).toBe('Building A');
      expect(res.questions[0].totalVotes).toBe(1);
      expect(res.turnout).toEqual({ eligible: 24, voted: 1, percent: 4 });
      expect(res.questions[0].candidates[0]).toEqual({
        id: 'c1',
        name: 'Yes',
        voteCount: 1,
        percentage: 100,
      });
      expect(JSON.stringify(res)).not.toContain('voterId');
    });
  });

  describe('announceClosed', () => {
    const closed = {
      id: 'e1',
      title: 'Cameras?',
      status: 'CLOSED',
      communityId: 'c1',
      resultsToken: 'tok',
      resultsNotifiedAt: null,
      community: { id: 'c1', title: 'Building A' },
    };

    it('sends once and stamps the election', async () => {
      prisma.election.findUnique
        .mockResolvedValueOnce({
          id: 'e1',
          status: 'CLOSED',
          resultsToken: 'tok',
        })
        .mockResolvedValueOnce(closed);
      prisma.election.updateMany.mockResolvedValue({ count: 1 });
      prisma.communityMembers.findMany.mockResolvedValue([
        { member: { name: 'Ana', email: 'ana@x.com' } },
      ]);
      mail.sendVoteResults.mockResolvedValue(undefined);

      await expect(service.announceClosed('e1')).resolves.toEqual({
        sent: 1,
        failed: 0,
      });
      expect(mail.sendVoteResults).toHaveBeenCalledWith(
        expect.objectContaining({
          to: 'ana@x.com',
          token: 'tok',
          electionTitle: 'Cameras?',
        }),
      );
      expect(prisma.election.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            resultsNotifiedAt: expect.any(Date),
          }),
        }),
      );
    });

    it('skips when members were already emailed', async () => {
      prisma.election.findUnique
        .mockResolvedValueOnce({
          id: 'e1',
          status: 'CLOSED',
          resultsToken: 'tok',
        })
        .mockResolvedValueOnce({ ...closed, resultsNotifiedAt: new Date() });

      await expect(service.announceClosed('e1')).resolves.toEqual({
        sent: 0,
        failed: 0,
      });
      expect(mail.sendVoteResults).not.toHaveBeenCalled();
    });

    it('leaves the stamp empty when mail is not configured', async () => {
      mail.canSend = false;
      prisma.election.findUnique
        .mockResolvedValueOnce({
          id: 'e1',
          status: 'CLOSED',
          resultsToken: 'tok',
        })
        .mockResolvedValueOnce(closed);

      await expect(service.announceClosed('e1')).resolves.toEqual({
        sent: 0,
        failed: 0,
      });
      expect(prisma.election.updateMany).not.toHaveBeenCalled();
    });
  });
});

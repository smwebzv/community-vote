import { Test, TestingModule } from '@nestjs/testing';
import { MailService } from 'src/mail/mail.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { VoteService } from 'src/vote/vote.service';
import { VoteInvitesService } from './vote-invites.service';

jest.mock('@nestjs-modules/mailer', () => ({
  MailerService: class MailerService {},
}));
jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

const future = new Date(Date.now() + 86_400_000);
const past = new Date(Date.now() - 86_400_000);

function invite(overrides: Record<string, unknown> = {}) {
  return {
    id: 'i1',
    electionId: 'e1',
    memberId: 'u1',
    usedAt: null,
    expiresAt: future,
    member: { name: 'Ana Test' },
    election: {
      id: 'e1',
      title: 'Cameras?',
      description: null,
      status: 'LIVE',
      startDate: past,
      endDate: future,
      communityId: 'c1',
      community: { title: 'Building A' },
      candidates: [{ id: 'k1', name: 'Yes' }],
    },
    ...overrides,
  };
}

describe('VoteInvitesService', () => {
  let service: VoteInvitesService;
  const prisma = {
    election: { findMany: jest.fn() },
    voteInvite: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      updateMany: jest.fn(),
      update: jest.fn(),
    },
    voteReceipt: { findUnique: jest.fn(), findMany: jest.fn() },
  };
  const mail = { sendVoteInvite: jest.fn(), sendVoteReminder: jest.fn() };
  const voteService = { submitVote: jest.fn() };

  beforeEach(async () => {
    jest.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VoteInvitesService,
        { provide: PrismaService, useValue: prisma },
        { provide: MailService, useValue: mail },
        { provide: VoteService, useValue: voteService },
      ],
    }).compile();
    service = module.get(VoteInvitesService);
  });

  describe('getByToken', () => {
    it('is invalid for an unknown token', async () => {
      prisma.voteInvite.findUnique.mockResolvedValue(null);
      await expect(service.getByToken('nope')).resolves.toEqual({
        state: 'invalid',
      });
    });

    it('is ready with candidates while voting is open', async () => {
      prisma.voteInvite.findUnique.mockResolvedValue(invite());
      prisma.voteReceipt.findUnique.mockResolvedValue(null);
      const res = await service.getByToken('t');
      expect(res.state).toBe('ready');
      expect(res).toHaveProperty('candidates');
    });

    it('says voted once the link was used, and hides the candidates', async () => {
      prisma.voteInvite.findUnique.mockResolvedValue(
        invite({ usedAt: new Date() }),
      );
      const res = await service.getByToken('t');
      expect(res.state).toBe('voted');
      expect(res).not.toHaveProperty('candidates');
    });

    it('says voted when the member already voted inside the app', async () => {
      prisma.voteInvite.findUnique.mockResolvedValue(invite());
      prisma.voteReceipt.findUnique.mockResolvedValue({ id: 'r1' });
      expect((await service.getByToken('t')).state).toBe('voted');
    });

    it('is expired after the end date', async () => {
      prisma.voteInvite.findUnique.mockResolvedValue(
        invite({ expiresAt: past }),
      );
      prisma.voteReceipt.findUnique.mockResolvedValue(null);
      expect((await service.getByToken('t')).state).toBe('expired');
    });
  });

  describe('castVote', () => {
    it('burns the link and records the vote', async () => {
      prisma.voteInvite.findUnique.mockResolvedValue(invite());
      prisma.voteInvite.updateMany.mockResolvedValue({ count: 1 });
      voteService.submitVote.mockResolvedValue({ id: 'v1' });

      await expect(service.castVote('t', { candidateId: 'k1' })).resolves.toEqual({
        state: 'voted',
      });
      expect(voteService.submitVote).toHaveBeenCalledWith(
        { electionId: 'e1', candidateId: 'k1', communityId: 'c1' },
        'u1',
      );
    });

    it('refuses a link that was already used', async () => {
      prisma.voteInvite.findUnique.mockResolvedValue(
        invite({ usedAt: new Date() }),
      );
      prisma.voteInvite.updateMany.mockResolvedValue({ count: 0 });
      await expect(service.castVote('t', { candidateId: 'k1' })).rejects.toThrow(
        'already voted',
      );
      expect(voteService.submitVote).not.toHaveBeenCalled();
    });

    it('emails someone who has not voted and stamps the invite', async () => {
      const start = new Date('2026-11-01T00:00:00Z');
      const end = new Date('2026-11-08T00:00:00Z');
      prisma.election.findMany.mockResolvedValue([
        {
          id: 'e1',
          title: 'Cameras?',
          startDate: start,
          endDate: end,
          community: { title: 'Building A' },
        },
      ]);
      prisma.voteInvite.findMany.mockResolvedValue([
        {
          id: 'i1',
          tokenHash: 'old',
          memberId: 'u1',
          reminderMidAt: null,
          reminderFinalAt: null,
          member: { name: 'Ana Test', email: 'ana@example.com' },
        },
      ]);
      prisma.voteReceipt.findMany.mockResolvedValue([]);
      prisma.voteInvite.updateMany.mockResolvedValue({ count: 1 });

      const result = await service.sendReminders(new Date('2026-11-04T12:00:00Z'));

      expect(result).toEqual({ sent: 1, failed: 0 });
      expect(mail.sendVoteReminder).toHaveBeenCalledWith(
        expect.objectContaining({
          to: 'ana@example.com',
          electionTitle: 'Cameras?',
          lastDay: false,
        }),
      );
      expect(prisma.voteInvite.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'i1', usedAt: null, tokenHash: 'old' },
          data: expect.objectContaining({ reminderMidAt: expect.any(Date) }),
        }),
      );
    });

    it('skips a member who already voted in the app', async () => {
      const start = new Date('2026-11-01T00:00:00Z');
      const end = new Date('2026-11-08T00:00:00Z');
      prisma.election.findMany.mockResolvedValue([
        {
          id: 'e1',
          title: 'Cameras?',
          startDate: start,
          endDate: end,
          community: { title: 'Building A' },
        },
      ]);
      prisma.voteInvite.findMany.mockResolvedValue([
        {
          id: 'i1',
          tokenHash: 'old',
          memberId: 'u1',
          reminderMidAt: null,
          reminderFinalAt: null,
          member: { name: 'Ana Test', email: 'ana@example.com' },
        },
      ]);
      prisma.voteReceipt.findMany.mockResolvedValue([{ voterId: 'u1' }]);

      await expect(
        service.sendReminders(new Date('2026-11-04T12:00:00Z')),
      ).resolves.toEqual({ sent: 0, failed: 0 });
      expect(mail.sendVoteReminder).not.toHaveBeenCalled();
    });

    it('puts the old link back when the email fails', async () => {
      const start = new Date('2026-11-01T00:00:00Z');
      const end = new Date('2026-11-08T00:00:00Z');
      prisma.election.findMany.mockResolvedValue([
        {
          id: 'e1',
          title: 'Cameras?',
          startDate: start,
          endDate: end,
          community: { title: 'Building A' },
        },
      ]);
      prisma.voteInvite.findMany.mockResolvedValue([
        {
          id: 'i1',
          tokenHash: 'old',
          memberId: 'u1',
          reminderMidAt: null,
          reminderFinalAt: null,
          member: { name: 'Ana Test', email: 'ana@example.com' },
        },
      ]);
      prisma.voteReceipt.findMany.mockResolvedValue([]);
      prisma.voteInvite.updateMany.mockResolvedValue({ count: 1 });
      mail.sendVoteReminder.mockRejectedValue(new Error('resend down'));

      await expect(
        service.sendReminders(new Date('2026-11-04T12:00:00Z')),
      ).resolves.toEqual({ sent: 0, failed: 1 });
      expect(prisma.voteInvite.updateMany).toHaveBeenLastCalledWith({
        where: { id: 'i1', tokenHash: expect.any(String), usedAt: null },
        data: {
          tokenHash: 'old',
          reminderMidAt: null,
          reminderFinalAt: null,
        },
      });
    });

    it('gives the link back when the vote is rejected', async () => {
      prisma.voteInvite.findUnique.mockResolvedValue(invite());
      prisma.voteInvite.updateMany.mockResolvedValue({ count: 1 });
      voteService.submitVote.mockRejectedValue(new Error('bad candidate'));

      await expect(service.castVote('t', { candidateId: 'zzz' })).rejects.toThrow(
        'bad candidate',
      );
      expect(prisma.voteInvite.update).toHaveBeenCalledWith({
        where: { id: 'i1' },
        data: { usedAt: null },
      });
    });
  });
});

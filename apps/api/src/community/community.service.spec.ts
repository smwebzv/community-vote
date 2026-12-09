import { Test, TestingModule } from '@nestjs/testing';
import { COMMUNITY_SEARCH_LIMIT, CommunityService } from './community.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { MailService } from 'src/mail/mail.service';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

describe('CommunityService', () => {
  let service: CommunityService;
  const prisma = {
    community: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
    communityMembers: { create: jest.fn(), findFirst: jest.fn() },
  };

  const mail = { notifyAdminsOfPendingMember: jest.fn() };

  beforeEach(async () => {
    jest.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CommunityService,
        { provide: PrismaService, useValue: prisma },
        { provide: MailService, useValue: mail },
      ],
    }).compile();
    service = module.get<CommunityService>(CommunityService);
  });

  it('creates a community and makes the creator an approved admin', async () => {
    prisma.community.create.mockResolvedValue({ id: 'c1', title: 'Home' });

    await service.createCommunity({ title: 'Home' } as any, 'u1');

    expect(prisma.communityMembers.create).toHaveBeenCalledWith({
      data: {
        communityId: 'c1',
        memberId: 'u1',
        memberRole: 'ADMIN',
        memberStatus: 'APPROVED',
      },
    });
  });

  describe('joinCommunity', () => {
    it('404s for an unknown community', async () => {
      prisma.community.findUnique.mockResolvedValue(null);
      await expect(service.joinCommunity('x', 'u1')).rejects.toThrow(
        'Community not found',
      );
    });

    it('refuses a second join', async () => {
      prisma.community.findUnique.mockResolvedValue({ id: 'c1' });
      prisma.communityMembers.findFirst.mockResolvedValue({ id: 'm1' });
      await expect(service.joinCommunity('c1', 'u1')).rejects.toThrow(
        'Already a member',
      );
    });

    it('joins as a voter waiting for approval', async () => {
      prisma.community.findUnique.mockResolvedValue({ id: 'c1' });
      prisma.communityMembers.findFirst.mockResolvedValue(null);
      prisma.communityMembers.create.mockResolvedValue({ id: 'm9' });

      await service.joinCommunity('c1', 'u1');

      expect(prisma.communityMembers.create).toHaveBeenCalledWith({
        data: { communityId: 'c1', memberId: 'u1', memberRole: 'VOTER' },
      });
      expect(mail.notifyAdminsOfPendingMember).toHaveBeenCalledWith('m9');
    });
  });
  describe('public search', () => {
    it.each(['', 'ab', '  ab  '])(
      'returns nothing for a search under 3 characters (%p)',
      async (search) => {
        await expect(service.searchCommunities(search)).resolves.toEqual([]);
        expect(prisma.community.findMany).not.toHaveBeenCalled();
      },
    );

    it('searches names case-insensitively, a few matches at most', async () => {
      prisma.community.findMany.mockResolvedValue([
        { id: 'c1', title: 'Maple Court' },
      ]);

      await expect(service.searchCommunities('  maple ')).resolves.toEqual([
        { id: 'c1', title: 'Maple Court' },
      ]);
      expect(prisma.community.findMany).toHaveBeenCalledWith({
        where: { title: { contains: 'maple', mode: 'insensitive' } },
        select: { id: true, title: true },
        orderBy: { title: 'asc' },
        take: COMMUNITY_SEARCH_LIMIT,
      });
    });

    it('returns the community of an invite link as a list of one', async () => {
      prisma.community.findUnique.mockResolvedValue({
        id: 'c1',
        title: 'Home',
      });
      await expect(service.getPublicCommunity('c1')).resolves.toEqual([
        { id: 'c1', title: 'Home' },
      ]);
      expect(prisma.community.findUnique).toHaveBeenCalledWith({
        where: { id: 'c1' },
        select: { id: true, title: true },
      });
    });

    it('returns an empty list for an unknown id', async () => {
      prisma.community.findUnique.mockResolvedValue(null);
      await expect(service.getPublicCommunity('nope')).resolves.toEqual([]);
    });
  });
});

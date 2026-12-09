import type { CommunitySearchMin } from '@community-vote/shared';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { VoterRole } from 'generated/prisma/enums';
import { VoterStatus } from 'generated/prisma/enums';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateCommunityDto } from './dto/community.create';
import { MailService } from 'src/mail/mail.service';

/** Characters a sign-up search needs before it returns anything. */
export const COMMUNITY_SEARCH_MIN: CommunitySearchMin = 3;
/** Most matches one search returns. */
export const COMMUNITY_SEARCH_LIMIT = 10;

@Injectable()
export class CommunityService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
  ) {}

  async getCommunityById(id: string) {
    const community = await this.prisma.community.findMany({
      where: {
        members: {
          some: {
            memberId: id,
            memberStatus: VoterStatus.APPROVED,
          },
        },
      },
      include: {
        members: {
          include: {
            member: true,
          },
        },
      },
    });

    if (!community) {
      throw new NotFoundException('Failed to found community');
    }
    const admins = community
      .filter((community) =>
        community.members.some(
          (m) => m.memberRole === 'ADMIN' && m.memberId === id,
        ),
      )
      .map((community) => ({ id: community.id, title: community.title }));

    const members = community
      .filter((community) =>
        community.members.some(
          (m) => m.memberRole === 'VOTER' && m.memberId === id,
        ),
      )
      .map((community) => ({ id: community.id, title: community.title }));

    return {
      admins,
      members,
    };
  }
  async isUserAdmin(communityId: string, id: string) {
    const member = await this.prisma.communityMembers.findFirst({
      where: {
        communityId: communityId,
        memberId: id,
        memberRole: VoterRole.ADMIN,
      },
    });
    return {
      isAdmin: member ? member : false,
    };
  }

  /**
   * Communities whose name contains `search`, for the sign-up form. Nothing
   * under COMMUNITY_SEARCH_MIN characters and at most COMMUNITY_SEARCH_LIMIT
   * matches, so nobody can list them all or count them.
   */
  async searchCommunities(search: string) {
    const query = search.trim().slice(0, 100);
    if (query.length < COMMUNITY_SEARCH_MIN) return [];
    return this.prisma.community.findMany({
      where: { title: { contains: query, mode: 'insensitive' } },
      select: { id: true, title: true },
      orderBy: { title: 'asc' },
      take: COMMUNITY_SEARCH_LIMIT,
    });
  }

  /** The one community an invite link names: a list of one, or empty. */
  async getPublicCommunity(id: string) {
    const community = await this.prisma.community.findUnique({
      where: { id },
      select: { id: true, title: true },
    });
    return community ? [community] : [];
  }

  async createCommunity(createCommunityDto: CreateCommunityDto, id: string) {
    const community = await this.prisma.community.create({
      data: {
        title: createCommunityDto.title!,
      },
    });

    // add me to community as admin
    await this.prisma.communityMembers.create({
      data: {
        communityId: community.id,
        memberId: id,
        memberRole: VoterRole.ADMIN,
        memberStatus: VoterStatus.APPROVED,
      },
    });
    return community;
  }

  async joinCommunity(communityId: string, id: string) {
    const community = await this.prisma.community.findUnique({
      where: { id: communityId },
    });
    if (!community) {
      throw new NotFoundException('Community not found');
    }
    const member = await this.prisma.communityMembers.findFirst({
      where: {
        communityId: communityId,
        memberId: id,
      },
    });
    if (member) {
      throw new BadRequestException('Already a member of this community');
    }

    const created = await this.prisma.communityMembers.create({
      data: {
        communityId: communityId,
        memberId: id,
        memberRole: VoterRole.VOTER,
      },
    });
    // New members start as PENDING: tell the admins. Never blocks joining.
    if (created?.id) void this.mail.notifyAdminsOfPendingMember(created.id);
    return { message: 'Joined community successfully' };
  }

  async getPendingCommunitiesByUserId(id: string) {
    const pendingCommunities = await this.prisma.communityMembers.findMany({
      where: {
        memberId: id,
        memberStatus: VoterStatus.PENDING,
      },
      include: {
        community: true,
      },
    });

    return pendingCommunities.map((community) => ({
      id: community.community?.id,
      title: community.community?.title,
    }));
    return pendingCommunities;
  }
}

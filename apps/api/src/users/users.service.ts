import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const LOCALES = ['en', 'el'] as const;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllVoters(communityId: string) {
     const community = await this.prisma.community.findUnique({
      where: { id: communityId },
    });

    if (!community) {
      throw new NotFoundException('Community not found');
    }

    const members = await this.prisma.communityMembers.findMany({
      where: {
        communityId,
        memberRole: 'VOTER',
      },
    });

    const users = await this.prisma.user.findMany({
      where: {
        id: {
          in: members.map(m => m.memberId),
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

      return members.map((member) => ({
      ...member,
      name: users.find((u) => u.id === member.memberId)?.name,
      email: users.find((u) => u.id === member.memberId)?.email,
    }));
  }

  /** The community's admins, so the members page can list them. */
  async findAdmins(communityId: string) {
    const rows = await this.prisma.communityMembers.findMany({
      where: { communityId, memberRole: 'ADMIN' },
      select: {
        id: true,
        memberId: true,
        member: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
    return rows.map((row) => ({
      id: row.id,
      memberId: row.memberId,
      name: row.member?.name ?? '',
      email: row.member?.email ?? '',
    }));
  }

  findOne(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, locale: true, createdAt: true },
    });
  }

  async updateLocale(userId: string, locale: string) {
    if (!LOCALES.includes(locale as (typeof LOCALES)[number])) {
      throw new BadRequestException('Unsupported locale');
    }
    return this.prisma.user.update({
      where: { id: userId },
      data: { locale },
      select: { id: true, locale: true },
    });
  }
}
import type { ApiErrorCode } from '@community-vote/shared';
import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { SupabaseService } from 'src/supabase/supabase.service';

const LIVE_SUBSCRIPTION = ['active', 'trialing', 'past_due', 'paused'];

@Injectable()
export class PrivacyService {
  private readonly logger = new Logger(PrivacyService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly supabase: SupabaseService,
  ) {}

  /**
   * Everything the app holds about one person (GDPR art. 15 / 20).
   * It says THAT they voted and when, never what they chose: the app does not
   * know that, by design.
   */
  async exportData(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        locale: true,
        packagePlan: true,
        createdAt: true,
      },
    });
    if (!user) throw new NotFoundException('Account not found');

    const [memberships, receipts, subscription, adminActions] =
      await Promise.all([
        this.prisma.communityMembers.findMany({
          where: { memberId: userId },
          select: {
            memberRole: true,
            memberStatus: true,
            createdAt: true,
            community: { select: { title: true } },
          },
        }),
        this.prisma.voteReceipt.findMany({
          where: { voterId: userId },
          select: {
            createdAt: true,
            election: { select: { title: true } },
          },
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.subscription.findUnique({
          where: { userId },
          select: {
            plan: true,
            interval: true,
            status: true,
            currentPeriodEnd: true,
            cancelAtPeriodEnd: true,
          },
        }),
        this.prisma.auditLog.findMany({
          where: { actorId: userId },
          select: { action: true, targetId: true, createdAt: true },
          orderBy: { createdAt: 'desc' },
          take: 1000,
        }),
      ]);

    return {
      exportedAt: new Date().toISOString(),
      account: user,
      communities: memberships.map((m) => ({
        community: m.community.title,
        role: m.memberRole,
        status: m.memberStatus,
        joinedAt: m.createdAt,
      })),
      votesCast: receipts.map((r) => ({
        election: r.election.title,
        votedAt: r.createdAt,
        // Deliberately absent: the choice. It is not stored against the person.
      })),
      subscription,
      adminActions,
    };
  }

  /**
   * Deletes the account and the personal data attached to it (GDPR art. 17).
   *
   * Kept on purpose: the anonymous ballots (so results never change), the
   * admin audit log (the actor id stays, the name goes with the account) and
   * Paddle's billing records (tax law).
   *
   * Refused while it would hurt someone else or cost money.
   */
  async deleteAccount(userId: string, confirmEmail: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true },
    });

    if (user) {
      if (user.email.toLowerCase() !== confirmEmail.trim().toLowerCase()) {
        throw new BadRequestException(
          'The email does not match this account.',
        );
      }
      await this.assertNothingBlocks(userId);

      await this.prisma.$transaction(async (tx) => {
        // The anonymous ballots stay; only the proof that this person voted goes.
        await tx.voteReceipt.deleteMany({ where: { voterId: userId } });
        await tx.communityMembers.deleteMany({ where: { memberId: userId } });
        // Cascades to Subscription and VoteInvite.
        await tx.user.delete({ where: { id: userId } });
      });
    }

    // Idempotent: if the profile is already gone, a retry still removes the login.
    const { error } = await this.supabase
      .getAdminClient()
      .auth.admin.deleteUser(userId);
    if (error && !/not.?found/i.test(error.message)) {
      this.logger.error(
        `Profile ${userId} deleted but the login could not be: ${error.message}`,
      );
      throw new BadGatewayException(
        'Your data was removed but signing out failed. Please try again.',
      );
    }
    return { deleted: true };
  }

  private async assertNothingBlocks(userId: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { userId },
      select: { status: true, cancelAtPeriodEnd: true },
    });
    if (
      subscription &&
      LIVE_SUBSCRIPTION.includes(subscription.status) &&
      !subscription.cancelAtPeriodEnd
    ) {
      throw new ConflictException({
        code: 'ACCOUNT_DELETE_SUBSCRIPTION' satisfies ApiErrorCode,
        message: 'Cancel your subscription first, then delete the account.',
      });
    }

    const adminOf = await this.prisma.communityMembers.findMany({
      where: { memberId: userId, memberRole: 'ADMIN' },
      select: { communityId: true, community: { select: { title: true } } },
    });
    for (const { communityId, community } of adminOf) {
      // Pending or rejected requests are not members anyone answers to.
      const others = await this.prisma.communityMembers.count({
        where: {
          communityId,
          memberId: { not: userId },
          memberStatus: 'APPROVED',
        },
      });
      if (others === 0) continue;
      const otherAdmins = await this.prisma.communityMembers.count({
        where: {
          communityId,
          memberId: { not: userId },
          memberRole: 'ADMIN',
        },
      });
      if (otherAdmins === 0) {
        throw new ConflictException({
          code: 'ACCOUNT_DELETE_SOLE_ADMIN' satisfies ApiErrorCode,
          message: `You are the only admin of "${community.title}". Make someone else an admin first.`,
          communityId,
          communityTitle: community.title,
        });
      }
    }
  }
}

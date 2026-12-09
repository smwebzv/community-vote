import type { ApiErrorCode } from '@community-vote/shared';
import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  ElectionStatus,
  PackagePlans,
  VoterRole,
  VoterStatus,
} from 'generated/prisma/enums';
import type { Prisma } from 'generated/prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { votePassFor } from './plans';

/**
 * What a plan covers. Members are unlimited on every plan: what is limited is
 * how many voters (approved members) a single vote may have, and on Free how
 * many votes may be scheduled or open at once. Keep in sync with the plan
 * cards on the pricing and billing pages.
 */
export const PLAN_LIMITS: Record<
  PackagePlans,
  { name: string; voters: number; activeElections: number | null }
> = {
  FREE: { name: 'Free', voters: 15, activeElections: 1 },
  PRO: { name: 'Pro', voters: 50, activeElections: null },
  BUSINESS: { name: 'Business', voters: 250, activeElections: null },
};

export const PlanLimitCodes = {
  /** The vote has more voters than the plan covers. */
  VOTERS: 'PLAN_LIMIT_VOTERS',
  /** Free: another vote is already scheduled or open. */
  ELECTIONS: 'PLAN_LIMIT_ELECTIONS',
  /** Approving one more member would overfill a scheduled or open vote. */
  RUNNING_VOTE: 'PLAN_LIMIT_RUNNING_VOTE',
} as const satisfies Record<string, ApiErrorCode>;

const OPEN_STATUSES = [ElectionStatus.LIVE, ElectionStatus.DRAFT];

/** What saving a vote needs from the admin's vote passes. */
export type VoteCover = {
  /** Unused pass to attach to the vote, when the plan does not cover it. */
  claim: string | null;
  /** Smaller pass the vote had, given back when it needs a bigger one. */
  release: string | null;
};

@Injectable()
export class PlanLimitsService {
  constructor(private readonly prisma: PrismaService) {}

  private async planOf(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { packagePlan: true },
    });
    return user?.packagePlan ?? PackagePlans.FREE;
  }

  private async adminCommunityIds(adminId: string) {
    const rows = await this.prisma.communityMembers.findMany({
      where: {
        memberId: adminId,
        memberRole: VoterRole.ADMIN,
        memberStatus: VoterStatus.APPROVED,
      },
      select: { communityId: true },
    });
    return rows.map((r) => r.communityId).filter(Boolean);
  }

  /** Everyone who can vote in this community: its approved members. */
  votersIn(communityId: string) {
    return this.prisma.communityMembers.count({
      where: { communityId, memberStatus: VoterStatus.APPROVED },
    });
  }

  /**
   * Voters a vote in this community may have without a pass: the biggest plan
   * among its admins. An admin's plan covers every community they run, so a
   * co-admin on Free is covered by a Pro admin of the same community.
   */
  async communityVoterCap(communityId: string) {
    const admins = await this.prisma.communityMembers.findMany({
      where: {
        communityId,
        memberRole: VoterRole.ADMIN,
        memberStatus: VoterStatus.APPROVED,
      },
      select: { member: { select: { packagePlan: true } } },
    });
    return Math.max(
      PLAN_LIMITS.FREE.voters,
      ...admins.map((a) => PLAN_LIMITS[a.member.packagePlan].voters),
    );
  }

  /**
   * Of these communities, the ones where some admin's plan has no limit on
   * votes at a time. That plan covers the community, like it does voters.
   */
  private async coveredCommunities(communityIds: string[]) {
    if (communityIds.length === 0) return new Set<string>();
    const unlimited = (Object.keys(PLAN_LIMITS) as PackagePlans[]).filter(
      (plan) => PLAN_LIMITS[plan].activeElections === null,
    );
    const rows = await this.prisma.communityMembers.findMany({
      where: {
        communityId: { in: communityIds },
        memberRole: VoterRole.ADMIN,
        memberStatus: VoterStatus.APPROVED,
        member: { packagePlan: { in: unlimited } },
      },
      select: { communityId: true },
    });
    return new Set(rows.map((r) => r.communityId));
  }

  /**
   * Free allows one scheduled or open vote at a time; paid-once votes don't
   * count. A community with a paid admin is covered by that admin's plan, so
   * a co-admin on Free is not held to it there, and that community's votes
   * don't use up the co-admin's own Free slot either.
   */
  private async hasFreeSlot(
    adminId: string,
    communityId: string,
    excludeElectionId?: string,
  ) {
    const limit = PLAN_LIMITS[await this.planOf(adminId)];
    if (limit.activeElections === null) return true;

    const ownCommunities = await this.adminCommunityIds(adminId);
    const covered = await this.coveredCommunities([
      ...new Set([...ownCommunities, communityId]),
    ]);
    if (covered.has(communityId)) return true;

    const communityIds = ownCommunities.filter((id) => !covered.has(id));
    const count = await this.prisma.election.count({
      where: {
        communityId: { in: communityIds },
        status: { in: OPEN_STATUSES },
        votePass: { is: null },
        ...(excludeElectionId ? { id: { not: excludeElectionId } } : {}),
      },
    });
    return count < limit.activeElections;
  }

  /**
   * Decides whether a vote may be scheduled or opened. Throws when the plan
   * does not cover it (too many voters, or Free with another vote running)
   * and the admin has no unused vote pass big enough; otherwise says which
   * pass to use up, if any. Votes are counted when saved: approving members
   * later is checked by assertCanApproveMember.
   */
  async checkVote(
    adminId: string,
    communityId: string,
    electionId?: string,
  ): Promise<VoteCover> {
    const [voters, cap, current] = await Promise.all([
      this.votersIn(communityId),
      this.communityVoterCap(communityId),
      electionId
        ? this.prisma.votePass.findUnique({
            where: { electionId },
            select: { id: true, voters: true },
          })
        : null,
    ]);

    // Paid for once already, and still big enough.
    if (current && current.voters >= voters) {
      return { claim: null, release: null };
    }
    if (
      voters <= cap &&
      (await this.hasFreeSlot(adminId, communityId, electionId))
    ) {
      return { claim: null, release: null };
    }

    const size = votePassFor(voters);
    if (size !== null) {
      const pass = await this.prisma.votePass.findFirst({
        where: {
          userId: adminId,
          electionId: null,
          revokedAt: null,
          voters: { gte: voters },
        },
        orderBy: [{ voters: 'asc' }, { createdAt: 'asc' }],
        select: { id: true },
      });
      if (pass) return { claim: pass.id, release: current?.id ?? null };
    }

    const plan = PLAN_LIMITS[await this.planOf(adminId)];
    if (voters > cap) {
      throw new ForbiddenException({
        code: PlanLimitCodes.VOTERS,
        plan: plan.name,
        voters,
        cap,
        votePass: size,
        message: `This vote has ${voters} voters and your plan covers votes with up to ${cap}. Pay once for this vote, or upgrade your plan.`,
      });
    }
    throw new ForbiddenException({
      code: PlanLimitCodes.ELECTIONS,
      plan: plan.name,
      activeElections: plan.activeElections,
      voters,
      votePass: size,
      message: `Your ${plan.name} plan allows ${plan.activeElections} vote at a time. Pay once for this vote, wait for the current one to finish, or upgrade your plan.`,
    });
  }

  /**
   * Attaches a pass to a vote, inside the caller's transaction. The smaller
   * pass it replaces goes back to unused first (a vote holds one pass).
   */
  async applyCover(
    tx: Prisma.TransactionClient,
    electionId: string,
    cover: VoteCover,
  ) {
    if (cover.release) {
      await tx.votePass.updateMany({
        where: { id: cover.release, electionId },
        data: { electionId: null, usedAt: null },
      });
    }
    if (cover.claim) {
      const { count } = await tx.votePass.updateMany({
        where: { id: cover.claim, electionId: null, revokedAt: null },
        data: { electionId, usedAt: new Date() },
      });
      // Two saves at once raced for the same pass: this one lost.
      if (count === 0) {
        throw new ConflictException(
          'That vote pass was just used for another vote. Please try again.',
        );
      }
    }
  }

  /**
   * Members are unlimited. What is checked: approving someone must not push
   * a scheduled or open vote past the voters it is covered for, or a vote
   * saved with 15 voters could end up with 200.
   */
  async assertCanApproveMember(communityId: string, membershipId: string) {
    const target = await this.prisma.communityMembers.findFirst({
      where: { id: membershipId, communityId },
    });
    if (!target) throw new NotFoundException('Member not found');
    if (target.memberStatus === VoterStatus.APPROVED) return target;
    if (target.memberRole === VoterRole.ADMIN) return target;

    const running = await this.prisma.election.findMany({
      where: { communityId, status: { in: OPEN_STATUSES } },
      select: { title: true, votePass: { select: { voters: true } } },
    });
    if (running.length === 0) return target;

    const [voters, cap] = await Promise.all([
      this.votersIn(communityId),
      this.communityVoterCap(communityId),
    ]);
    for (const election of running) {
      const covered = Math.max(cap, election.votePass?.voters ?? 0);
      if (voters + 1 > covered) {
        throw new ForbiddenException({
          code: PlanLimitCodes.RUNNING_VOTE,
          title: election.title,
          voters: covered,
          message: `"${election.title}" is set up for up to ${covered} voters and is full. Approve this member after it ends, or upgrade your plan.`,
        });
      }
    }
    return target;
  }

  /**
   * Distinct approved members across the admin's communities, the admin
   * excepted. Shown on the billing page; no longer a limit.
   */
  async seatMemberIds(adminId: string) {
    const communityIds = await this.adminCommunityIds(adminId);
    if (communityIds.length === 0) return new Set<string>();

    const rows = await this.prisma.communityMembers.findMany({
      where: {
        communityId: { in: communityIds },
        memberStatus: VoterStatus.APPROVED,
        memberId: { not: adminId },
      },
      select: { memberId: true },
    });
    return new Set(rows.map((r) => r.memberId));
  }

  async seatsUsed(adminId: string) {
    return (await this.seatMemberIds(adminId)).size;
  }
}

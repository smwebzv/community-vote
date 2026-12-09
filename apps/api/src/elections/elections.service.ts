import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ElectionStatus, VoterStatus } from 'generated/prisma/enums';
import { throwAppException } from 'src/common/exceptions/app-error';
import { PrismaService } from 'src/prisma/prisma.service';
import { ElectionErrors } from './constants/elections.errors';
import { VoteInvitesService } from 'src/vote-invites/vote-invites.service';
import { ResultsShareService } from './results-share.service';
import {
  closingSnapshot,
  turnoutByElection,
  turnoutForElection,
} from './turnout';
import { sealOpenTally } from './seal-tally';

// A vote row only says WHAT was chosen: it has no voter and no timestamp, so
// nothing loaded here can reveal who picked it.
const candidateInclude = {
  orderBy: { displayOrder: 'asc' as const },
  include: {
    votes: {
      select: {
        id: true,
        electionId: true,
        questionId: true,
        candidateId: true,
      },
    },
  },
};

const electionInclude = {
  questions: {
    orderBy: { displayOrder: 'asc' as const },
    include: { candidates: candidateInclude },
  },
  candidates: candidateInclude,
};

@Injectable()
export class ElectionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly voteInvites: VoteInvitesService,
    private readonly results: ResultsShareService,
  ) {}
  /** Only approved members may look at a community's elections. */
  private async requireApprovedMember(userId: string, communityId: string) {
    const membership = await this.prisma.communityMembers.findFirst({
      where: { memberId: userId, communityId },
    });
    if (!membership || membership.memberStatus !== VoterStatus.APPROVED) {
      throw new ForbiddenException('Not an approved member of this community');
    }
    return membership;
  }

  async findAll(communityId: string, userId: string) {
    await this.requireApprovedMember(userId, communityId);

    const elections = await this.prisma.election.findMany({
      where: {
        communityId: communityId,
      },
      include: electionInclude,
      orderBy: { startDate: 'desc' },
    });

    const electionIds = elections.map((election) => election.id);
    const [turnout, receipts] = await Promise.all([
      turnoutByElection(this.prisma, communityId, elections),
      // Which of these elections the caller already voted in (never what for).
      this.prisma.voteReceipt.findMany({
        where: { voterId: userId, electionId: { in: electionIds } },
        select: { electionId: true },
      }),
    ]);
    const voted = new Set(receipts.map((receipt) => receipt.electionId));

    // Open votes go out without their tally; turnout says how many voted.
    return elections.map((election) => ({
      ...sealOpenTally(election),
      hasVoted: voted.has(election.id),
      turnout: turnout.get(election.id),
    }));
  }

  async checkElections(): Promise<void> {
    const completedElections = await this.prisma.election.findMany({
      where: {
        endDate: { lt: new Date() },
        status: ElectionStatus.LIVE,
      },
    });

    const draftElections = await this.prisma.election.findMany({
      where: {
        startDate: { lte: new Date() },
        status: ElectionStatus.DRAFT,
      },
    });

    for (const election of completedElections) {
      // Votes are refused from the end date on, so that is when it ended.
      await this.prisma.election.update({
        where: { id: election.id },
        data: {
          status: ElectionStatus.CLOSED,
          ...(await closingSnapshot(
            this.prisma,
            election.communityId,
            election.endDate ?? new Date(),
          )),
        },
      });
      this.results.dispatchClosed(election.id);
    }

    for (const draftElection of draftElections) {
      await this.prisma.election.update({
        where: { id: draftElection.id },
        data: { status: ElectionStatus.LIVE },
      });
      // The vote just opened: tell every member.
      this.voteInvites.dispatchForElection(draftElection.id);
    }

    const awaitingResultsMail = await this.prisma.election.findMany({
      where: {
        status: ElectionStatus.CLOSED,
        resultsNotifiedAt: null,
      },
      select: { id: true },
    });
    for (const election of awaitingResultsMail) {
      this.results.dispatchClosed(election.id);
    }
  }

  async findOne(id: string, userId: string, communityId: string) {
    await this.requireApprovedMember(userId, communityId);

    const found = await this.prisma.election.findUnique({
      where: { id: id, communityId: communityId },
      include: electionInclude,
    });

    if (!found) {
      throwAppException(NotFoundException, ElectionErrors.ELECTION_NOT_FOUND);
    }

    const [receipt, turnout] = await Promise.all([
      this.prisma.voteReceipt.findUnique({
        where: { voterId_electionId: { voterId: userId, electionId: id } },
        select: { createdAt: true },
      }),
      turnoutForElection(this.prisma, communityId, found),
    ]);

    // Only THAT the member voted. What they chose is not stored against them,
    // so the app can no longer show it back to them either.
    return {
      ...sealOpenTally(found),
      hasVoted: Boolean(receipt),
      votedAt: receipt?.createdAt ?? null,
      turnout,
    };
  }
}

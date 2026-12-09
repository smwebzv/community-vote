import {
  ForbiddenException,
  BadRequestException,
  ConflictException,
  HttpException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { AddElectionDto } from './dto/election-create';
import { UpdateUserStatus } from './dto/user-status';
import { ElectionStatus, VoterRole, VoterStatus } from 'generated/prisma/enums';
import type { Prisma } from 'generated/prisma/client';
import { MailService } from 'src/mail/mail.service';
import { VoteInvitesService } from 'src/vote-invites/vote-invites.service';
import { ResultsShareService } from 'src/elections/results-share.service';
import { PlanLimitsService } from 'src/billing/plan-limits.service';
import { AuditService } from 'src/audit/audit.service';
import { scrubBallots } from 'src/vote/ballot-scrub';
import { prepareQuestions } from 'src/elections/ballot-questions';
import { closingSnapshot, turnoutForElection } from 'src/elections/turnout';
import {
  assertValidWindow,
  statusForDates,
} from 'src/elections/election-schedule';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_INVITES_PER_REQUEST = 10;
const INVITE_COOLDOWN_MS = 5 * 60 * 1000;

const inviteFail = (locale?: string | null) =>
  locale === 'el'
    ? {
        invalid: 'Μη έγκυρη διεύθυνση email',
        cooldown: 'Προσκλήθηκε πριν από λίγο',
        empty: 'Εισαγάγετε τουλάχιστον μία διεύθυνση email',
        tooMany: (n: number) =>
          `Μπορείτε να προσκαλέσετε έως ${n} άτομα κάθε φορά`,
        notConfigured: 'Το email δεν είναι ρυθμισμένο στον διακομιστή',
        sendFailed: 'Το email δεν στάλθηκε',
      }
    : {
        invalid: 'Not a valid email address',
        cooldown: 'Invited a moment ago',
        empty: 'Enter at least one email address',
        tooMany: (n: number) =>
          `You can invite up to ${n} people at once`,
        notConfigured: 'Email is not configured on the server',
        sendFailed: 'Could not send the email',
      };

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  /** `${communityId}:${email}` -> time of last invite. Stops accidental double sends. */
  private readonly recentInvites = new Map<string, number>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    private readonly voteInvites: VoteInvitesService,
    private readonly planLimits: PlanLimitsService,
    private readonly results: ResultsShareService,
    private readonly audit: AuditService,
  ) {}

  async inviteMembers(communityId: string, inviterId: string, raw: string) {
    const emails = [
      ...new Set(
        raw
          .split(/[\s,;]+/)
          .map((e) => e.trim().toLowerCase())
          .filter(Boolean),
      ),
    ];

    if (emails.length === 0) {
      throw new BadRequestException('Enter at least one email address');
    }
    if (emails.length > MAX_INVITES_PER_REQUEST) {
      throw new BadRequestException(
        `You can invite up to ${MAX_INVITES_PER_REQUEST} people at once`,
      );
    }

    const [community, inviter] = await Promise.all([
      this.prisma.community.findUnique({ where: { id: communityId } }),
      this.prisma.user.findUnique({
        where: { id: inviterId },
        select: { name: true, locale: true },
      }),
    ]);
    if (!community) {
      throw new NotFoundException('Community not found');
    }

    const sent: string[] = [];
    const failed: { email: string; reason: string }[] = [];
    const now = Date.now();
    const fail = inviteFail(inviter?.locale);

    for (const email of emails) {
      if (!EMAIL_RE.test(email)) {
        failed.push({ email, reason: fail.invalid });
        continue;
      }

      const key = `${communityId}:${email}`;
      const last = this.recentInvites.get(key);
      if (last && now - last < INVITE_COOLDOWN_MS) {
        failed.push({ email, reason: fail.cooldown });
        continue;
      }

      try {
        await this.mail.sendInvite({
          to: email,
          inviterName:
            inviter?.name ||
            (inviter?.locale === 'el' ? 'Ένας διαχειριστής' : 'An admin'),
          communityTitle: community.title,
          communityId,
          locale: inviter?.locale,
        });
        this.recentInvites.set(key, now);
        sent.push(email);
      } catch (error) {
        this.logger.error(
          `Could not send invite to ${email}: ${(error as Error).message}`,
        );
        failed.push({
          email,
          reason:
            (error as { status?: number }).status === 503
              ? fail.notConfigured
              : fail.sendFailed,
        });
      }
    }

    if (sent.length) {
      await this.audit.record({
        communityId,
        actorId: inviterId,
        action: 'members.invited',
        details: { count: sent.length },
      });
    }
    return { sent, failed };
  }

  async addElection(
    addElectionDto: AddElectionDto,
    communityId: string,
    adminId: string,
  ) {
    const start = new Date(addElectionDto.startDate!);
    const end = new Date(addElectionDto.endDate!);
    assertValidWindow(start, end);

    // The dates decide the status, never the client: a vote that starts
    // tomorrow stays DRAFT (nobody can vote) until the scheduler opens it.
    const status = statusForDates(start, end);

    // Closed-in-the-past elections are a record: no slot, no voters to cover.
    // Otherwise the plan must cover the vote, or an unused vote pass is used up.
    const cover =
      status !== ElectionStatus.CLOSED
        ? await this.planLimits.checkVote(adminId, communityId)
        : null;

    const questions = prepareQuestions(addElectionDto);
    // Dates already in the past: it ended at its end date.
    const closing =
      status === ElectionStatus.CLOSED
        ? await closingSnapshot(this.prisma, communityId, end)
        : {};
    const election = await this.prisma.$transaction(async (tx) => {
      const created = await tx.election.create({
        data: {
          title: addElectionDto.title!,
          description: addElectionDto.description?.trim() || null,
          status,
          startDate: start.toISOString(),
          endDate: end.toISOString(),
          communityId: communityId,
          ...closing,
        },
      });
      await this.writeQuestions(created.id, questions, tx);
      if (cover) await this.planLimits.applyCover(tx, created.id, cover);
      return created;
    });

    // Already open for voting: email every member their personal voting link.
    // (Scheduled votes get theirs when the scheduler opens them.)
    if (election.status === ElectionStatus.LIVE) {
      this.voteInvites.dispatchForElection(election.id);
    }
    await this.audit.record({
      communityId,
      actorId: adminId,
      action: 'election.created',
      targetId: election.id,
      details: { title: election.title, status: election.status },
    });
    return election;
  }

  async updateElection(
    updateElection: AddElectionDto,
    id: string,
    communityId: string,
    adminId: string,
  ) {
    const election = await this.prisma.election.findFirst({
      where: {
        id,
        communityId: communityId,
        status: ElectionStatus.DRAFT,
      },
    });

    if (!election) {
      throw new NotFoundException(
        'Election not found or is not in DRAFT status',
      );
    }
    const start = new Date(updateElection.startDate!);
    const end = new Date(updateElection.endDate!);
    assertValidWindow(start, end);
    const status = statusForDates(start, end);

    const cover =
      status !== ElectionStatus.CLOSED
        ? await this.planLimits.checkVote(adminId, communityId, id)
        : null;

    try {
      const questions = prepareQuestions(updateElection);
      const closing =
        status === ElectionStatus.CLOSED
          ? await closingSnapshot(this.prisma, communityId, end)
          : {};
      const updatedElection = await this.prisma.$transaction(async (tx) => {
        const updated = await tx.election.update({
          where: { id },
          data: {
            title: updateElection.title,
            description: updateElection.description?.trim() || null,
            status: status,
            startDate: start.toISOString(),
            endDate: end.toISOString(),
            ...closing,
          },
        });
        await tx.question.deleteMany({ where: { electionId: id } });
        await this.writeQuestions(id, questions, tx);
        if (cover) await this.planLimits.applyCover(tx, id, cover);
        return updated;
      });

      if (updatedElection.status === ElectionStatus.LIVE) {
        this.voteInvites.dispatchForElection(updatedElection.id);
      }

      await this.audit.record({
        communityId,
        actorId: adminId,
        action: 'election.updated',
        targetId: id,
        details: { title: updatedElection.title },
      });
      return updatedElection;
    } catch (error) {
      // Our own answers (bad ballot, pass race) keep their message.
      if (error instanceof HttpException) throw error;
      throw new BadRequestException('Failed to update election');
    }
  }

  private async writeQuestions(
    electionId: string,
    questions: ReturnType<typeof prepareQuestions>,
    db: Prisma.TransactionClient = this.prisma,
  ) {
    for (const [index, question] of questions.entries()) {
      await db.question.create({
        data: {
          electionId,
          title: question.title,
          displayOrder: index,
          candidates: {
            create: question.options.map((option, optionIndex) => ({
              electionId,
              name: option.name,
              shortBio: option.shortBio,
              whyElectMe: option.whyElectMe,
              photoUrl: option.photoUrl,
              displayOrder: optionIndex,
            })),
          },
        },
      });
    }
  }

  async getAllCommunityMembersByAdminId(adminId: string) {
    return this.planLimits.seatsUsed(adminId);
  }

  /**
   * Gives an approved member the same admin rights as the one asking. There
   * is no way back in the app, so the UI asks first. The new admin's own plan
   * applies to what they do (approving members, opening votes).
   */
  async promoteToAdmin(
    membershipId: string,
    communityId: string,
    adminId: string,
  ) {
    // Scoped to the community: an admin can't touch another community's rows.
    const member = await this.prisma.communityMembers.findFirst({
      where: { id: membershipId, communityId },
      select: { memberRole: true, memberStatus: true },
    });
    if (!member) {
      throw new NotFoundException('Member not found');
    }
    if (member.memberRole === VoterRole.ADMIN) {
      return { promoted: false };
    }
    if (member.memberStatus !== VoterStatus.APPROVED) {
      throw new ConflictException(
        'Approve this member before making them an admin.',
      );
    }

    await this.prisma.communityMembers.updateMany({
      where: { id: membershipId, communityId },
      data: { memberRole: VoterRole.ADMIN },
    });
    await this.audit.record({
      communityId,
      actorId: adminId,
      action: 'member.promoted',
      targetId: membershipId,
    });
    // Tell them; a failed email never undoes the promotion.
    void this.mail.notifyMemberPromoted(membershipId);
    return { promoted: true };
  }

  /**
   * Takes admin rights back: the admin becomes an approved member again.
   * Only another admin can do it, never on themselves, so a community always
   * keeps at least the admin who made the change.
   */
  async demoteAdmin(
    membershipId: string,
    communityId: string,
    adminId: string,
  ) {
    const member = await this.prisma.communityMembers.findFirst({
      where: { id: membershipId, communityId },
      select: { memberId: true, memberRole: true },
    });
    if (!member) {
      throw new NotFoundException('Member not found');
    }
    if (member.memberRole !== VoterRole.ADMIN) {
      return { demoted: false };
    }
    if (member.memberId === adminId) {
      throw new ConflictException({
        code: 'DEMOTE_SELF',
        message: 'You can’t remove your own admin rights.',
      });
    }

    await this.prisma.communityMembers.updateMany({
      where: { id: membershipId, communityId, memberRole: VoterRole.ADMIN },
      data: { memberRole: VoterRole.VOTER, memberStatus: VoterStatus.APPROVED },
    });
    await this.audit.record({
      communityId,
      actorId: adminId,
      action: 'member.demoted',
      targetId: membershipId,
    });
    return { demoted: true };
  }

  async updateStatus(
    UpdateUserStatus: UpdateUserStatus,
    communityId: string,
    adminId: string,
  ) {
    const userId = UpdateUserStatus.userId;
    const status = UpdateUserStatus.status as 'APPROVED' | 'REJECTED';

    if (!userId || !status) {
      throw new BadRequestException('Missing data');
    }

    // Scoped to the community: an admin can't touch another community's rows.
    // `before` also tells whether this is a real change (email only then).
    const before = await this.prisma.communityMembers.findFirst({
      where: { id: userId, communityId },
      select: { memberStatus: true, memberRole: true },
    });
    if (!before) {
      throw new NotFoundException('Member not found');
    }
    // Admin rows (including your own) are not up for approval. Rejecting
    // one used to hide the admin from the plan-limit counts, which only
    // look at APPROVED admins, and turned a FREE plan into an unlimited one.
    if (before.memberRole === VoterRole.ADMIN) {
      throw new ForbiddenException(
        'Admin memberships cannot be approved or rejected',
      );
    }

    if (status === 'APPROVED') {
      await this.planLimits.assertCanApproveMember(communityId, userId);
    }

    // Scoped to the community so an admin can't touch another community's members.
    const { count } = await this.prisma.communityMembers.updateMany({
      where: { id: userId, communityId },
      data: { memberStatus: status },
    });
    if (count === 0) {
      throw new NotFoundException('Member not found');
    }

    if (status === 'APPROVED' && before.memberStatus !== 'APPROVED') {
      void this.mail.notifyMemberApproved(userId);
    }

    await this.audit.record({
      communityId,
      actorId: adminId,
      action: status === 'APPROVED' ? 'member.approved' : 'member.rejected',
      targetId: userId,
      details: { from: before.memberStatus },
    });
  }
  async getElectionResults(id: string, communityId: string) {
    // Scoped to the admin's community: RolesGuard only proved they admin
    // :communityId, not that the election belongs to it.
    const election = await this.prisma.election.findFirst({
      where: { id, communityId },
      // Counts only. Vote rows carry no voter, so they cannot say who chose what.
      include: {
        questions: {
          orderBy: { displayOrder: 'asc' },
          include: { candidates: { include: { votes: true } } },
        },
        candidates: { include: { votes: true } },
      },
    });

    if (!election) {
      throw new NotFoundException(`Election does not exist.`);
    }
    // Sealed until voting closes, for admins too.
    if (election.status !== ElectionStatus.CLOSED) {
      throw new ConflictException('Results are sealed until voting closes.');
    }

    const format = (
      options: { id: string; name: string; votes: unknown[] }[],
    ) => {
      const ballots = options.reduce(
        (sum, option) => sum + option.votes.length,
        0,
      );
      return {
        totalVotes: ballots,
        candidates: [...options]
          .map((option) => ({
            id: option.id,
            name: option.name,
            voteCount: option.votes.length,
            percentage:
              ballots > 0
                ? parseFloat(
                    ((option.votes.length / ballots) * 100).toFixed(2),
                  )
                : 0,
          }))
          .sort((a, b) => b.voteCount - a.voteCount),
      };
    };

    const questions = (
      election.questions.length
        ? election.questions
        : [
            {
              id: election.id,
              title: election.title,
              candidates: election.candidates,
            },
          ]
    ).map((question) => ({
      id: question.id,
      title: question.title,
      ...format(question.candidates),
    }));

    const turnout = election.communityId
      ? await turnoutForElection(this.prisma, election.communityId, election)
      : undefined;

    return {
      electionId: election.id,
      title: election.title,
      totalVotes: questions[0]?.totalVotes ?? 0,
      questions,
      turnout,
      candidates:
        questions.length === 1
          ? questions[0].candidates
          : questions.flatMap((question) => question.candidates),
    };
  }

  /**
   * Who has voted and when. Deliberately NOT which option they picked: the
   * ballot is secret, so no admin screen or API may link a person to a choice.
   */
  async getAllElectionsWithVotes(communityId: string) {
    const elections = await this.prisma.election.findMany({
      where: {
        communityId: communityId,
      },
      select: {
        id: true,
        title: true,
        voteReceipts: {
          select: {
            voterId: true,
            createdAt: true,
            voter: { select: { name: true } },
          },
        },
      },
    });

    const result = elections
      .flatMap((election) =>
        election.voteReceipts.map((receipt) => ({
          electionId: election.id,
          title: election.title,
          voterId: receipt.voterId,
          voterName: receipt.voter.name,
          votedAt: receipt.createdAt,
        })),
      )
      .sort((a, b) => b.votedAt.getTime() - a.votedAt.getTime());
    return result;
  }

  /**
   * Everything a board needs to file the outcome of a closed vote: the
   * counts, turnout against the members who could vote when it ended, the
   * dates, and who created, edited and closed it. Totals only, like the
   * results: nothing here can say how anyone voted.
   */
  async getElectionRecord(id: string, communityId: string) {
    const election = await this.prisma.election.findFirst({
      where: { id, communityId },
      select: {
        id: true,
        title: true,
        description: true,
        status: true,
        startDate: true,
        endDate: true,
        createdAt: true,
        closedAt: true,
        eligibleAtClose: true,
        resultsToken: true,
        community: { select: { title: true } },
      },
    });
    if (!election) {
      throw new NotFoundException(`Election does not exist.`);
    }
    if (election.status !== ElectionStatus.CLOSED) {
      throw new ConflictException(
        'The record is available once voting has closed.',
      );
    }

    const [results, events] = await Promise.all([
      this.getElectionResults(id, communityId),
      this.audit.forTarget(communityId, id),
    ]);

    return {
      community: { id: communityId, title: election.community?.title ?? '' },
      election: {
        id: election.id,
        title: election.title,
        description: election.description,
        startDate: election.startDate,
        endDate: election.endDate,
        createdAt: election.createdAt,
        closedAt: election.closedAt,
      },
      questions: results.questions,
      turnout: results.turnout,
      /** False for votes closed before the member count was kept. */
      eligibleAtClose: election.eligibleAtClose !== null,
      resultsToken: election.resultsToken,
      events,
      generatedAt: new Date(),
    };
  }

  async closeElection(
    electionId: string,
    communityId: string,
    adminId?: string,
  ) {
    const election = await this.prisma.election.findUnique({
      where: { id: electionId, communityId: communityId },
    });
    if (!election) {
      throw new NotFoundException(`Election does not exist.`);
    }
    await this.prisma.election.update({
      where: { id: electionId },
      data: {
        status: ElectionStatus.CLOSED,
        // Closing twice must not move the recorded end or member count.
        ...(election.status === ElectionStatus.CLOSED && election.closedAt
          ? {}
          : await closingSnapshot(this.prisma, communityId, new Date())),
      },
    });
    // The final ballots are detached from their receipts right away.
    await scrubBallots(this.prisma, electionId);
    this.results.dispatchClosed(electionId);
    if (adminId) {
      await this.audit.record({
        communityId,
        actorId: adminId,
        action: 'election.closed',
        targetId: electionId,
        details: { title: election.title },
      });
    }
    return { message: 'Election closed successfully' };
  }
}

import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { ElectionStatus, VoterStatus } from 'generated/prisma/enums';
import { MailService } from 'src/mail/mail.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { turnoutForElection } from './turnout';

const BATCH_SIZE = 5;

type CountedOption = { id: string; name: string; votes: unknown[] };

@Injectable()
export class ResultsShareService {
  private readonly logger = new Logger(ResultsShareService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
  ) {}

  /** Safe to call from a request or the status cron. */
  dispatchClosed(electionId: string): void {
    void this.announceClosed(electionId).catch((error: Error) =>
      this.logger.error(
        `Results email for election ${electionId} failed: ${error.message}`,
      ),
    );
  }

  /**
   * Makes a public token if the vote is closed and one is missing.
   * Already-closed rows from before this feature keep the token the
   * migration wrote.
   */
  async ensureToken(electionId: string): Promise<string | null> {
    const election = await this.prisma.election.findUnique({
      where: { id: electionId },
      select: { id: true, status: true, resultsToken: true },
    });
    if (!election || election.status !== ElectionStatus.CLOSED) {
      return election?.resultsToken ?? null;
    }
    if (election.resultsToken) return election.resultsToken;

    const token = randomBytes(24).toString('base64url');
    const claimed = await this.prisma.election.updateMany({
      where: { id: electionId, resultsToken: null },
      data: { resultsToken: token },
    });
    if (claimed.count === 1) return token;

    const again = await this.prisma.election.findUnique({
      where: { id: electionId },
      select: { resultsToken: true },
    });
    return again?.resultsToken ?? null;
  }

  /**
   * Emails every approved member the public results link, once.
   * If mail is not set up, the stamp stays empty so the next minute retries.
   */
  async announceClosed(electionId: string) {
    const token = await this.ensureToken(electionId);
    if (!token) return { sent: 0, failed: 0 };

    const election = await this.prisma.election.findUnique({
      where: { id: electionId },
      include: { community: { select: { id: true, title: true } } },
    });
    if (
      !election ||
      election.status !== ElectionStatus.CLOSED ||
      election.resultsNotifiedAt ||
      !election.communityId
    ) {
      return { sent: 0, failed: 0 };
    }

    if (!this.mail.canSend) {
      this.logger.warn(
        `Results email for ${electionId} waiting: mail is not configured`,
      );
      return { sent: 0, failed: 0 };
    }

    const claimed = await this.prisma.election.updateMany({
      where: {
        id: electionId,
        status: ElectionStatus.CLOSED,
        resultsNotifiedAt: null,
      },
      data: { resultsNotifiedAt: new Date() },
    });
    if (claimed.count !== 1) return { sent: 0, failed: 0 };

    const members = await this.prisma.communityMembers.findMany({
      where: {
        communityId: election.communityId,
        memberStatus: VoterStatus.APPROVED,
      },
      include: { member: { select: { name: true, email: true } } },
    });
    const recipients = [
      ...new Map(
        members
          .filter((row) => row.member?.email)
          .map((row) => [row.member.email, row.member]),
      ).values(),
    ];

    let sent = 0;
    let failed = 0;
    const communityTitle = election.community?.title ?? 'your community';

    for (let i = 0; i < recipients.length; i += BATCH_SIZE) {
      const batch = recipients.slice(i, i + BATCH_SIZE);
      const results = await Promise.all(
        batch.map(async (member) => {
          try {
            await this.mail.sendVoteResults({
              to: member.email,
              voterName: member.name,
              communityTitle,
              electionTitle: election.title,
              token,
            });
            return true;
          } catch (error) {
            this.logger.error(
              `Could not email results to ${member.email}: ${(error as Error).message}`,
            );
            return false;
          }
        }),
      );
      sent += results.filter(Boolean).length;
      failed += results.filter((ok) => !ok).length;
    }

    this.logger.log(
      `Election ${electionId}: ${sent} results emails sent, ${failed} failed`,
    );
    return { sent, failed };
  }

  /** Public page payload. Counts only: never who voted. */
  async getByToken(token: string) {
    const election = await this.prisma.election.findUnique({
      where: { resultsToken: token },
      include: {
        community: { select: { title: true } },
        questions: {
          orderBy: { displayOrder: 'asc' },
          include: { candidates: { include: { votes: true } } },
        },
        candidates: { include: { votes: true } },
      },
    });

    if (!election || election.status !== ElectionStatus.CLOSED) {
      throw new NotFoundException('Results not found');
    }

    const groups = election.questions.length
      ? election.questions
      : [
          {
            id: election.id,
            title: election.title,
            candidates: election.candidates,
          },
        ];

    const questions = groups.map((question) => ({
      id: question.id,
      title: question.title,
      ...this.format(question.candidates),
    }));

    const turnout = election.communityId
      ? await turnoutForElection(this.prisma, election.communityId, election)
      : undefined;

    return {
      title: election.title,
      description: election.description,
      communityTitle: election.community?.title ?? '',
      endDate: election.endDate,
      totalVotes: questions[0]?.totalVotes ?? 0,
      turnout,
      questions,
    };
  }

  private format(options: CountedOption[]) {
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
              ? parseFloat(((option.votes.length / ballots) * 100).toFixed(2))
              : 0,
        }))
        .sort((a, b) => b.voteCount - a.voteCount),
    };
  }
}

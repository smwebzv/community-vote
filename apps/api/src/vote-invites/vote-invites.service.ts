import {
  ConflictException,
  GoneException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import type { InviteState } from '@community-vote/shared';
import { createHash, randomBytes } from 'crypto';
import { ElectionStatus, VoterStatus } from 'generated/prisma/enums';
import { MailService } from 'src/mail/mail.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { VoteService } from 'src/vote/vote.service';
import { CastInviteVoteDto } from './dto/cast-invite-vote.dto';
import { dueReminder, ReminderKind } from './vote-reminder';

/** How many emails go out at the same time. Keeps Gmail and the server calm. */
const BATCH_SIZE = 5;

const hashToken = (token: string) =>
  createHash('sha256').update(token).digest('hex');

export type { InviteState };

@Injectable()
export class VoteInvitesService {
  private readonly logger = new Logger(VoteInvitesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    private readonly voteService: VoteService,
  ) {}

  // ------------------------------------------------------------- sending ---

  /** Fire-and-forget wrapper, safe to call from request handlers and cron. */
  dispatchForElection(electionId: string): void {
    void this.sendForElection(electionId).catch((error: Error) =>
      this.logger.error(
        `Vote invites for election ${electionId} failed: ${error.message}`,
      ),
    );
  }

  /**
   * Emails every approved member a personal voting link. Idempotent: members
   * that already got a link (or already voted) are skipped, so it is safe to
   * call it again for the same election.
   */
  async sendForElection(electionId: string) {
    const election = await this.prisma.election.findUnique({
      where: { id: electionId },
      include: { community: true },
    });

    if (
      !election ||
      election.status !== ElectionStatus.LIVE ||
      !election.communityId ||
      !election.endDate
    ) {
      return { sent: 0, failed: 0 };
    }

    const [members, invited, voted] = await Promise.all([
      this.prisma.communityMembers.findMany({
        where: {
          communityId: election.communityId,
          memberStatus: VoterStatus.APPROVED,
        },
        include: { member: { select: { id: true, name: true, email: true } } },
      }),
      this.prisma.voteInvite.findMany({
        where: { electionId },
        select: { memberId: true },
      }),
      this.prisma.voteReceipt.findMany({
        where: { electionId },
        select: { voterId: true },
      }),
    ]);

    const skip = new Set([
      ...invited.map((i) => i.memberId),
      ...voted.map((v) => v.voterId),
    ]);

    const recipients = [
      ...new Map(
        members
          .filter((m) => m.member?.email && !skip.has(m.memberId))
          .map((m) => [m.memberId, m.member]),
      ).values(),
    ];

    let sent = 0;
    let failed = 0;

    for (let i = 0; i < recipients.length; i += BATCH_SIZE) {
      const batch = recipients.slice(i, i + BATCH_SIZE);
      const results = await Promise.all(
        batch.map((member) =>
          this.sendOne(
            {
              id: election.id,
              title: election.title,
              description: election.description,
              endDate: election.endDate!,
              communityTitle: election.community?.title ?? 'your community',
            },
            member,
          ),
        ),
      );
      sent += results.filter(Boolean).length;
      failed += results.filter((ok) => !ok).length;
    }

    this.logger.log(
      `Election ${electionId}: ${sent} vote invites sent, ${failed} failed`,
    );
    return { sent, failed };
  }

  private async sendOne(
    election: {
      id: string;
      title: string;
      description: string | null;
      endDate: Date;
      communityTitle: string;
    },
    member: { id: string; name: string; email: string },
  ): Promise<boolean> {
    const token = randomBytes(32).toString('base64url');
    const tokenHash = hashToken(token);

    try {
      await this.prisma.voteInvite.create({
        data: {
          tokenHash,
          electionId: election.id,
          memberId: member.id,
          expiresAt: election.endDate,
        },
      });
    } catch {
      // Unique (election, member): another run already invited this person.
      return true;
    }

    try {
      await this.mail.sendVoteInvite({
        to: member.email,
        voterName: member.name,
        communityTitle: election.communityTitle,
        electionTitle: election.title,
        description: election.description,
        endsAt: election.endDate,
        token,
      });
      return true;
    } catch (error) {
      // Drop the unusable link so a later run can try this person again.
      await this.prisma.voteInvite
        .deleteMany({ where: { tokenHash } })
        .catch(() => undefined);
      this.logger.warn(
        `Could not email vote invite to ${member.email}: ${(error as Error).message}`,
      );
      return false;
    }
  }

  // --------------------------------------------------------- reminders ---

  /**
   * Emails approved members who still have not voted. One note at the halfway
   * point, and another 24 hours before the end when the vote is long enough
   * for those to be different moments. Each note carries a new link; the
   * previous one stops working.
   */
  async sendReminders(now = new Date()) {
    const elections = await this.prisma.election.findMany({
      where: {
        status: ElectionStatus.LIVE,
        startDate: { not: null, lte: now },
        endDate: { gt: now },
      },
      include: { community: { select: { title: true } } },
    });

    let sent = 0;
    let failed = 0;

    for (const election of elections) {
      if (!election.startDate || !election.endDate) continue;
      const kind = dueReminder(election.startDate, election.endDate, now);
      if (!kind) continue;

      const result = await this.remindElection(
        {
          id: election.id,
          title: election.title,
          endDate: election.endDate,
          communityTitle: election.community?.title ?? 'your community',
        },
        kind,
        now,
      );
      sent += result.sent;
      failed += result.failed;
    }

    if (sent || failed) {
      this.logger.log(`Vote reminders: ${sent} sent, ${failed} failed`);
    }
    return { sent, failed };
  }

  private async remindElection(
    election: {
      id: string;
      title: string;
      endDate: Date;
      communityTitle: string;
    },
    kind: ReminderKind,
    now: Date,
  ) {
    const [invites, votes] = await Promise.all([
      this.prisma.voteInvite.findMany({
        where: {
          electionId: election.id,
          usedAt: null,
          expiresAt: { gt: now },
          ...(kind === 'mid'
            ? { reminderMidAt: null }
            : { reminderFinalAt: null }),
        },
        include: {
          member: { select: { name: true, email: true } },
        },
      }),
      this.prisma.voteReceipt.findMany({
        where: { electionId: election.id },
        select: { voterId: true },
      }),
    ]);

    const voted = new Set(votes.map((receipt) => receipt.voterId));
    const pending = invites.filter(
      (invite) => invite.member?.email && !voted.has(invite.memberId),
    );

    let sent = 0;
    let failed = 0;

    for (let i = 0; i < pending.length; i += BATCH_SIZE) {
      const batch = pending.slice(i, i + BATCH_SIZE);
      const results = await Promise.all(
        batch.map((invite) => this.remindOne(election, invite, kind, now)),
      );
      sent += results.filter(Boolean).length;
      failed += results.filter((ok) => !ok).length;
    }

    return { sent, failed };
  }

  private async remindOne(
    election: {
      id: string;
      title: string;
      endDate: Date;
      communityTitle: string;
    },
    invite: {
      id: string;
      tokenHash: string;
      memberId: string;
      reminderMidAt: Date | null;
      reminderFinalAt: Date | null;
      member: { name: string; email: string };
    },
    kind: ReminderKind,
    now: Date,
  ): Promise<boolean> {
    const token = randomBytes(32).toString('base64url');
    const tokenHash = hashToken(token);
    const stamp =
      kind === 'final'
        ? { reminderFinalAt: now, reminderMidAt: invite.reminderMidAt ?? now }
        : { reminderMidAt: now };

    const claimed = await this.prisma.voteInvite.updateMany({
      where: { id: invite.id, usedAt: null, tokenHash: invite.tokenHash },
      data: { tokenHash, ...stamp },
    });
    if (claimed.count === 0) return true;

    try {
      await this.mail.sendVoteReminder({
        to: invite.member.email,
        voterName: invite.member.name,
        communityTitle: election.communityTitle,
        electionTitle: election.title,
        endsAt: election.endDate,
        token,
        lastDay: election.endDate.getTime() - now.getTime() <= 24 * 60 * 60 * 1000,
      });
      return true;
    } catch (error) {
      await this.prisma.voteInvite
        .updateMany({
          where: { id: invite.id, tokenHash, usedAt: null },
          data: {
            tokenHash: invite.tokenHash,
            reminderMidAt: invite.reminderMidAt,
            reminderFinalAt: invite.reminderFinalAt,
          },
        })
        .catch(() => undefined);
      this.logger.warn(
        `Could not email vote reminder to ${invite.member.email}: ${(error as Error).message}`,
      );
      return false;
    }
  }

  // ------------------------------------------------------- public access ---

  /** What the link page needs. Never exposes anything for a bad token. */
  async getByToken(token: string) {
    const invite = await this.findInvite(token);
    if (!invite) return { state: 'invalid' as InviteState };

    const { election, member } = invite;
    const base = {
      voterName: member.name,
      communityTitle: election.community?.title ?? '',
      election: {
        title: election.title,
        description: election.description,
        startDate: election.startDate,
        endDate: election.endDate,
      },
    };

    const alreadyVoted =
      invite.usedAt ??
      (await this.prisma.voteReceipt.findUnique({
        where: {
          voterId_electionId: {
            voterId: invite.memberId,
            electionId: election.id,
          },
        },
        select: { id: true },
      }));
    if (alreadyVoted) return { state: 'voted' as InviteState, ...base };

    const now = new Date();
    if (
      invite.expiresAt <= now ||
      election.status === ElectionStatus.CLOSED ||
      (election.endDate && election.endDate <= now)
    ) {
      return { state: 'expired' as InviteState, ...base };
    }

    if (
      election.status !== ElectionStatus.LIVE ||
      (election.startDate && election.startDate > now)
    ) {
      return { state: 'not_started' as InviteState, ...base };
    }

    return {
      state: 'ready' as InviteState,
      ...base,
      questions: (election.questions ?? []).map((question) => ({
        id: question.id,
        title: question.title,
        candidates: question.candidates.map((c) => ({
          id: c.id,
          name: c.name,
          shortBio: c.shortBio,
          whyElectMe: c.whyElectMe,
          photoUrl: c.photoUrl,
        })),
      })),
      candidates: election.candidates.map((c) => ({
        id: c.id,
        name: c.name,
        shortBio: c.shortBio,
        whyElectMe: c.whyElectMe,
        photoUrl: c.photoUrl,
      })),
    };
  }

  /** Casts the whole ballot and burns the link. */
  async castVote(token: string, choice: CastInviteVoteDto) {
    const invite = await this.findInvite(token);
    if (!invite) {
      throw new NotFoundException('This voting link is not valid');
    }

    // Atomically claim the link: only one request can ever pass this line.
    const claimed = await this.prisma.voteInvite.updateMany({
      where: { id: invite.id, usedAt: null, expiresAt: { gt: new Date() } },
      data: { usedAt: new Date() },
    });

    if (claimed.count === 0) {
      if (invite.usedAt) {
        throw new ConflictException('You have already voted');
      }
      throw new GoneException('This voting link has expired');
    }

    try {
      await this.voteService.submitVote(
        {
          electionId: invite.electionId,
          candidateId: choice.candidateId,
          answers: choice.answers,
          communityId: invite.election.communityId!,
        },
        invite.memberId,
      );
    } catch (error) {
      // The vote was rejected, so give the link back and let them retry.
      await this.prisma.voteInvite.update({
        where: { id: invite.id },
        data: { usedAt: null },
      });
      throw error;
    }

    return { state: 'voted' as InviteState };
  }

  private findInvite(token: string) {
    if (!token || token.length > 128) return null;
    return this.prisma.voteInvite.findUnique({
      where: { tokenHash: hashToken(token) },
      include: {
        member: { select: { name: true } },
        election: {
          include: {
            community: { select: { title: true } },
            questions: {
              orderBy: { displayOrder: 'asc' },
              include: { candidates: { orderBy: { displayOrder: 'asc' } } },
            },
            candidates: { orderBy: { displayOrder: 'asc' } },
          },
        },
      },
    });
  }
}

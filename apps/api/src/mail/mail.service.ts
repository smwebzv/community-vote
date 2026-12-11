import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { VoterRole, VoterStatus } from 'generated/prisma/enums';
import { PrismaService } from 'src/prisma/prisma.service';
import { getAppUrl } from './app-url';
import {
  confirmEmail,
  confirmReminderEmail,
  emailConfirmedEmail,
  inviteEmail,
  memberApprovedEmail,
  memberPromotedEmail,
  newUserEmail,
  passwordResetEmail,
  pendingMemberEmail,
  supportMessageEmail,
  voteInviteEmail,
  voteReminderEmail,
  voteResultsEmail,
} from './mail.templates';
import { parseMailLocale, type MailLocale } from './mail-copy';

type SupportAlertInfo = {
  name: string;
  email: string;
  locale?: string | null;
  communityTitle?: string | null;
  joinedCommunityTitle?: string | null;
  google?: boolean;
};

export { getAppUrl };

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(
    private readonly mailerService: MailerService,
    private readonly prisma: PrismaService,
  ) {}

  private get configured() {
    return Boolean(
      process.env.RESEND_API_KEY ||
        (process.env.MAIL_USER && process.env.MAIL_PASS),
    );
  }

  /** True when a results or invite email can actually leave the server. */
  get canSend() {
    return this.configured;
  }

  private get fromAddress() {
    return (
      process.env.MAIL_FROM ||
      `Community Vote <${process.env.MAIL_USER ?? 'no-reply@localhost'}>`
    );
  }

  /** Sign-up / confirmed-email alerts. Override with ADMIN_NOTIFY_EMAIL. */
  private get supportInbox() {
    return (
      process.env.ADMIN_NOTIFY_EMAIL?.trim() || 'support@communityvote.app'
    );
  }

  /**
   * Sends through Resend (HTTPS API) when RESEND_API_KEY is set,
   * otherwise falls back to SMTP (MAIL_* variables).
   */
  async sendEmail(options: {
    to: string;
    subject: string;
    html: string;
    text?: string;
    /** Where "Reply" goes, instead of MAIL_REPLY_TO. */
    replyTo?: string;
  }) {
    if (process.env.RESEND_API_KEY) {
      await this.sendWithResend(options);
      return;
    }
    await this.mailerService.sendMail(options);
  }

  private async sendWithResend(options: {
    to: string;
    subject: string;
    html: string;
    text?: string;
    replyTo?: string;
  }) {
    const replyTo = options.replyTo ?? process.env.MAIL_REPLY_TO?.trim();

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: this.fromAddress,
        to: [options.to],
        subject: options.subject,
        html: options.html,
        text: options.text,
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
      signal: AbortSignal.timeout(15_000),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`Resend ${res.status}: ${body.slice(0, 300)}`);
    }
  }

  private async localeFor(
    email: string,
    fallback?: string | null,
  ): Promise<MailLocale> {
    const user = await this.prisma.user.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
      select: { locale: true },
    });
    if (user?.locale) return parseMailLocale(user.locale);
    return parseMailLocale(fallback);
  }

  /** Invitation to join a community. Throws if it could not be sent. */
  async sendInvite(params: {
    to: string;
    inviterName: string;
    communityTitle: string;
    communityId: string;
    locale?: string | null;
  }) {
    if (!this.configured) {
      throw new ServiceUnavailableException('Email is not configured');
    }

    const locale = await this.localeFor(params.to, params.locale);
    const mail = inviteEmail({
      inviterName: params.inviterName,
      communityTitle: params.communityTitle,
      link: `${getAppUrl()}/invite/${params.communityId}`,
      locale,
    });

    await this.sendEmail({ to: params.to, ...mail });
  }

  /** "Confirm your email" after sign-up. Throws on failure. */
  async sendConfirmEmail(params: {
    to: string;
    name: string;
    tokenHash: string;
    type: 'signup' | 'magiclink';
    locale?: string | null;
  }) {
    if (!this.configured) {
      throw new ServiceUnavailableException('Email is not configured');
    }

    const link = `${getAppUrl()}/confirm-email?token=${encodeURIComponent(params.tokenHash)}&type=${params.type}`;
    const locale = await this.localeFor(params.to, params.locale);
    const mail = confirmEmail({ name: params.name, link, locale });

    await this.sendEmail({ to: params.to, ...mail });
  }

  /** One-time check-in for an account that never confirmed. Throws on failure. */
  async sendConfirmReminderEmail(params: {
    to: string;
    name: string;
    tokenHash: string;
    locale?: string | null;
  }) {
    if (!this.configured) {
      throw new ServiceUnavailableException('Email is not configured');
    }

    const link = `${getAppUrl()}/confirm-email?token=${encodeURIComponent(params.tokenHash)}&type=magiclink`;
    const locale = await this.localeFor(params.to, params.locale);
    const mail = confirmReminderEmail({
      name: params.name,
      link,
      locale,
      supportEmail: 'support@communityvote.app',
    });

    await this.sendEmail({ to: params.to, ...mail });
  }

  /** "Choose a new password" with a one-time recovery link. Throws on failure. */
  async sendPasswordResetEmail(params: {
    to: string;
    name: string;
    tokenHash: string;
    locale?: string | null;
  }) {
    if (!this.configured) {
      throw new ServiceUnavailableException('Email is not configured');
    }

    const link = `${getAppUrl()}/reset-password?token=${encodeURIComponent(params.tokenHash)}`;
    const locale = await this.localeFor(params.to, params.locale);
    const mail = passwordResetEmail({ name: params.name, link, locale });

    await this.sendEmail({ to: params.to, ...mail });
  }

  /** "Your vote is open" email with a personal one-time voting link. Throws on failure. */
  async sendVoteInvite(params: {
    to: string;
    voterName: string;
    communityTitle: string;
    electionTitle: string;
    description?: string | null;
    endsAt: Date;
    token: string;
  }) {
    if (!this.configured) {
      throw new ServiceUnavailableException('Email is not configured');
    }

    const { token, to, ...rest } = params;
    const locale = await this.localeFor(to);
    const mail = voteInviteEmail({
      ...rest,
      link: `${getAppUrl()}/v/${token}`,
      locale,
    });

    await this.sendEmail({ to, ...mail });
  }

  /** "You have not voted yet" with a fresh one-time link. Throws on failure. */
  async sendVoteReminder(params: {
    to: string;
    voterName: string;
    communityTitle: string;
    electionTitle: string;
    endsAt: Date;
    token: string;
    lastDay: boolean;
  }) {
    if (!this.configured) {
      throw new ServiceUnavailableException('Email is not configured');
    }

    const { token, to, ...rest } = params;
    const locale = await this.localeFor(to);
    const mail = voteReminderEmail({
      ...rest,
      link: `${getAppUrl()}/v/${token}`,
      locale,
    });

    await this.sendEmail({ to, ...mail });
  }

  /** Closed-vote results. The link is public; the ballot stays secret. */
  async sendVoteResults(params: {
    to: string;
    voterName: string;
    communityTitle: string;
    electionTitle: string;
    token: string;
  }) {
    if (!this.configured) {
      throw new ServiceUnavailableException('Email is not configured');
    }

    const { token, to, ...rest } = params;
    const locale = await this.localeFor(to);
    const mail = voteResultsEmail({
      ...rest,
      link: `${getAppUrl()}/r/${token}`,
      locale,
    });

    await this.sendEmail({ to, ...mail });
  }

  /** A visitor's message from the Help box; "Reply" answers them. Throws on failure. */
  async sendSupportMessage(params: { email: string; message: string }) {
    if (!this.configured) {
      throw new ServiceUnavailableException('Email is not configured');
    }

    await this.sendEmail({
      to: this.supportInbox,
      replyTo: params.email,
      ...supportMessageEmail(params),
    });
  }

  /** Tells support about a new sign-up. Never throws. */
  async notifyNewUser(info: SupportAlertInfo): Promise<void> {
    await this.sendSupportAlert(
      'new-user',
      newUserEmail({ ...info, appUrl: getAppUrl() }),
    );
  }

  /** Tells support that someone confirmed their email. Never throws. */
  async notifyEmailConfirmed(info: SupportAlertInfo): Promise<void> {
    await this.sendSupportAlert(
      'email-confirmed',
      emailConfirmedEmail({ ...info, appUrl: getAppUrl() }),
    );
  }

  private async sendSupportAlert(
    kind: 'new-user' | 'email-confirmed',
    mail: { subject: string; html: string; text?: string },
  ): Promise<void> {
    if (!this.configured) {
      this.logger.warn(
        `RESEND_API_KEY (or MAIL_USER / MAIL_PASS) is not set - skipping ${kind} email`,
      );
      return;
    }

    try {
      await this.sendEmail({ to: this.supportInbox, ...mail });
    } catch (error) {
      this.logger.error(
        `Failed to send ${kind} email: ${(error as Error).message}`,
      );
    }
  }
  /**
   * Tells every approved admin of a community that someone is waiting for
   * approval. Never throws: a mail problem must not break sign-up.
   */
  async notifyAdminsOfPendingMember(membershipId: string): Promise<void> {
    if (!this.configured) return;

    try {
      const membership = await this.prisma.communityMembers.findUnique({
        where: { id: membershipId },
        include: {
          member: { select: { name: true, email: true } },
          community: { select: { id: true, title: true } },
        },
      });
      if (
        !membership?.community ||
        membership.memberStatus !== VoterStatus.PENDING
      ) {
        return;
      }
      const { community, member } = membership;

      const [admins, pendingCount] = await Promise.all([
        this.prisma.communityMembers.findMany({
          where: {
            communityId: community.id,
            memberRole: VoterRole.ADMIN,
            memberStatus: VoterStatus.APPROVED,
          },
          include: { member: { select: { name: true, email: true, locale: true } } },
        }),
        this.prisma.communityMembers.count({
          where: {
            communityId: community.id,
            memberStatus: VoterStatus.PENDING,
          },
        }),
      ]);

      const link = `${getAppUrl()}/admin/${community.id}/users`;

      await Promise.all(
        admins.map(async (admin) => {
          try {
            await this.sendEmail({
              to: admin.member.email,
              ...pendingMemberEmail({
                adminName: admin.member.name,
                memberName: member.name,
                memberEmail: member.email,
                communityTitle: community.title,
                pendingCount,
                link,
                locale: admin.member.locale,
              }),
            });
          } catch (error) {
            this.logger.error(
              `Failed to email admin about pending member: ${(error as Error).message}`,
            );
          }
        }),
      );
    } catch (error) {
      this.logger.error(
        `Failed to notify admins about pending member: ${(error as Error).message}`,
      );
    }
  }

  /** "You're approved" to the member. Never throws. */
  async notifyMemberApproved(membershipId: string): Promise<void> {
    if (!this.configured) return;

    try {
      const membership = await this.prisma.communityMembers.findUnique({
        where: { id: membershipId },
        include: {
          member: { select: { name: true, email: true, locale: true } },
          community: { select: { title: true } },
        },
      });
      if (
        !membership?.community ||
        membership.memberStatus !== VoterStatus.APPROVED
      ) {
        return;
      }

      await this.sendEmail({
        to: membership.member.email,
        ...memberApprovedEmail({
          name: membership.member.name,
          communityTitle: membership.community.title,
          link: `${getAppUrl()}/login`,
          locale: membership.member.locale,
        }),
      });
    } catch (error) {
      this.logger.error(
        `Failed to send approval email: ${(error as Error).message}`,
      );
    }
  }

  /** "You're now an admin" to a member another admin promoted. Never throws. */
  async notifyMemberPromoted(membershipId: string): Promise<void> {
    if (!this.configured) return;

    try {
      const membership = await this.prisma.communityMembers.findUnique({
        where: { id: membershipId },
        include: {
          member: { select: { name: true, email: true, locale: true } },
          community: { select: { id: true, title: true } },
        },
      });
      if (!membership?.community || membership.memberRole !== VoterRole.ADMIN) {
        return;
      }

      await this.sendEmail({
        to: membership.member.email,
        ...memberPromotedEmail({
          name: membership.member.name,
          communityTitle: membership.community.title,
          link: `${getAppUrl()}/admin/${membership.community.id}/dashboard`,
          locale: membership.member.locale,
        }),
      });
    } catch (error) {
      this.logger.error(
        `Failed to send admin email: ${(error as Error).message}`,
      );
    }
  }
}

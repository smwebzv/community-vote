import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { SupabaseService } from 'src/supabase/supabase.service';
import { MailService } from 'src/mail/mail.service';
import { confirmReminderWindow } from './confirm-reminder';

const BATCH = 25;

type ReminderUser = {
  id: string;
  name: string;
  email: string;
  locale: string;
};

@Injectable()
export class ConfirmReminderService {
  private readonly logger = new Logger(ConfirmReminderService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly supabase: SupabaseService,
    private readonly mail: MailService,
  ) {}

  async sendReminders(now = new Date()) {
    if (!this.mail.canSend) return { sent: 0, failed: 0, skipped: 0 };

    const users = await this.unconfirmedDue(now);
    let sent = 0;
    let failed = 0;
    let skipped = 0;

    for (const user of users) {
      const result = await this.remindOne(user, now);
      if (result === 'sent') sent += 1;
      else if (result === 'failed') failed += 1;
      else skipped += 1;
    }

    if (users.length) {
      this.logger.log(
        `Confirm reminders: ${sent} sent, ${failed} failed, ${skipped} skipped`,
      );
    }
    return { sent, failed, skipped };
  }

  private unconfirmedDue(now: Date) {
    const { createdBefore, createdAfter } = confirmReminderWindow(now);
    return this.prisma.$queryRaw<ReminderUser[]>`
      SELECT u.id, u.name, u.email, u.locale
      FROM "User" u
      INNER JOIN auth.users au ON au.id::text = u.id
      WHERE u."confirmReminderSentAt" IS NULL
        AND au.email_confirmed_at IS NULL
        AND u."createdAt" <= ${createdBefore}
        AND u."createdAt" >= ${createdAfter}
      ORDER BY u."createdAt" ASC
      LIMIT ${BATCH}
    `;
  }

  private async remindOne(
    user: ReminderUser,
    now: Date,
  ): Promise<'sent' | 'skipped' | 'failed'> {
    const admin = this.supabase.getAdminClient().auth.admin;
    try {
      const { data: authUser } = await admin.getUserById(user.id);
      if (!authUser?.user) return 'skipped';
      if (authUser.user.email_confirmed_at) return 'skipped';

      // Supabase's copy of the address (lower-case) is the one the link is for.
      const to = authUser.user.email ?? user.email;
      const { data, error } = await admin.generateLink({
        type: 'magiclink',
        email: to,
      });
      const hash = data?.properties?.hashed_token;
      if (error || !hash) {
        this.logger.error(
          `Could not create confirm-reminder link for ${user.email}: ${error?.message ?? 'no token'}`,
        );
        return 'failed';
      }

      await this.mail.sendConfirmReminderEmail({
        to,
        name: user.name,
        tokenHash: hash,
        locale: user.locale,
      });
      await this.prisma.user.update({
        where: { id: user.id },
        data: { confirmReminderSentAt: now },
      });
      return 'sent';
    } catch (error) {
      this.logger.error(
        `Failed confirm reminder for ${user.email}: ${(error as Error).message}`,
      );
      return 'failed';
    }
  }
}

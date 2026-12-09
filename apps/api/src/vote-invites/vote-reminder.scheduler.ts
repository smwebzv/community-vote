import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { runExclusive } from 'src/common/cron-lock';
import { isTransientDbError } from 'src/common/transient-db-error';
import { PrismaService } from 'src/prisma/prisma.service';
import { VoteInvitesService } from './vote-invites.service';

@Injectable()
export class VoteReminderScheduler {
  private readonly log = new Logger(VoteReminderScheduler.name);

  constructor(
    private readonly invites: VoteInvitesService,
    private readonly prisma: PrismaService,
  ) {}

  // Once an hour. A reminder is "halfway" or "a day before", not to the minute.
  // The lock stops two instances emailing the same reminder twice.
  @Cron('7 * * * *')
  async sendReminders(): Promise<void> {
    try {
      await runExclusive(this.prisma, 'vote-reminders', async () => {
        await this.invites.sendReminders();
      });
    } catch (error) {
      if (isTransientDbError(error)) {
        this.log.warn(
          'Database unreachable for reminder cron; retrying next hour.',
        );
        return;
      }
      throw error;
    }
  }
}

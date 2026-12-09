import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { runExclusive } from 'src/common/cron-lock';
import { isTransientDbError } from 'src/common/transient-db-error';
import { PrismaService } from 'src/prisma/prisma.service';
import { ConfirmReminderService } from './confirm-reminder.service';

@Injectable()
export class ConfirmReminderScheduler {
  private readonly log = new Logger(ConfirmReminderScheduler.name);

  constructor(
    private readonly reminders: ConfirmReminderService,
    private readonly prisma: PrismaService,
  ) {}

  // Once an hour. The check-in is "about a day later", not to the minute.
  // The lock stops two instances sending the same check-in twice.
  @Cron('23 * * * *')
  async sendReminders(): Promise<void> {
    try {
      await runExclusive(this.prisma, 'confirm-reminders', async () => {
        await this.reminders.sendReminders();
      });
    } catch (error) {
      if (isTransientDbError(error)) {
        this.log.warn(
          'Database unreachable for confirm-reminder cron; retrying next hour.',
        );
        return;
      }
      throw error;
    }
  }
}

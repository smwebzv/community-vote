import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { runExclusive } from 'src/common/cron-lock';
import { isTransientDbError } from 'src/common/transient-db-error';
import { PrismaService } from 'src/prisma/prisma.service';
import { ElectionsService } from './elections.service';

@Injectable()
export class ElectionStatusScheduler {
  private readonly log = new Logger(ElectionStatusScheduler.name);

  constructor(
    private readonly electionService: ElectionsService,
    private readonly prisma: PrismaService,
  ) {}

  // Every minute, so a vote opens and closes on time, not up to 5 min late.
  // The lock keeps a second API instance from running the same tick.
  @Cron('* * * * *')
  async updateElectionStatus(): Promise<void> {
    try {
      await runExclusive(this.prisma, 'election-status', () =>
        this.electionService.checkElections(),
      );
    } catch (error) {
      if (isTransientDbError(error)) {
        this.log.warn(
          'Database unreachable for status cron; retrying next minute.',
        );
        return;
      }
      throw error;
    }
  }
}

import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { runExclusive } from 'src/common/cron-lock';
import { isTransientDbError } from 'src/common/transient-db-error';
import { PrismaService } from 'src/prisma/prisma.service';
import { scrubBallots } from './ballot-scrub';

/**
 * Keeps ballots detached from receipts. Without this, a receipt and its ballot
 * share a hidden transaction id until the next scrub (see ballot-scrub.ts).
 *
 * Open elections are scrubbed every 10 minutes. Closed elections are scrubbed
 * once more, so the final ballots are always detached.
 */
@Injectable()
export class BallotScrubScheduler implements OnApplicationBootstrap {
  private readonly log = new Logger(BallotScrubScheduler.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Right after a deploy too: the migration that split receipts from ballots
   * writes them in one transaction, so they share a transaction id until the
   * first scrub. Not awaited, so a slow scrub never delays start-up.
   */
  onApplicationBootstrap(): void {
    void this.scrubOpenElections().catch((error: Error) =>
      this.log.error(`Start-up ballot scrub failed: ${error.message}`),
    );
  }

  @Cron('*/10 * * * *')
  async scrubOpenElections(): Promise<void> {
    try {
      await runExclusive(this.prisma, 'ballot-scrub', async () => {
        const elections = await this.prisma.election.findMany({
          where: { status: { in: ['LIVE', 'CLOSED'] } },
          select: { id: true },
        });
        for (const election of elections) {
          await scrubBallots(this.prisma, election.id);
        }
      });
    } catch (error) {
      if (isTransientDbError(error)) {
        this.log.warn('Database unreachable for ballot scrub; retrying later.');
        return;
      }
      throw error;
    }
  }
}

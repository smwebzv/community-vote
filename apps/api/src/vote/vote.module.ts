import { Module } from '@nestjs/common';
import { VoteService } from './vote.service';
import { VoteController } from './vote.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { BallotScrubScheduler } from './ballot-scrub.scheduler';

@Module({
  imports: [PrismaModule],
  controllers: [VoteController],
  providers: [VoteService, BallotScrubScheduler],
  exports: [VoteService],
})
export class VoteModule {}

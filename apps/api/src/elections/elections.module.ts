import { Module } from '@nestjs/common';
import { ElectionsService } from './elections.service';
import { ElectionsController } from './elections.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { VoteInvitesModule } from 'src/vote-invites/vote-invites.module';
import { ElectionStatusScheduler } from './elections-status.scheduler';
import { ResultsController } from './results.controller';
import { ResultsShareService } from './results-share.service';

@Module({
  imports: [PrismaModule, VoteInvitesModule],
  controllers: [ElectionsController, ResultsController],
  providers: [ElectionsService, ElectionStatusScheduler, ResultsShareService],
  exports: [ResultsShareService],
})
export class ElectionsModule {}
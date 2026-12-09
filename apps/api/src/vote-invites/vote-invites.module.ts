import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/prisma/prisma.module';
import { VoteModule } from 'src/vote/vote.module';
import { VoteInvitesController } from './vote-invites.controller';
import { VoteReminderScheduler } from './vote-reminder.scheduler';
import { VoteInvitesService } from './vote-invites.service';

@Module({
  imports: [PrismaModule, VoteModule],
  controllers: [VoteInvitesController],
  providers: [VoteInvitesService, VoteReminderScheduler],
  exports: [VoteInvitesService],
})
export class VoteInvitesModule {}

import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { BallotDraftService } from './ballot-draft.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { BillingModule } from 'src/billing/billing.module';
import { VoteInvitesModule } from 'src/vote-invites/vote-invites.module';
import { ElectionsModule } from 'src/elections/elections.module';

@Module({
  imports: [PrismaModule, VoteInvitesModule, BillingModule, ElectionsModule],
  providers: [AdminService, BallotDraftService],
  controllers: [AdminController],
  exports: [AdminService],
})
export class AdminModule {}

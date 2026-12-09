import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/prisma/prisma.module';
import { BillingController } from './billing.controller';
import { BillingService } from './billing.service';
import { PaddleMirrorService } from './paddle-mirror.service';
import { PaddleWebhookService } from './paddle-webhook.service';
import { PlanLimitsService } from './plan-limits.service';
import { VotePassService } from './vote-pass.service';

@Module({
  imports: [PrismaModule],
  controllers: [BillingController],
  providers: [
    BillingService,
    PaddleMirrorService,
    PaddleWebhookService,
    PlanLimitsService,
    VotePassService,
  ],
  exports: [BillingService, PlanLimitsService],
})
export class BillingModule {}

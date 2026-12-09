import type { BillingInfo, Sendable } from '@community-vote/shared';
import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Param,
  Post,
  Req,
} from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import { SkipThrottle } from '@nestjs/throttler';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Public } from 'src/common/decorators/public.decorator';
import { BillingService } from './billing.service';
import { PaddleWebhookService } from './paddle-webhook.service';
import { CheckoutDto } from './dto/checkout.dto';
import { VotePassCheckoutDto, VotePassConfirmDto } from './dto/vote-pass.dto';

@Controller('billing')
export class BillingController {
  constructor(
    private readonly billing: BillingService,
    private readonly webhooks: PaddleWebhookService,
  ) {}

  /** Public: the pricing page loads the (non-secret) Paddle setup from here. */
  @Public()
  @Get('config')
  config() {
    return this.billing.getPublicConfig();
  }

  @Get('me')
  me(@CurrentUser('id') userId: string): Promise<Sendable<BillingInfo>> {
    return this.billing.getStatus(userId);
  }

  @Post('checkout')
  @HttpCode(200)
  checkout(@CurrentUser('id') userId: string, @Body() dto: CheckoutDto) {
    return this.billing.startCheckout(
      userId,
      dto.plan,
      dto.interval ?? 'month',
    );
  }

  /** One vote paid once: returns the Paddle transaction to open. */
  @Post('vote-pass')
  @HttpCode(200)
  votePass(
    @CurrentUser('id') userId: string,
    @Body() dto: VotePassCheckoutDto,
  ) {
    return this.billing.startVotePassCheckout(userId, dto.voters);
  }

  /** Right after checkout: grants the pass without waiting for the webhook. */
  @Post('vote-pass/confirm')
  @HttpCode(200)
  confirmVotePass(
    @CurrentUser('id') userId: string,
    @Body() dto: VotePassConfirmDto,
  ) {
    return this.billing.confirmVotePass(userId, dto.transactionId);
  }

  @Post('cancel')
  @HttpCode(200)
  async cancel(@CurrentUser('id') userId: string) {
    await this.billing.cancel(userId);
    return this.billing.getStatus(userId);
  }

  @Post('resume')
  @HttpCode(200)
  async resume(@CurrentUser('id') userId: string) {
    await this.billing.resume(userId);
    return this.billing.getStatus(userId);
  }

  @Post('portal')
  @HttpCode(200)
  portal(@CurrentUser('id') userId: string) {
    return this.billing.portalUrl(userId);
  }

  @Get('invoices')
  invoices(@CurrentUser('id') userId: string) {
    return this.billing.listInvoices(userId);
  }

  @Get('invoices/:id/pdf')
  invoicePdf(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.billing.invoicePdfUrl(userId, id);
  }

  /** Called by Paddle. Authenticated by the signature, not by a user token. */
  @Public()
  @SkipThrottle()
  @Post('webhook')
  @HttpCode(200)
  webhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('paddle-signature') signature?: string,
  ) {
    return this.webhooks.handle(req.rawBody, signature);
  }
}

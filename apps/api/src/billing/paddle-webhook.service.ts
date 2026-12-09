import {
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  EventName,
  type AdjustmentCreatedEvent,
  type AdjustmentUpdatedEvent,
  type CustomerCreatedEvent,
  type CustomerUpdatedEvent,
  type EventEntity,
  type SubscriptionCanceledEvent,
  type SubscriptionCreatedEvent,
  type SubscriptionUpdatedEvent,
  type TransactionCompletedEvent,
} from '@paddle/paddle-node-sdk';
import { PrismaService } from 'src/prisma/prisma.service';
import { paddleConfigured, paddleEnvValue, paddleSdk } from './paddle.client';
import { PaddleMirrorService, snapshotFromSdk } from './paddle-mirror.service';
import { VotePassService } from './vote-pass.service';

const toDate = (value?: string | null) => (value ? new Date(value) : null);

@Injectable()
export class PaddleWebhookService {
  private readonly logger = new Logger(PaddleWebhookService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mirror: PaddleMirrorService,
    private readonly votePasses: VotePassService,
  ) {}

  /**
   * Entry point for POST /billing/webhook.
   *
   * Status codes matter to Paddle: any 2xx means "delivered, stop retrying".
   *  - bad/missing signature          -> 400 (never 2xx)
   *  - our side is not set up / fails -> 5xx, so Paddle retries later
   *  - verified, handled or ignored   -> 200
   */
  async handle(rawBody: Buffer | string | undefined, signature?: string) {
    const secret = paddleEnvValue('PADDLE_WEBHOOK_SECRET');
    if (!paddleConfigured() || !secret) {
      this.logger.error(
        'Webhook received but PADDLE_API_KEY / PADDLE_WEBHOOK_SECRET are not set',
      );
      throw new ServiceUnavailableException('Webhook is not configured');
    }
    if (rawBody === undefined || !signature) {
      throw new BadRequestException('Invalid signature');
    }

    // The RAW body, exactly as received: re-serialised JSON would not verify.
    const body =
      typeof rawBody === 'string' ? rawBody : rawBody.toString('utf8');

    let event: EventEntity;
    try {
      event = await paddleSdk().webhooks.unmarshal(body, secret, signature);
    } catch (error) {
      this.logger.warn(`Rejected webhook: ${(error as Error).message}`);
      throw new BadRequestException('Invalid signature');
    }

    await this.route(event);
    return { received: true };
  }

  /** Typed routing. Anything we do not handle is acknowledged and ignored. */
  private async route(event: EventEntity) {
    switch (event.eventType) {
      case EventName.SubscriptionCreated:
      case EventName.SubscriptionUpdated:
      case EventName.SubscriptionCanceled:
        return this.onSubscription(event);
      case EventName.CustomerCreated:
      case EventName.CustomerUpdated:
        return this.onCustomer(event);
      case EventName.TransactionCompleted:
        return this.onTransactionCompleted(event);
      case EventName.AdjustmentCreated:
      case EventName.AdjustmentUpdated:
        return this.onAdjustment(event);
      default:
        this.logger.debug(`Ignoring ${event.eventType}`);
    }
  }

  private async onSubscription(
    event:
      | SubscriptionCreatedEvent
      | SubscriptionUpdatedEvent
      | SubscriptionCanceledEvent,
  ) {
    await this.mirror.upsertSubscription(snapshotFromSdk(event.data));
  }

  private async onCustomer(event: CustomerCreatedEvent | CustomerUpdatedEvent) {
    const customer = event.data;
    const userId = await this.mirror.upsertCustomer({
      id: customer.id,
      email: customer.email,
      updatedAt: toDate(customer.updatedAt) ?? toDate(event.occurredAt),
      userId: (customer.customData as { userId?: string } | null)?.userId,
    });
    // A customer that just got linked may already have subscriptions.
    if (userId) await this.mirror.recomputeEntitlement(userId);
  }

  /**
   * A refund or chargeback. Only one-time payments matter here (a vote paid
   * once); subscriptions are kept right by their own events. A pass is
   * revoked only once the refund is approved and is for the full amount: a
   * partial refund (a goodwill gesture) leaves the vote paid for.
   */
  private async onAdjustment(
    event: AdjustmentCreatedEvent | AdjustmentUpdatedEvent,
  ) {
    const { action, type, status, transactionId, subscriptionId } = event.data;
    if (subscriptionId || status !== 'approved') return;
    const fullRefund = action === 'refund' && type === 'full';
    if (!fullRefund && action !== 'chargeback') return;
    await this.votePasses.revoke(transactionId);
  }

  /**
   * A completed payment is the safety net of fulfillment: make sure the
   * customer and the subscription it paid for are in our database, even if
   * their own events were lost or are still on the way.
   */
  private async onTransactionCompleted(event: TransactionCompletedEvent) {
    const { customerId, subscriptionId } = event.data;

    // A vote paid once. No-op for anything else, and for a pass the browser
    // already confirmed (one pass per transaction).
    await this.votePasses.grant({
      id: event.data.id,
      status: event.data.status,
      customerId,
      userId:
        (event.data.customData as { userId?: string } | null)?.userId ?? null,
      priceIds: (event.data.items ?? [])
        .map((item) => item.price?.id)
        .filter((id): id is string => Boolean(id)),
    });

    if (!customerId) return; // guest checkout: nothing to attach to

    const customer = await this.prisma.paddleCustomer.findUnique({
      where: { customerId },
      select: { customerId: true },
    });
    if (!customer) await this.mirror.syncCustomerFromPaddle(customerId);

    if (subscriptionId) {
      const sub = await this.prisma.paddleSubscription.findUnique({
        where: { subscriptionId },
        select: { subscriptionId: true },
      });
      if (!sub) await this.mirror.syncSubscriptionFromPaddle(subscriptionId);
    }
  }
}

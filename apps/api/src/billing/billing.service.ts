import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
  ServiceUnavailableException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { grantsAccess } from './access';
import {
  assertPaddleConfig,
  paddleConfigured,
  paddleEnv,
  paddleEnvValue,
  paddleGet,
  paddleRequest,
  paddleSdk,
} from './paddle.client';
import { PaddleMirrorService } from './paddle-mirror.service';
import {
  Interval,
  PaidPlan,
  planForPrice,
  priceIdFromEnv,
  votePassPriceId,
  type VotePassSize,
} from './plans';
import { VotePassService } from './vote-pass.service';

export type { Interval, PaidPlan } from './plans';

@Injectable()
export class BillingService implements OnModuleInit {
  private readonly logger = new Logger(BillingService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mirror: PaddleMirrorService,
    private readonly votePasses: VotePassService,
  ) {}

  onModuleInit() {
    assertPaddleConfig(); // throws -> the app does not start on a bad setup
  }

  // ------------------------------------------------------------- helpers ---

  private requireConfigured() {
    if (!paddleConfigured()) {
      throw new ServiceUnavailableException({
        code: 'BILLING_NOT_CONFIGURED',
        message: 'Billing is not available yet.',
      });
    }
  }

  private priceIdFor(plan: PaidPlan, interval: Interval = 'month') {
    const id = priceIdFromEnv(plan, interval);
    if (!id) {
      throw new ServiceUnavailableException({
        code: 'BILLING_NOT_CONFIGURED',
        message: 'This plan is not available yet.',
      });
    }
    return id;
  }

  /** Which plan (and billing interval) a Paddle price id belongs to. */
  planForPrice(priceId?: string | null) {
    return planForPrice(priceId);
  }

  /** Public data the pricing page needs. Nothing secret in here. */
  getPublicConfig() {
    if (!paddleConfigured()) {
      return { configured: false as const };
    }
    const price = (plan: PaidPlan, interval: Interval) =>
      priceIdFromEnv(plan, interval) || null;
    return {
      configured: true as const,
      environment: paddleEnv(),
      clientToken: paddleEnvValue('PADDLE_CLIENT_TOKEN') ?? null,
      prices: {
        PRO: { month: price('PRO', 'month'), year: price('PRO', 'year') },
        BUSINESS: {
          month: price('BUSINESS', 'month'),
          year: price('BUSINESS', 'year'),
        },
        // One vote paid once, by voters. Null while not set up in Paddle.
        VOTE: {
          50: votePassPriceId(50) ?? null,
          250: votePassPriceId(250) ?? null,
        },
      },
    };
  }

  private hasActiveSubscription(
    row?: { paddleSubscriptionId: string | null; status: string } | null,
  ) {
    return Boolean(row?.paddleSubscriptionId && grantsAccess(row));
  }

  private async getRow(userId: string) {
    return this.prisma.subscription.findUnique({ where: { userId } });
  }

  // -------------------------------------------------------------- status ---

  async getStatus(userId: string) {
    const [user, row, votePasses] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: { packagePlan: true },
      }),
      this.getRow(userId),
      this.votePasses.unused(userId),
    ]);

    return {
      configured: paddleConfigured(),
      environment: paddleConfigured() ? paddleEnv() : null,
      // Paddle.js client-side token. Public by design.
      clientToken: paddleEnvValue('PADDLE_CLIENT_TOKEN') ?? null,
      plan: user?.packagePlan ?? 'FREE',
      status: row?.status ?? 'none',
      interval: (row?.interval as Interval | null) ?? null,
      renewsAt: row?.currentPeriodEnd?.toISOString() ?? null,
      cancelAtPeriodEnd: row?.cancelAtPeriodEnd ?? false,
      hasSubscription: this.hasActiveSubscription(row),
      /** Unused votes paid once: how many voters each may have. */
      votePasses,
      votePassPrices: {
        50: votePassPriceId(50) ?? null,
        250: votePassPriceId(250) ?? null,
      },
    };
  }

  // ------------------------------------------------------------ checkout ---

  /** Customer ids we have stored for this user, oldest first. */
  private async storedCustomerIds(userId: string): Promise<string[]> {
    const rows = await this.prisma.paddleCustomer.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
      select: { customerId: true },
    });
    const ids = rows.map((r) => r.customerId);
    const fromSub = (await this.getRow(userId))?.paddleCustomerId;
    if (fromSub && !ids.includes(fromSub)) ids.push(fromSub);
    return ids;
  }

  /**
   * The Paddle customer of this user in the *current* environment.
   * Sandbox ids left in the DB after going live are skipped.
   */
  private async customerIdFor(userId: string): Promise<string | null> {
    for (const id of await this.storedCustomerIds(userId)) {
      const found = await paddleGet<{ id: string }>(
        `/customers/${encodeURIComponent(id)}`,
      );
      if (found?.id) return found.id;
    }
    return null;
  }

  /** Finds or creates the Paddle customer for this user and remembers it. */
  private async ensureCustomer(userId: string): Promise<string> {
    const known = await this.customerIdFor(userId);
    if (known) return known;

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, email: true },
    });
    if (!user) throw new NotFoundException('User not found');

    let customerId: string | undefined;
    const existing = await paddleRequest<{ id: string }[]>(
      'GET',
      `/customers?email=${encodeURIComponent(user.email)}`,
    );
    customerId = existing?.[0]?.id;

    if (!customerId) {
      const created = await paddleRequest<{ id: string }>('POST', '/customers', {
        email: user.email,
        name: user.name,
        custom_data: { userId },
      });
      customerId = created.id;
    }

    await this.mirror.upsertCustomer({ id: customerId, email: user.email, userId });
    return customerId;
  }

  /**
   * First purchase: creates a Paddle transaction the browser opens with
   * Paddle.js. Existing subscriber: switches the plan right away (prorated).
   */
  async startCheckout(
    userId: string,
    plan: PaidPlan,
    interval: Interval = 'month',
  ) {
    this.requireConfigured();
    const priceId = this.priceIdFor(plan, interval);
    const row = await this.getRow(userId);

    if (row && this.hasActiveSubscription(row) && row.paddleSubscriptionId) {
      const current = await paddleGet<any>(
        `/subscriptions/${encodeURIComponent(row.paddleSubscriptionId)}`,
      );
      if (current) {
        const sameInterval = !row.interval || row.interval === interval;
        if (row.plan === plan && sameInterval && !row.cancelAtPeriodEnd) {
          throw new ConflictException('You are already on this plan.');
        }
        const sub = await paddleRequest<any>(
          'PATCH',
          `/subscriptions/${row.paddleSubscriptionId}`,
          {
            items: [{ price_id: priceId, quantity: 1 }],
            proration_billing_mode: 'prorated_immediately',
            // Switching plans also cancels a scheduled cancellation.
            scheduled_change: null,
          },
        );
        await this.mirror.applyApiSubscription(sub);
        return { mode: 'changed' as const };
      }
    }

    const customerId = await this.ensureCustomer(userId);
    const appUrl = process.env.APP_URL?.replace(/\/$/, '');
    const txn = await paddleRequest<{ id: string }>('POST', '/transactions', {
      items: [{ price_id: priceId, quantity: 1 }],
      customer_id: customerId,
      custom_data: { userId, plan, interval },
      ...(appUrl ? { checkout: { url: `${appUrl}/pricing` } } : {}),
    });
    return { mode: 'checkout' as const, transactionId: txn.id };
  }

  /**
   * One vote paid once: a one-time Paddle transaction the browser opens with
   * Paddle.js. Works the same with or without a subscription.
   */
  async startVotePassCheckout(userId: string, voters: VotePassSize) {
    this.requireConfigured();
    const priceId = votePassPriceId(voters);
    if (!priceId) {
      throw new ServiceUnavailableException({
        code: 'BILLING_NOT_CONFIGURED',
        message: 'Paying for a single vote is not available yet.',
      });
    }
    const customerId = await this.ensureCustomer(userId);
    const txn = await paddleRequest<{ id: string }>('POST', '/transactions', {
      items: [{ price_id: priceId, quantity: 1 }],
      customer_id: customerId,
      custom_data: { userId, kind: 'vote_pass', voters },
    });
    return { transactionId: txn.id };
  }

  confirmVotePass(userId: string, transactionId: string) {
    this.requireConfigured();
    return this.votePasses.confirm(userId, transactionId);
  }

  // ---------------------------------------------------- cancel / resume ---

  /** Downgrade to Free: the paid plan runs until the end of the paid period. */
  async cancel(userId: string) {
    this.requireConfigured();
    const row = await this.getRow(userId);
    if (!row || !this.hasActiveSubscription(row)) {
      throw new BadRequestException('There is no active subscription.');
    }
    const sub = await paddleRequest<any>(
      'POST',
      `/subscriptions/${row.paddleSubscriptionId}/cancel`,
      { effective_from: 'next_billing_period' },
    );
    await this.mirror.applyApiSubscription(sub);
  }

  /** Undo a scheduled cancellation. */
  async resume(userId: string) {
    this.requireConfigured();
    const row = await this.getRow(userId);
    if (!row || !this.hasActiveSubscription(row)) {
      throw new BadRequestException('There is no active subscription.');
    }
    const sub = await paddleRequest<any>(
      'PATCH',
      `/subscriptions/${row.paddleSubscriptionId}`,
      { scheduled_change: null },
    );
    await this.mirror.applyApiSubscription(sub);
  }

  // -------------------------------------------------------------- portal ---

  /**
   * Paddle's hosted page to update the card, see receipts, cancel.
   * The customer is looked up from the signed-in user (the caller has already
   * been authenticated); nothing about the customer comes from the client.
   */
  async portalUrl(userId: string) {
    this.requireConfigured();
    const customerId = await this.customerIdFor(userId);
    if (!customerId) {
      throw new BadRequestException('No billing account yet.');
    }

    // Deep-link the live subscriptions so the customer can cancel / change them.
    const subs = await this.prisma.paddleSubscription.findMany({
      where: { customerId, status: { not: 'canceled' } },
      select: { subscriptionId: true },
    });

    try {
      const session = await paddleSdk().customerPortalSessions.create(
        customerId,
        subs.map((s) => s.subscriptionId),
      );
      return { url: session.urls.general.overview };
    } catch (error) {
      this.logger.error(`Portal session failed: ${(error as Error).message}`);
      throw new BadGatewayException({
        code: 'PADDLE_ERROR',
        message: 'The billing portal is not available right now.',
      });
    }
  }

  // ------------------------------------------------------------ invoices ---

  async listInvoices(userId: string) {
    if (!paddleConfigured()) return [];
    const customerId = await this.customerIdFor(userId);
    if (!customerId) return [];

    const txns = await paddleRequest<any[]>(
      'GET',
      `/transactions?customer_id=${customerId}&status=completed&order_by=billed_at[DESC]&per_page=24`,
    );

    return (txns ?? []).map((t) => {
      const minor = Number(
        t.details?.totals?.grand_total ?? t.details?.totals?.total ?? 0,
      );
      return {
        id: t.id as string,
        number: (t.invoice_number as string | null) ?? t.id,
        date: (t.billed_at ?? t.created_at) as string,
        amount: new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: t.currency_code ?? 'USD',
        }).format(minor / 100),
        status: 'Paid',
      };
    });
  }

  async invoicePdfUrl(userId: string, transactionId: string) {
    this.requireConfigured();
    const customerId = await this.customerIdFor(userId);
    if (!customerId) throw new NotFoundException();

    // Make sure the transaction belongs to this user.
    const txn = await paddleRequest<{ customer_id: string }>(
      'GET',
      `/transactions/${encodeURIComponent(transactionId)}`,
    );
    if (txn.customer_id !== customerId) throw new NotFoundException();

    const invoice = await paddleRequest<{ url: string }>(
      'GET',
      `/transactions/${encodeURIComponent(transactionId)}/invoice`,
    );
    return { url: invoice.url };
  }
}

import { createHmac } from 'crypto';
import { PaddleWebhookService } from './paddle-webhook.service';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

const SECRET = 'pdl_ntfset_signing_secret';

const sign = (body: string, secret = SECRET, ts = Math.floor(Date.now() / 1000)) =>
  `ts=${ts};h1=${createHmac('sha256', secret).update(`${ts}:${body}`).digest('hex')}`;

const price = {
  id: 'pri_pro',
  product_id: 'pro_1',
  type: 'standard',
  description: 'Pro monthly',
  name: 'Pro',
  tax_mode: 'account_setting',
  billing_cycle: { interval: 'month', frequency: 1 },
  trial_period: null,
  unit_price: { amount: '2500', currency_code: 'USD' },
  unit_price_overrides: [],
  quantity: { minimum: 1, maximum: 1 },
  status: 'active',
  custom_data: null,
  import_meta: null,
  created_at: '2026-11-01T00:00:00Z',
  updated_at: '2026-11-01T00:00:00Z',
};

const subscriptionData = (over: Record<string, unknown> = {}) => ({
  id: 'sub_1',
  status: 'active',
  customer_id: 'ctm_1',
  address_id: 'add_1',
  business_id: null,
  currency_code: 'USD',
  created_at: '2026-11-12T09:00:00Z',
  updated_at: '2026-11-12T10:00:00Z',
  started_at: '2026-11-12T09:00:00Z',
  first_billed_at: '2026-11-12T09:00:00Z',
  next_billed_at: '2026-12-12T09:00:00Z',
  paused_at: null,
  canceled_at: null,
  discount: null,
  collection_mode: 'automatic',
  billing_details: null,
  current_billing_period: {
    starts_at: '2026-11-12T09:00:00Z',
    ends_at: '2026-12-12T09:00:00Z',
  },
  billing_cycle: { interval: 'month', frequency: 1 },
  scheduled_change: null,
  items: [
    {
      status: 'active',
      quantity: 1,
      recurring: true,
      created_at: '2026-11-12T09:00:00Z',
      updated_at: '2026-11-12T09:00:00Z',
      previously_billed_at: '2026-11-12T09:00:00Z',
      next_billed_at: '2026-12-12T09:00:00Z',
      trial_dates: null,
      price,
      product: {
        id: 'pro_1',
        name: 'Pro',
        description: null,
        type: 'standard',
        tax_category: 'standard',
        image_url: null,
        custom_data: null,
        status: 'active',
        import_meta: null,
        created_at: '2026-11-01T00:00:00Z',
        updated_at: '2026-11-01T00:00:00Z',
      },
    },
  ],
  custom_data: { userId: 'u1' },
  import_meta: null,
  ...over,
});

const customerData = (over: Record<string, unknown> = {}) => ({
  id: 'ctm_1',
  name: 'Ana',
  email: 'ana@example.com',
  marketing_consent: false,
  status: 'active',
  custom_data: { userId: 'u1' },
  locale: 'en',
  created_at: '2026-11-12T08:00:00Z',
  updated_at: '2026-11-12T08:30:00Z',
  import_meta: null,
  ...over,
});

const envelope = (event_type: string, data: unknown) =>
  JSON.stringify({
    event_id: 'evt_1',
    event_type,
    occurred_at: '2026-11-12T10:00:00.000000Z',
    notification_id: 'ntf_1',
    data,
  });

describe('PaddleWebhookService', () => {
  const prisma = {
    paddleCustomer: { findUnique: jest.fn() },
    paddleSubscription: { findUnique: jest.fn() },
  };
  const mirror = {
    upsertSubscription: jest.fn(),
    upsertCustomer: jest.fn(),
    recomputeEntitlement: jest.fn(),
    syncCustomerFromPaddle: jest.fn(),
    syncSubscriptionFromPaddle: jest.fn(),
  };
  const votePasses = { grant: jest.fn(), revoke: jest.fn() };
  let service: PaddleWebhookService;

  beforeEach(() => {
    jest.resetAllMocks();
    process.env.PADDLE_API_KEY = 'pdl_sdbx_apikey_test';
    process.env.PADDLE_ENV = 'sandbox';
    process.env.PADDLE_WEBHOOK_SECRET = SECRET;
    service = new PaddleWebhookService(
      prisma as any,
      mirror as any,
      votePasses as any,
    );
  });

  const nothingWasStored = () => {
    expect(mirror.upsertSubscription).not.toHaveBeenCalled();
    expect(mirror.upsertCustomer).not.toHaveBeenCalled();
    expect(mirror.syncCustomerFromPaddle).not.toHaveBeenCalled();
  };

  describe('signature verification', () => {
    const body = envelope('subscription.created', subscriptionData());

    it('rejects a request without a signature header (400, never 2xx)', async () => {
      await expect(service.handle(Buffer.from(body), undefined)).rejects.toMatchObject({
        status: 400,
      });
      nothingWasStored();
    });

    it('rejects a body that was changed after signing', async () => {
      await expect(
        service.handle(Buffer.from(body.replace('active', 'canceled')), sign(body)),
      ).rejects.toMatchObject({ status: 400 });
      nothingWasStored();
    });

    it('rejects a signature made with a different secret (e.g. the API key)', async () => {
      await expect(
        service.handle(Buffer.from(body), sign(body, 'pdl_sdbx_apikey_test')),
      ).rejects.toMatchObject({ status: 400 });
      nothingWasStored();
    });

    it('rejects a replayed, stale signature', async () => {
      const old = Math.floor(Date.now() / 1000) - 600;
      await expect(
        service.handle(Buffer.from(body), sign(body, SECRET, old)),
      ).rejects.toMatchObject({ status: 400 });
      nothingWasStored();
    });

    it('rejects a malformed signature header', async () => {
      await expect(service.handle(Buffer.from(body), 'garbage')).rejects.toMatchObject({
        status: 400,
      });
    });

    it('verifies the raw bytes, so a pretty-printed body still works', async () => {
      const pretty = JSON.stringify(JSON.parse(body), null, 4);
      mirror.upsertSubscription.mockResolvedValue(undefined);
      await expect(
        service.handle(Buffer.from(pretty), sign(pretty)),
      ).resolves.toEqual({ received: true });
      // ...and the same content re-serialised differently is NOT what was signed
      await expect(service.handle(Buffer.from(body), sign(pretty))).rejects.toMatchObject({
        status: 400,
      });
    });

    it('answers 5xx (so Paddle retries) while the signing secret is not configured', async () => {
      delete process.env.PADDLE_WEBHOOK_SECRET;
      delete process.env.PADDLE_WEBHOOK_SECRET_SANDBOX;
      delete process.env.PADDLE_WEBHOOK_SECRET_LIVE;
      await expect(service.handle(Buffer.from(body), sign(body))).rejects.toMatchObject({
        status: 503,
      });
    });
  });

  describe('routing', () => {
    const deliver = (type: string, data: unknown) => {
      const body = envelope(type, data);
      return service.handle(Buffer.from(body), sign(body));
    };

    it.each([
      'subscription.created',
      'subscription.updated',
      'subscription.canceled',
    ])('%s mirrors the subscription', async (type) => {
      await expect(deliver(type, subscriptionData())).resolves.toEqual({
        received: true,
      });
      expect(mirror.upsertSubscription).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'sub_1',
          customerId: 'ctm_1',
          status: 'active',
          priceId: 'pri_pro',
          productId: 'pro_1',
          interval: 'month',
          userId: 'u1',
          scheduledChangeAction: null,
        }),
      );
    });

    it('passes a scheduled cancellation through as data, not as a status change', async () => {
      await deliver(
        'subscription.updated',
        subscriptionData({
          scheduled_change: {
            action: 'cancel',
            effective_at: '2026-12-12T09:00:00Z',
            resume_at: null,
          },
        }),
      );
      expect(mirror.upsertSubscription).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'active',
          scheduledChangeAction: 'cancel',
          scheduledChangeAt: new Date('2026-12-12T09:00:00Z'),
        }),
      );
    });

    it.each(['customer.created', 'customer.updated'])(
      '%s mirrors the customer',
      async (type) => {
        mirror.upsertCustomer.mockResolvedValue('u1');
        await deliver(type, customerData());
        expect(mirror.upsertCustomer).toHaveBeenCalledWith({
          id: 'ctm_1',
          email: 'ana@example.com',
          updatedAt: new Date('2026-11-12T08:30:00Z'),
          userId: 'u1',
        });
        expect(mirror.recomputeEntitlement).toHaveBeenCalledWith('u1');
      },
    );

    describe('refunds (adjustments)', () => {
      const adjustment = (over: Record<string, unknown> = {}) => ({
        id: 'adj_1',
        action: 'refund',
        type: 'full',
        transaction_id: 'txn_1',
        subscription_id: null,
        customer_id: 'ctm_1',
        reason: 'changed mind',
        credit_applied_to_balance: null,
        currency_code: 'USD',
        status: 'approved',
        items: [],
        totals: {
          subtotal: '1900',
          tax: '0',
          total: '1900',
          fee: '0',
          earnings: '0',
          currency_code: 'USD',
        },
        payout_totals: null,
        tax_rates_used: null,
        created_at: '2026-11-26T09:00:00Z',
        updated_at: '2026-11-26T09:00:00Z',
        ...over,
      });

      it.each(['adjustment.created', 'adjustment.updated'])(
        '%s: an approved full refund of a one-time payment revokes its vote pass',
        async (type) => {
          await deliver(type, adjustment());
          expect(votePasses.revoke).toHaveBeenCalledWith('txn_1');
        },
      );

      it('an approved chargeback revokes it too', async () => {
        await deliver('adjustment.updated', adjustment({ action: 'chargeback' }));
        expect(votePasses.revoke).toHaveBeenCalledWith('txn_1');
      });

      it.each([
        ['a refund still waiting for approval', { status: 'pending_approval' }],
        ['a rejected refund', { status: 'rejected' }],
        ['a partial refund', { type: 'partial' }],
        ['a refund of a subscription payment', { subscription_id: 'sub_1' }],
        ['a credit', { action: 'credit' }],
      ])('ignores %s', async (_label, over) => {
        await deliver('adjustment.updated', adjustment(over));
        expect(votePasses.revoke).not.toHaveBeenCalled();
      });
    });

    describe('transaction.completed', () => {
      const txn = (over: Record<string, unknown> = {}) => ({
        id: 'txn_1',
        status: 'completed',
        customer_id: 'ctm_1',
        subscription_id: 'sub_1',
        items: [],
        details: { line_items: [], totals: {}, tax_rates_used: [] },
        payments: [],
        custom_data: null,
        currency_code: 'USD',
        origin: 'web',
        collection_mode: 'automatic',
        created_at: '2026-11-12T09:00:00Z',
        updated_at: '2026-11-12T09:00:00Z',
        ...over,
      });

      it('pulls in the customer and subscription if we do not have them yet', async () => {
        prisma.paddleCustomer.findUnique.mockResolvedValue(null);
        prisma.paddleSubscription.findUnique.mockResolvedValue(null);
        await deliver('transaction.completed', txn());
        expect(mirror.syncCustomerFromPaddle).toHaveBeenCalledWith('ctm_1');
        expect(mirror.syncSubscriptionFromPaddle).toHaveBeenCalledWith('sub_1');
      });

      it('does nothing more when both are already mirrored', async () => {
        prisma.paddleCustomer.findUnique.mockResolvedValue({ customerId: 'ctm_1' });
        prisma.paddleSubscription.findUnique.mockResolvedValue({
          subscriptionId: 'sub_1',
        });
        await deliver('transaction.completed', txn());
        expect(mirror.syncCustomerFromPaddle).not.toHaveBeenCalled();
        expect(mirror.syncSubscriptionFromPaddle).not.toHaveBeenCalled();
      });

      it('grants a vote pass from a paid one-time transaction', async () => {
        prisma.paddleCustomer.findUnique.mockResolvedValue({ customerId: 'ctm_1' });
        await deliver(
          'transaction.completed',
          txn({
            subscription_id: null,
            custom_data: { userId: 'u1', kind: 'vote_pass', voters: 50 },
            items: [
              {
                price: {
                  id: 'pri_vote_50',
                  product_id: 'pro_1',
                  description: 'One vote',
                  type: 'standard',
                  name: 'One vote, up to 50 voters',
                  billing_cycle: null,
                  trial_period: null,
                  tax_mode: 'account_setting',
                  unit_price: { amount: '1500', currency_code: 'EUR' },
                  unit_price_overrides: [],
                  quantity: { minimum: 1, maximum: 1 },
                  status: 'active',
                  custom_data: null,
                  import_meta: null,
                  created_at: '2026-11-12T09:00:00Z',
                  updated_at: '2026-11-12T09:00:00Z',
                },
                quantity: 1,
              },
            ],
          }),
        );
        expect(votePasses.grant).toHaveBeenCalledWith({
          id: 'txn_1',
          status: 'completed',
          customerId: 'ctm_1',
          userId: 'u1',
          priceIds: ['pri_vote_50'],
        });
      });

      it('ignores a one-off payment without a subscription', async () => {
        prisma.paddleCustomer.findUnique.mockResolvedValue({ customerId: 'ctm_1' });
        await deliver('transaction.completed', txn({ subscription_id: null }));
        expect(mirror.syncSubscriptionFromPaddle).not.toHaveBeenCalled();
      });

      it('ignores a guest payment without a customer', async () => {
        await deliver('transaction.completed', txn({ customer_id: null }));
        expect(mirror.syncCustomerFromPaddle).not.toHaveBeenCalled();
      });
    });

    it('acknowledges event types it does not handle without doing anything', async () => {
      await expect(
        deliver('product.updated', { id: 'pro_1' }),
      ).resolves.toEqual({ received: true });
      await expect(
        deliver('some_future.event', { whatever: true }),
      ).resolves.toEqual({ received: true });
      nothingWasStored();
    });

    it('lets a storage failure bubble up as a 5xx so Paddle retries', async () => {
      mirror.upsertSubscription.mockRejectedValue(new Error('db down'));
      await expect(deliver('subscription.created', subscriptionData())).rejects.toThrow(
        'db down',
      );
    });
  });
});

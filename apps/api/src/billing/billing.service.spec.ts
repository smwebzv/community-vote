import { Test } from '@nestjs/testing';
import { Paddle } from '@paddle/paddle-node-sdk';
import { BillingService } from './billing.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { PaddleMirrorService } from './paddle-mirror.service';
import { VotePassService } from './vote-pass.service';
import {
  assertPaddleConfig,
  paddleApiKey,
  paddleEnv,
} from './paddle.client';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

const SECRET = 'pdl_ntfset_test';

const sdk = {
  customerPortalSessions: { create: jest.fn() },
};
jest.mock('@paddle/paddle-node-sdk', () => ({
  ...jest.requireActual('@paddle/paddle-node-sdk'),
  Paddle: jest.fn().mockImplementation(() => sdk),
}));

describe('BillingService', () => {
  let service: BillingService;
  const prisma = {
    user: { findUnique: jest.fn(), update: jest.fn() },
    subscription: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      upsert: jest.fn(),
    },
    paddleCustomer: { findFirst: jest.fn(), findMany: jest.fn() },
    paddleSubscription: { findMany: jest.fn() },
    $transaction: jest.fn(),
  };
  const mirror = {
    upsertCustomer: jest.fn(),
    applyApiSubscription: jest.fn(),
  };
  const votePasses = { unused: jest.fn(), confirm: jest.fn() };
  const fetchMock = jest.fn();

  const subEvent = (over: Record<string, any> = {}) => ({
    id: 'sub_1',
    status: 'active',
    customer_id: 'ctm_1',
    custom_data: { userId: 'u1' },
    items: [{ price: { id: 'pri_pro' } }],
    current_billing_period: { ends_at: '2026-12-12T00:00:00Z' },
    scheduled_change: null,
    ...over,
  });

  const paddleReply = (data: unknown, ok = true) =>
    fetchMock.mockResolvedValueOnce({
      ok,
      status: ok ? 200 : 400,
      json: async () => (ok ? { data } : { error: { code: 'x', detail: 'bad' } }),
    });
  const paddleMissing = () =>
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 404,
      json: async () => ({ error: { code: 'not_found', detail: 'missing' } }),
    });

  beforeEach(async () => {
    jest.resetAllMocks();
    (Paddle as unknown as jest.Mock).mockImplementation(() => sdk);
    process.env.PADDLE_API_KEY = 'key';
    process.env.PADDLE_ENV = 'sandbox';
    process.env.PADDLE_PRICE_PRO = 'pri_pro';
    process.env.PADDLE_PRICE_BUSINESS = 'pri_biz';
    process.env.PADDLE_PRICE_PRO_YEARLY = 'pri_pro_y';
    process.env.PADDLE_PRICE_BUSINESS_YEARLY = 'pri_biz_y';
    process.env.PADDLE_PRICE_VOTE_50 = 'pri_vote_50';
    delete process.env.PADDLE_PRICE_VOTE_250;
    process.env.PADDLE_CLIENT_TOKEN = 'test_abc';
    process.env.PADDLE_WEBHOOK_SECRET = SECRET;
    delete process.env.APP_URL;
    global.fetch = fetchMock as any;
    prisma.$transaction.mockImplementation(async (ops: any[]) => ops);
    prisma.user.findUnique.mockResolvedValue({ id: 'u1' });
    prisma.subscription.findUnique.mockResolvedValue(null);
    prisma.paddleCustomer.findMany.mockResolvedValue([]);
    prisma.paddleCustomer.findFirst.mockResolvedValue(null);

    const module = await Test.createTestingModule({
      providers: [
        BillingService,
        { provide: PrismaService, useValue: prisma },
        { provide: PaddleMirrorService, useValue: mirror },
        { provide: VotePassService, useValue: votePasses },
      ],
    }).compile();
    service = module.get(BillingService);
  });

  describe('startCheckout', () => {
    it('creates a transaction for a first purchase', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        name: 'Ana',
        email: 'a@b.com',
      });
      paddleReply([]); // customer search
      paddleReply({ id: 'ctm_9' }); // customer create
      paddleReply({ id: 'txn_1' }); // transaction

      const result = await service.startCheckout('u1', 'PRO');

      expect(result).toEqual({ mode: 'checkout', transactionId: 'txn_1' });
      const txnCall = fetchMock.mock.calls[2];
      expect(txnCall[0]).toBe('https://sandbox-api.paddle.com/transactions');
      const sent = JSON.parse(txnCall[1].body);
      expect(sent.items).toEqual([{ price_id: 'pri_pro', quantity: 1 }]);
      expect(sent.customer_id).toBe('ctm_9');
      expect(sent.custom_data).toEqual({
        userId: 'u1',
        plan: 'PRO',
        interval: 'month',
      });
    });

    it('changes the plan of an existing subscriber instead', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        paddleSubscriptionId: 'sub_1',
        status: 'active',
        plan: 'PRO',
        cancelAtPeriodEnd: false,
      });
      paddleReply(subEvent());
      paddleReply(subEvent({ items: [{ price: { id: 'pri_biz' } }] }));

      const result = await service.startCheckout('u1', 'BUSINESS');

      expect(result).toEqual({ mode: 'changed' });
      const [url, init] = fetchMock.mock.calls[1];
      expect(url).toBe('https://sandbox-api.paddle.com/subscriptions/sub_1');
      expect(init.method).toBe('PATCH');
      expect(JSON.parse(init.body).items[0].price_id).toBe('pri_biz');
    });

    it('opens a new checkout when the stored subscription is from the other environment', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        paddleSubscriptionId: 'sub_sandbox',
        paddleCustomerId: 'ctm_sandbox',
        status: 'active',
        plan: 'PRO',
        cancelAtPeriodEnd: false,
      });
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        name: 'Ana',
        email: 'a@b.com',
      });
      paddleMissing(); // GET subscription
      paddleMissing(); // GET leftover customer
      paddleReply([]); // email search on the current env
      paddleReply({ id: 'ctm_live' });
      paddleReply({ id: 'txn_live' });

      await expect(service.startCheckout('u1', 'BUSINESS')).resolves.toEqual({
        mode: 'checkout',
        transactionId: 'txn_live',
      });
      const txnCall = fetchMock.mock.calls.at(-1);
      expect(txnCall[0]).toContain('/transactions');
      expect(JSON.parse(txnCall[1].body).customer_id).toBe('ctm_live');
    });

    it('refuses to buy the plan the user is already on', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        paddleSubscriptionId: 'sub_1',
        status: 'active',
        plan: 'PRO',
        cancelAtPeriodEnd: false,
      });
      paddleReply(subEvent());
      await expect(service.startCheckout('u1', 'PRO')).rejects.toThrow(
        'already on this plan',
      );
    });

    it('reports billing as unavailable when no API key is set', async () => {
      delete process.env.PADDLE_API_KEY;
      delete process.env.PADDLE_API_KEY_SANDBOX;
      delete process.env.PADDLE_API_KEY_LIVE;
      await expect(service.startCheckout('u1', 'PRO')).rejects.toMatchObject({
        response: { code: 'BILLING_NOT_CONFIGURED' },
      });
    });
  });

  it('cancel schedules the cancellation for the end of the period', async () => {
    prisma.subscription.findUnique.mockResolvedValue({
      paddleSubscriptionId: 'sub_1',
      status: 'active',
      plan: 'PRO',
    });
    paddleReply(subEvent({ scheduled_change: { action: 'cancel' } }));

    await service.cancel('u1');

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain('/subscriptions/sub_1/cancel');
    expect(JSON.parse(init.body)).toEqual({ effective_from: 'next_billing_period' });
  });

  it('hands the Paddle response of a plan change to the mirror', async () => {
    prisma.subscription.findUnique.mockResolvedValue({
      paddleSubscriptionId: 'sub_1',
      status: 'active',
      plan: 'PRO',
      cancelAtPeriodEnd: false,
    });
    const reply = subEvent({ items: [{ price: { id: 'pri_biz' } }] });
    paddleReply(subEvent());
    paddleReply(reply);
    await service.startCheckout('u1', 'BUSINESS');
    expect(mirror.applyApiSubscription).toHaveBeenCalledWith(reply);
  });

  describe('customer portal', () => {
    beforeEach(() => {
      sdk.customerPortalSessions.create.mockResolvedValue({
        urls: { general: { overview: 'https://portal.paddle.test/abc' } },
      });
      prisma.paddleSubscription.findMany.mockResolvedValue([
        { subscriptionId: 'sub_1' },
      ]);
    });

    it('mints a session for the customer found from the signed-in user', async () => {
      prisma.paddleCustomer.findMany.mockResolvedValue([{ customerId: 'ctm_7' }]);
      paddleReply({ id: 'ctm_7' });

      await expect(service.portalUrl('u1')).resolves.toEqual({
        url: 'https://portal.paddle.test/abc',
      });
      expect(prisma.paddleCustomer.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { userId: 'u1' } }),
      );
      expect(sdk.customerPortalSessions.create).toHaveBeenCalledWith('ctm_7', [
        'sub_1',
      ]);
    });

    it('does not open the portal for a user without a billing account', async () => {
      prisma.paddleCustomer.findMany.mockResolvedValue([]);
      await expect(service.portalUrl('u1')).rejects.toThrow('No billing account');
      expect(sdk.customerPortalSessions.create).not.toHaveBeenCalled();
    });

    it('reports a Paddle failure as a gateway error', async () => {
      prisma.paddleCustomer.findMany.mockResolvedValue([{ customerId: 'ctm_7' }]);
      paddleReply({ id: 'ctm_7' });
      sdk.customerPortalSessions.create.mockRejectedValue(new Error('boom'));
      await expect(service.portalUrl('u1')).rejects.toMatchObject({
        response: { code: 'PADDLE_ERROR' },
      });
    });
  });

  it('refuses to open a foreign invoice', async () => {
    prisma.subscription.findUnique.mockResolvedValue({ paddleCustomerId: 'ctm_1' });
    paddleReply({ id: 'ctm_1' });
    paddleReply({ customer_id: 'ctm_OTHER' });
    await expect(service.invoicePdfUrl('u1', 'txn_x')).rejects.toThrow();
  });

  describe('yearly billing', () => {
    it('opens a yearly checkout with the yearly price', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 'u1', name: 'A', email: 'a@b.com' });
      paddleReply([]);
      paddleReply({ id: 'ctm_9' });
      paddleReply({ id: 'txn_y' });

      await service.startCheckout('u1', 'BUSINESS', 'year');

      const sent = JSON.parse(fetchMock.mock.calls[2][1].body);
      expect(sent.items[0].price_id).toBe('pri_biz_y');
      expect(sent.custom_data.interval).toBe('year');
    });

    it('reports billing as unavailable when the yearly price is not set up', async () => {
      delete process.env.PADDLE_PRICE_PRO_YEARLY;
      delete process.env.PADDLE_PRICE_PRO_YEARLY_SANDBOX;
      delete process.env.PADDLE_PRICE_PRO_YEARLY_LIVE;
      await expect(service.startCheckout('u1', 'PRO', 'year')).rejects.toMatchObject({
        response: { code: 'BILLING_NOT_CONFIGURED' },
      });
    });

    it('lets a monthly subscriber switch to the same plan yearly', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        paddleSubscriptionId: 'sub_1',
        status: 'active',
        plan: 'PRO',
        interval: 'month',
        cancelAtPeriodEnd: false,
      });
      paddleReply(subEvent());
      paddleReply(subEvent({ items: [{ price: { id: 'pri_pro_y' } }] }));

      await expect(service.startCheckout('u1', 'PRO', 'year')).resolves.toEqual({
        mode: 'changed',
      });
    });
  });

  describe('one vote paid once', () => {
    it('opens a one-time transaction for the vote-pass price', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        name: 'Ana',
        email: 'a@b.com',
      });
      paddleReply([]); // customer search
      paddleReply({ id: 'ctm_9' }); // customer create
      paddleReply({ id: 'txn_v' }); // transaction

      await expect(service.startVotePassCheckout('u1', 50)).resolves.toEqual({
        transactionId: 'txn_v',
      });
      const sent = JSON.parse(fetchMock.mock.calls[2][1].body);
      expect(sent.items).toEqual([{ price_id: 'pri_vote_50', quantity: 1 }]);
      expect(sent.custom_data).toEqual({
        userId: 'u1',
        kind: 'vote_pass',
        voters: 50,
      });
    });

    it('is unavailable while its price is not set up', async () => {
      await expect(
        service.startVotePassCheckout('u1', 250),
      ).rejects.toMatchObject({
        response: { code: 'BILLING_NOT_CONFIGURED' },
      });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('lists unused passes and their prices with the billing status', async () => {
      prisma.user.findUnique.mockResolvedValue({ packagePlan: 'FREE' });
      votePasses.unused.mockResolvedValue([50]);
      const status = await service.getStatus('u1');
      expect(status.votePasses).toEqual([50]);
      expect(status.votePassPrices).toEqual({ 50: 'pri_vote_50', 250: null });
    });
  });

  describe('public config', () => {
    it('exposes the token and price ids but never the API key', () => {
      const cfg = service.getPublicConfig() as any;
      expect(cfg).toEqual({
        configured: true,
        environment: 'sandbox',
        clientToken: 'test_abc',
        prices: {
          PRO: { month: 'pri_pro', year: 'pri_pro_y' },
          BUSINESS: { month: 'pri_biz', year: 'pri_biz_y' },
          VOTE: { 50: 'pri_vote_50', 250: null },
        },
      });
      expect(JSON.stringify(cfg)).not.toContain('key');
    });

    it('is switched off without an API key', () => {
      delete process.env.PADDLE_API_KEY;
      delete process.env.PADDLE_API_KEY_SANDBOX;
      delete process.env.PADDLE_API_KEY_LIVE;
      expect(service.getPublicConfig()).toEqual({ configured: false });
    });
  });
});

describe('Paddle environment safety', () => {
  const saved = { ...process.env };
  afterEach(() => {
    process.env = { ...saved };
  });

  it('has no silent default for PADDLE_ENV', () => {
    delete process.env.PADDLE_ENV;
    expect(() => paddleEnv()).toThrow('PADDLE_ENV must be');
    process.env.PADDLE_ENV = 'sandbx';
    expect(() => paddleEnv()).toThrow('"sandbx"');
  });

  it('refuses to start billing without PADDLE_ENV', () => {
    process.env.PADDLE_API_KEY =
      'pdl_sdbx_apikey_01xxxxxxxxxxxxxxxxxxxxxx_testkeymaterialxx';
    delete process.env.PADDLE_ENV;
    expect(() => assertPaddleConfig()).toThrow('PADDLE_ENV');
  });

  const sandboxKey = 'pdl_sdbx_apikey_01xxxxxxxxxxxxxxxxxxxxxx_testkeymaterialxx';
  const liveKey = 'pdl_live_apikey_01xxxxxxxxxxxxxxxxxxxxxx_testkeymaterialxx';

  it('refuses a live key against sandbox (and the reverse)', () => {
    process.env.PADDLE_ENV = 'sandbox';
    process.env.PADDLE_API_KEY = liveKey;
    expect(() => assertPaddleConfig()).toThrow('does not look like a sandbox');

    process.env.PADDLE_ENV = 'production';
    process.env.PADDLE_API_KEY = liveKey;
    process.env.PADDLE_CLIENT_TOKEN = 'test_abc';
    expect(() => assertPaddleConfig()).toThrow('does not look like a production token');
  });

  it('refuses a placeholder live key', () => {
    process.env.PADDLE_ENV = 'production';
    process.env.PADDLE_API_KEY = 'pdl_live_...';
    expect(() => assertPaddleConfig()).toThrow('Billing API key');
  });

  it('accepts matching sandbox keys and ignores billing when it is off', () => {
    process.env.PADDLE_ENV = 'sandbox';
    process.env.PADDLE_API_KEY = sandboxKey;
    process.env.PADDLE_CLIENT_TOKEN = 'test_abc';
    expect(() => assertPaddleConfig()).not.toThrow();

    delete process.env.PADDLE_API_KEY;
    delete process.env.PADDLE_API_KEY_SANDBOX;
    delete process.env.PADDLE_API_KEY_LIVE;
    delete process.env.PADDLE_ENV;
    expect(() => assertPaddleConfig()).not.toThrow();
  });

  it('strips quotes, Bearer prefix and whitespace from the API key', () => {
    process.env.PADDLE_API_KEY = '"Bearer pdl_live_apikey_x"\r\n';
    expect(paddleApiKey()).toBe('pdl_live_apikey_x');
  });
});

import { PaddleMirrorService, SubscriptionSnapshot } from './paddle-mirror.service';
import { fakePrisma } from './fake-prisma';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

const sdk = {
  customers: { get: jest.fn() },
  subscriptions: { get: jest.fn() },
};
jest.mock('./paddle.client', () => ({
  ...jest.requireActual('./paddle.client'),
  paddleSdk: () => sdk,
}));

const T = (iso: string) => new Date(`2026-11-12T${iso}Z`);

const snap = (over: Partial<SubscriptionSnapshot> = {}): SubscriptionSnapshot => ({
  id: 'sub_1',
  customerId: 'ctm_1',
  status: 'active',
  priceId: 'pri_pro',
  productId: 'pro_pro',
  interval: 'month',
  currentPeriodEnd: new Date('2026-12-12T00:00:00Z'),
  scheduledChangeAction: null,
  scheduledChangeAt: null,
  updatedAt: T('10:00:00'),
  userId: 'u1',
  ...over,
});

describe('PaddleMirrorService', () => {
  let prisma: ReturnType<typeof fakePrisma>;
  let mirror: PaddleMirrorService;

  beforeEach(() => {
    jest.resetAllMocks();
    process.env.PADDLE_PRICE_PRO = 'pri_pro';
    process.env.PADDLE_PRICE_BUSINESS = 'pri_biz';
    process.env.PADDLE_PRICE_PRO_YEARLY = 'pri_pro_y';
    process.env.PADDLE_PRICE_BUSINESS_YEARLY = 'pri_biz_y';
    prisma = fakePrisma();
    prisma.user.rows.push({ id: 'u1', packagePlan: 'FREE' });
    mirror = new PaddleMirrorService(prisma as any);
  });

  const customer = (over = {}) =>
    mirror.upsertCustomer({
      id: 'ctm_1',
      email: 'a@b.com',
      userId: 'u1',
      updatedAt: T('09:00:00'),
      ...over,
    });

  describe('customers', () => {
    it('is idempotent: the same customer twice leaves one row', async () => {
      await customer();
      await customer();
      expect(prisma.paddleCustomer.rows).toHaveLength(1);
      expect(prisma.paddleCustomer.rows[0]).toMatchObject({
        customerId: 'ctm_1',
        email: 'a@b.com',
        userId: 'u1',
      });
    });

    it('applies a newer update and ignores an older one that arrives late', async () => {
      await customer({ email: 'first@b.com', updatedAt: T('09:00:00') });
      await customer({ email: 'newest@b.com', updatedAt: T('11:00:00') });
      await customer({ email: 'stale@b.com', updatedAt: T('10:00:00') });
      expect(prisma.paddleCustomer.rows[0].email).toBe('newest@b.com');
    });

    it('stores the customer unlinked when the user id is unknown to us', async () => {
      await customer({ userId: 'ghost' });
      expect(prisma.paddleCustomer.rows[0].userId).toBeNull();
    });

    it('never unlinks a customer from its user', async () => {
      await customer();
      await customer({ userId: undefined, updatedAt: T('12:00:00') });
      expect(prisma.paddleCustomer.rows[0].userId).toBe('u1');
    });
  });

  describe('subscriptions', () => {
    beforeEach(async () => {
      await customer();
    });

    it('mirrors the subscription and grants the paid plan', async () => {
      await mirror.upsertSubscription(snap());

      expect(prisma.paddleSubscription.rows).toEqual([
        expect.objectContaining({
          subscriptionId: 'sub_1',
          customerId: 'ctm_1',
          status: 'active',
          priceId: 'pri_pro',
          productId: 'pro_pro',
        }),
      ]);
      expect(prisma.user.rows[0].packagePlan).toBe('PRO');
      expect(prisma.subscription.rows[0]).toMatchObject({
        userId: 'u1',
        plan: 'PRO',
        status: 'active',
        interval: 'month',
        cancelAtPeriodEnd: false,
      });
    });

    it('is idempotent: a redelivered event changes nothing and adds no rows', async () => {
      await mirror.upsertSubscription(snap());
      const before = JSON.stringify(prisma.paddleSubscription.rows);
      await mirror.upsertSubscription(snap());
      expect(prisma.paddleSubscription.rows).toHaveLength(1);
      expect(JSON.stringify(prisma.paddleSubscription.rows)).toBe(before);
    });

    it('keeps access while a cancellation is only scheduled', async () => {
      await mirror.upsertSubscription(
        snap({
          scheduledChangeAction: 'cancel',
          scheduledChangeAt: new Date('2026-12-12T00:00:00Z'),
        }),
      );
      expect(prisma.user.rows[0].packagePlan).toBe('PRO');
      expect(prisma.paddleSubscription.rows[0]).toMatchObject({
        scheduledChangeAction: 'cancel',
      });
      expect(prisma.subscription.rows[0].cancelAtPeriodEnd).toBe(true);
    });

    it('revokes access only when the status is actually canceled', async () => {
      await mirror.upsertSubscription(snap());
      await mirror.upsertSubscription(
        snap({ status: 'canceled', updatedAt: T('11:00:00') }),
      );
      expect(prisma.user.rows[0].packagePlan).toBe('FREE');
    });

    it('an older event delivered after a newer one does not undo it', async () => {
      await mirror.upsertSubscription(
        snap({ status: 'canceled', updatedAt: T('11:00:00') }),
      );
      // the earlier "active" event arrives late
      await mirror.upsertSubscription(snap({ status: 'active', updatedAt: T('10:00:00') }));
      expect(prisma.paddleSubscription.rows[0].status).toBe('canceled');
      expect(prisma.user.rows[0].packagePlan).toBe('FREE');
    });

    it('keeps access in the past_due grace period but not when paused', async () => {
      await mirror.upsertSubscription(snap({ status: 'past_due' }));
      expect(prisma.user.rows[0].packagePlan).toBe('PRO');
      await mirror.upsertSubscription(
        snap({ status: 'paused', updatedAt: T('11:00:00') }),
      );
      expect(prisma.user.rows[0].packagePlan).toBe('FREE');
    });

    it('recognises the yearly business price', async () => {
      await mirror.upsertSubscription(
        snap({ priceId: 'pri_biz_y', interval: 'year' }),
      );
      expect(prisma.user.rows[0].packagePlan).toBe('BUSINESS');
      expect(prisma.subscription.rows[0].interval).toBe('year');
    });

    it('an old canceled subscription cannot undo a newer active one', async () => {
      await mirror.upsertSubscription(
        snap({ id: 'sub_NEW', priceId: 'pri_biz', updatedAt: T('12:00:00') }),
      );
      await mirror.upsertSubscription(
        snap({ id: 'sub_OLD', status: 'canceled', updatedAt: T('12:30:00') }),
      );
      expect(prisma.user.rows[0].packagePlan).toBe('BUSINESS');
      expect(prisma.subscription.rows[0].paddleSubscriptionId).toBe('sub_NEW');
    });

    it('with two paid subscriptions the bigger plan wins', async () => {
      await mirror.upsertSubscription(snap({ id: 'sub_a', priceId: 'pri_pro' }));
      await mirror.upsertSubscription(snap({ id: 'sub_b', priceId: 'pri_biz' }));
      expect(prisma.user.rows[0].packagePlan).toBe('BUSINESS');
    });

    it('does not touch the plan for a price that is not one of ours', async () => {
      await mirror.upsertSubscription(snap({ priceId: 'pri_unknown' }));
      expect(prisma.user.rows[0].packagePlan).toBe('FREE');
      expect(prisma.paddleSubscription.rows).toHaveLength(1);
    });

    it('fetches the customer from Paddle when the subscription arrives first', async () => {
      prisma.paddleCustomer.rows.length = 0;
      sdk.customers.get.mockResolvedValue({
        id: 'ctm_1',
        email: 'a@b.com',
        updatedAt: '2026-11-12T08:00:00Z',
        customData: { userId: 'u1' },
      });

      await mirror.upsertSubscription(snap());

      expect(sdk.customers.get).toHaveBeenCalledWith('ctm_1');
      expect(prisma.paddleCustomer.rows[0]).toMatchObject({
        customerId: 'ctm_1',
        userId: 'u1',
      });
      expect(prisma.user.rows[0].packagePlan).toBe('PRO');
    });

    it('fails (so Paddle retries) when the customer cannot be loaded', async () => {
      prisma.paddleCustomer.rows.length = 0;
      sdk.customers.get.mockRejectedValue(new Error('network'));
      await expect(mirror.upsertSubscription(snap())).rejects.toThrow('network');
      expect(prisma.paddleSubscription.rows).toHaveLength(0);
    });

    it('links a customer using the user id in the subscription custom data', async () => {
      prisma.paddleCustomer.rows[0].userId = null;
      await mirror.upsertSubscription(snap({ userId: 'u1' }));
      expect(prisma.paddleCustomer.rows[0].userId).toBe('u1');
      expect(prisma.user.rows[0].packagePlan).toBe('PRO');
    });

    it('stores a subscription of an unlinked customer without granting anyone access', async () => {
      prisma.paddleCustomer.rows[0].userId = null;
      await mirror.upsertSubscription(snap({ userId: null }));
      expect(prisma.paddleSubscription.rows).toHaveLength(1);
      expect(prisma.user.rows[0].packagePlan).toBe('FREE');
    });
  });
});

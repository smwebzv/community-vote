import { VotePassService, fromApi } from './vote-pass.service';
import { paddleGet } from './paddle.client';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));
jest.mock('./paddle.client', () => ({
  ...jest.requireActual('./paddle.client'),
  paddleGet: jest.fn(),
}));

describe('VotePassService', () => {
  const prisma = {
    votePass: {
      upsert: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    paddleCustomer: { findUnique: jest.fn() },
  };
  let service: VotePassService;
  const paid = (over: Record<string, unknown> = {}) => ({
    id: 'txn_1',
    status: 'completed',
    customerId: 'ctm_1',
    userId: 'u1',
    priceIds: ['pri_vote_50'],
    ...over,
  });

  beforeEach(() => {
    jest.resetAllMocks();
    process.env.PADDLE_PRICE_VOTE_50 = 'pri_vote_50';
    process.env.PADDLE_PRICE_VOTE_250 = 'pri_vote_250';
    prisma.votePass.findMany.mockResolvedValue([]);
    prisma.votePass.upsert.mockResolvedValue({ revokedAt: null });
    service = new VotePassService(prisma as any);
  });

  describe('grant', () => {
    it('grants one pass per transaction, sized by the price paid', async () => {
      await expect(service.grant(paid())).resolves.toBe(50);
      expect(prisma.votePass.upsert).toHaveBeenCalledWith({
        where: { paddleTransactionId: 'txn_1' },
        create: { paddleTransactionId: 'txn_1', userId: 'u1', voters: 50 },
        update: {},
      });
    });

    it('ignores a transaction that is not paid yet', async () => {
      await expect(
        service.grant(paid({ status: 'ready' })),
      ).resolves.toBeNull();
      expect(prisma.votePass.upsert).not.toHaveBeenCalled();
    });

    it('ignores a payment for anything else (a plan)', async () => {
      await expect(
        service.grant(paid({ priceIds: ['pri_pro'] })),
      ).resolves.toBeNull();
      expect(prisma.votePass.upsert).not.toHaveBeenCalled();
    });

    it('never brings back a refunded pass when the payment event is replayed', async () => {
      prisma.votePass.upsert.mockResolvedValue({ revokedAt: new Date() });
      await expect(service.grant(paid())).resolves.toBeNull();
    });

    it('finds the buyer from the Paddle customer when custom data is missing', async () => {
      prisma.paddleCustomer.findUnique.mockResolvedValue({ userId: 'u7' });
      await service.grant(paid({ userId: null, priceIds: ['pri_vote_250'] }));
      expect(prisma.votePass.upsert.mock.calls[0][0].create).toEqual({
        paddleTransactionId: 'txn_1',
        userId: 'u7',
        voters: 250,
      });
    });
  });

  describe('revoke', () => {
    it('takes an unused refunded pass out of use', async () => {
      prisma.votePass.findUnique.mockResolvedValue({
        id: 'p1',
        electionId: null,
        revokedAt: null,
      });
      await service.revoke('txn_1');
      expect(prisma.votePass.update).toHaveBeenCalledWith({
        where: { id: 'p1' },
        data: { revokedAt: expect.any(Date), electionId: null },
      });
    });

    it('detaches a used pass from its vote', async () => {
      prisma.votePass.findUnique.mockResolvedValue({
        id: 'p1',
        electionId: 'e1',
        revokedAt: null,
      });
      await service.revoke('txn_1');
      expect(
        prisma.votePass.update.mock.calls[0][0].data.electionId,
      ).toBeNull();
    });

    it('leaves a revoked placeholder when the refund comes before the pass', async () => {
      prisma.votePass.findUnique.mockResolvedValue(null);
      await service.revoke('txn_9');
      expect(prisma.votePass.create).toHaveBeenCalledWith({
        data: {
          paddleTransactionId: 'txn_9',
          voters: 0,
          revokedAt: expect.any(Date),
        },
      });
    });

    it('does nothing for a pass already revoked', async () => {
      prisma.votePass.findUnique.mockResolvedValue({
        id: 'p1',
        electionId: null,
        revokedAt: new Date(),
      });
      await service.revoke('txn_1');
      expect(prisma.votePass.update).not.toHaveBeenCalled();
      expect(prisma.votePass.create).not.toHaveBeenCalled();
    });
  });

  describe('confirm', () => {
    const apiTxn = (over: Record<string, unknown> = {}) => ({
      id: 'txn_1',
      status: 'paid',
      customer_id: 'ctm_1',
      custom_data: { userId: 'u1', kind: 'vote_pass', voters: 50 },
      items: [{ price: { id: 'pri_vote_50' }, quantity: 1 }],
      ...over,
    });

    it('asks Paddle and grants the pass to its buyer', async () => {
      (paddleGet as jest.Mock).mockResolvedValue(apiTxn());
      prisma.votePass.findMany.mockResolvedValue([{ voters: 50 }]);
      await expect(service.confirm('u1', 'txn_1')).resolves.toEqual({
        voters: 50,
        unused: [50],
      });
      expect(paddleGet).toHaveBeenCalledWith('/transactions/txn_1');
    });

    it('never confirms someone else’s payment', async () => {
      (paddleGet as jest.Mock).mockResolvedValue(apiTxn());
      await expect(service.confirm('intruder', 'txn_1')).rejects.toMatchObject({
        status: 404,
      });
      expect(prisma.votePass.upsert).not.toHaveBeenCalled();
    });

    it('says so while the payment has not gone through', async () => {
      (paddleGet as jest.Mock).mockResolvedValue(apiTxn({ status: 'ready' }));
      await expect(service.confirm('u1', 'txn_1')).rejects.toMatchObject({
        response: { code: 'VOTE_PASS_NOT_PAID' },
      });
    });

    it('does not find a transaction Paddle does not know', async () => {
      (paddleGet as jest.Mock).mockResolvedValue(null);
      await expect(service.confirm('u1', 'txn_x')).rejects.toMatchObject({
        status: 404,
      });
    });
  });

  it('reads the REST shape of a transaction', () => {
    expect(
      fromApi({
        id: 'txn_1',
        status: 'completed',
        customer_id: 'ctm_1',
        custom_data: { userId: 'u1' },
        items: [{ price: { id: 'pri_a' } }, { price_id: 'pri_b' }],
      }),
    ).toEqual({
      id: 'txn_1',
      status: 'completed',
      customerId: 'ctm_1',
      userId: 'u1',
      priceIds: ['pri_a', 'pri_b'],
    });
  });
});

import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrivacyService } from './privacy.service';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

function setup() {
  const tx = {
    voteReceipt: { deleteMany: jest.fn() },
    communityMembers: { deleteMany: jest.fn() },
    user: { delete: jest.fn() },
  };
  const prisma = {
    user: {
      findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'ana@x.com' }),
    },
    subscription: { findUnique: jest.fn().mockResolvedValue(null) },
    communityMembers: {
      findMany: jest.fn().mockResolvedValue([]),
      count: jest.fn().mockResolvedValue(0),
    },
    voteReceipt: { findMany: jest.fn().mockResolvedValue([]) },
    auditLog: { findMany: jest.fn().mockResolvedValue([]) },
    $transaction: jest.fn((fn: (t: typeof tx) => Promise<void>) => fn(tx)),
  };
  const deleteUser = jest.fn().mockResolvedValue({ error: null });
  const supabase = {
    getAdminClient: () => ({ auth: { admin: { deleteUser } } }),
  };
  const service = new PrivacyService(prisma as never, supabase as never);
  return { service, prisma, tx, deleteUser };
}

describe('PrivacyService.exportData', () => {
  it('says that the person voted and when, never what they chose', async () => {
    const { service, prisma } = setup();
    prisma.user.findUnique.mockResolvedValue({
      id: 'u1',
      name: 'Ana',
      email: 'ana@x.com',
      locale: 'en',
      packagePlan: 'FREE',
      createdAt: new Date(),
    });
    prisma.voteReceipt.findMany.mockResolvedValue([
      { createdAt: new Date('2026-01-01'), election: { title: 'Cameras' } },
    ]);

    const data = await service.exportData('u1');

    expect(data.votesCast).toEqual([
      { election: 'Cameras', votedAt: new Date('2026-01-01') },
    ]);
    const json = JSON.stringify(data);
    expect(json).not.toContain('candidate');
    expect(json).not.toContain('Vote"');
  });

  it('is 404 for an unknown account', async () => {
    const { service, prisma } = setup();
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(service.exportData('nope')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});

describe('PrivacyService.deleteAccount', () => {
  it('removes receipts, memberships, profile and the login', async () => {
    const { service, tx, deleteUser } = setup();

    await expect(service.deleteAccount('u1', 'ana@x.com')).resolves.toEqual({
      deleted: true,
    });

    expect(tx.voteReceipt.deleteMany).toHaveBeenCalledWith({ where: { voterId: 'u1' } });
    expect(tx.communityMembers.deleteMany).toHaveBeenCalledWith({ where: { memberId: 'u1' } });
    expect(tx.user.delete).toHaveBeenCalledWith({ where: { id: 'u1' } });
    expect(deleteUser).toHaveBeenCalledWith('u1');
  });

  it('never touches the anonymous ballots', async () => {
    const { service, tx } = setup();
    await service.deleteAccount('u1', 'ana@x.com');
    expect(tx).not.toHaveProperty('vote');
  });

  it('accepts the email in any case', async () => {
    const { service } = setup();
    await expect(service.deleteAccount('u1', '  ANA@x.com ')).resolves.toBeDefined();
  });

  it('refuses when the typed email is not the account email', async () => {
    const { service, prisma, deleteUser } = setup();
    await expect(service.deleteAccount('u1', 'other@x.com')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(prisma.$transaction).not.toHaveBeenCalled();
    expect(deleteUser).not.toHaveBeenCalled();
  });

  it('refuses while a subscription is still billing', async () => {
    const { service, prisma } = setup();
    prisma.subscription.findUnique.mockResolvedValue({
      status: 'active',
      cancelAtPeriodEnd: false,
    });
    await expect(service.deleteAccount('u1', 'ana@x.com')).rejects.toBeInstanceOf(
      ConflictException,
    );
    await expect(
      service.deleteAccount('u1', 'ana@x.com'),
    ).rejects.toMatchObject({
      response: { code: 'ACCOUNT_DELETE_SUBSCRIPTION' },
    });
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('allows it once the subscription is set to end', async () => {
    const { service, prisma } = setup();
    prisma.subscription.findUnique.mockResolvedValue({
      status: 'active',
      cancelAtPeriodEnd: true,
    });
    await expect(service.deleteAccount('u1', 'ana@x.com')).resolves.toBeDefined();
  });

  it('refuses to orphan a community that still has members', async () => {
    const { service, prisma } = setup();
    prisma.communityMembers.findMany.mockResolvedValue([
      { communityId: 'c1', community: { title: 'Home' } },
    ]);
    // 4 other members, 0 other admins.
    prisma.communityMembers.count
      .mockResolvedValueOnce(4)
      .mockResolvedValueOnce(0);

    await expect(service.deleteAccount('u1', 'ana@x.com')).rejects.toThrow(
      /only admin of "Home"/,
    );
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('says which community blocks it, so the app can link there', async () => {
    const { service, prisma } = setup();
    prisma.communityMembers.findMany.mockResolvedValue([
      { communityId: 'c1', community: { title: 'Home' } },
    ]);
    prisma.communityMembers.count
      .mockResolvedValueOnce(4)
      .mockResolvedValueOnce(0);

    await expect(
      service.deleteAccount('u1', 'ana@x.com'),
    ).rejects.toMatchObject({
      response: {
        code: 'ACCOUNT_DELETE_SOLE_ADMIN',
        communityId: 'c1',
        communityTitle: 'Home',
      },
    });
    // Only approved members keep a community going.
    expect(prisma.communityMembers.count).toHaveBeenNthCalledWith(1, {
      where: {
        communityId: 'c1',
        memberId: { not: 'u1' },
        memberStatus: 'APPROVED',
      },
    });
  });

  it('lets the last member of a community leave', async () => {
    const { service, prisma } = setup();
    prisma.communityMembers.findMany.mockResolvedValue([
      { communityId: 'c1', community: { title: 'Home' } },
    ]);
    prisma.communityMembers.count.mockResolvedValueOnce(0);

    await expect(service.deleteAccount('u1', 'ana@x.com')).resolves.toBeDefined();
  });

  it('retry still removes the login when the profile is already gone', async () => {
    const { service, prisma, deleteUser } = setup();
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(service.deleteAccount('u1', 'ana@x.com')).resolves.toEqual({
      deleted: true,
    });
    expect(deleteUser).toHaveBeenCalledWith('u1');
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('reports it when the login cannot be removed', async () => {
    const { service, deleteUser } = setup();
    deleteUser.mockResolvedValue({ error: { message: 'boom' } });
    await expect(service.deleteAccount('u1', 'ana@x.com')).rejects.toBeInstanceOf(
      BadGatewayException,
    );
  });
});

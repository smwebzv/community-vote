import { AuditService } from './audit.service';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

function setup() {
  const prisma = {
    auditLog: { create: jest.fn(), findMany: jest.fn(), count: jest.fn() },
    user: { findMany: jest.fn().mockResolvedValue([]) },
  };
  return { prisma, service: new AuditService(prisma as never) };
}

describe('AuditService', () => {
  it('writes who did what, where', async () => {
    const { prisma, service } = setup();
    prisma.auditLog.create.mockResolvedValue({});

    await service.record({
      communityId: 'c1',
      actorId: 'u1',
      action: 'election.closed',
      targetId: 'e1',
      details: { title: 'Cameras' },
    });

    expect(prisma.auditLog.create).toHaveBeenCalledWith({
      data: {
        communityId: 'c1',
        actorId: 'u1',
        action: 'election.closed',
        targetId: 'e1',
        details: { title: 'Cameras' },
      },
    });
  });

  it('never lets a logging failure break the admin action', async () => {
    const { prisma, service } = setup();
    prisma.auditLog.create.mockRejectedValue(new Error('db down'));

    await expect(
      service.record({ communityId: 'c1', actorId: 'u1', action: 'member.approved' }),
    ).resolves.toBeUndefined();
  });

  it('counts one thing one person did since a moment', async () => {
    const { prisma, service } = setup();
    prisma.auditLog.count.mockResolvedValue(3);
    const since = new Date('2026-12-10T10:00:00Z');

    await expect(service.countSince('u1', 'ballot.drafted', since)).resolves.toBe(3);

    expect(prisma.auditLog.count).toHaveBeenCalledWith({
      where: { actorId: 'u1', action: 'ballot.drafted', createdAt: { gte: since } },
    });
  });

  it('lists newest first with the actor name, and keeps deleted accounts', async () => {
    const { prisma, service } = setup();
    prisma.auditLog.findMany.mockResolvedValue([
      { id: 'a1', actorId: 'u1', action: 'x', targetId: null, details: null, createdAt: new Date() },
      { id: 'a2', actorId: 'gone', action: 'y', targetId: null, details: null, createdAt: new Date() },
    ]);
    prisma.user.findMany.mockResolvedValue([{ id: 'u1', name: 'Ana' }]);

    const rows = await service.list('c1');

    expect(prisma.auditLog.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { createdAt: 'desc' } }),
    );
    expect(rows.map((row) => row.actor)).toEqual(['Ana', 'Deleted account']);
  });

  it('caps how many rows one request can read', async () => {
    const { prisma, service } = setup();
    prisma.auditLog.findMany.mockResolvedValue([]);

    await service.list('c1', 100000);

    expect(prisma.auditLog.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 500 }),
    );
  });

  it('lists what was done to one election, oldest first', async () => {
    const { prisma, service } = setup();
    prisma.auditLog.findMany.mockResolvedValue([
      {
        id: 'a1',
        actorId: 'u1',
        action: 'election.created',
        targetId: 'e1',
        details: null,
        createdAt: new Date(),
      },
    ]);
    prisma.user.findMany.mockResolvedValue([{ id: 'u1', name: 'Ana' }]);

    const rows = await service.forTarget('c1', 'e1');

    expect(prisma.auditLog.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { communityId: 'c1', targetId: 'e1' },
        orderBy: { createdAt: 'asc' },
      }),
    );
    expect(rows[0].actor).toBe('Ana');
  });
});

import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import { RolesGuard } from './roles.guard';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { UsersController } from '../../users/users.controller';

jest.mock('../../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

function contextFor(params: Record<string, string>, userId = 'u1') {
  const request = { params, user: { id: userId } } as Record<string, unknown>;
  return {
    request,
    context: {
      switchToHttp: () => ({ getRequest: () => request }),
      getHandler: () => undefined,
      getClass: () => undefined,
    } as never,
  };
}

describe('RolesGuard', () => {
  const findFirst = jest.fn();
  const prisma = { communityMembers: { findFirst } };
  const reflector = { getAllAndOverride: jest.fn(() => ['ADMIN']) };
  const guard = new RolesGuard(
    reflector as unknown as Reflector,
    prisma as never,
  );

  beforeEach(() => findFirst.mockReset());

  it('lets an approved admin of the community through', async () => {
    findFirst.mockResolvedValue({
      memberRole: 'ADMIN',
      memberStatus: 'APPROVED',
    });
    const { context, request } = contextFor({ communityId: 'c1' });
    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request.dbUser).toBeDefined();
  });

  it('refuses an admin row that is not approved (self-rejected admin)', async () => {
    findFirst.mockResolvedValue({
      memberRole: 'ADMIN',
      memberStatus: 'REJECTED',
    });
    const { context } = contextFor({ communityId: 'c1' });
    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('refuses a plain voter on an admin route', async () => {
    findFirst.mockResolvedValue({
      memberRole: 'VOTER',
      memberStatus: 'APPROVED',
    });
    const { context } = contextFor({ communityId: 'c1' });
    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('refuses someone who is not in the community', async () => {
    findFirst.mockResolvedValue(null);
    const { context } = contextFor({ communityId: 'c1' });
    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('without a community, only counts approved admin rows', async () => {
    findFirst.mockResolvedValue(null);
    const { context } = contextFor({});
    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(findFirst).toHaveBeenCalledWith({
      where: { memberId: 'u1', memberRole: 'ADMIN', memberStatus: 'APPROVED' },
    });
  });
});

describe('GET /users/voters/:communityId', () => {
  // The member list holds every member's e-mail: it must stay admin-only.
  // Only read for its decorator metadata, never called.
  // eslint-disable-next-line @typescript-eslint/unbound-method
  const handler = UsersController.prototype.findAll;

  it('is guarded by RolesGuard', () => {
    expect(Reflect.getMetadata(GUARDS_METADATA, handler)).toContain(RolesGuard);
  });

  it('requires the ADMIN role', () => {
    expect(Reflect.getMetadata(ROLES_KEY, handler)).toEqual(['ADMIN']);
  });
});

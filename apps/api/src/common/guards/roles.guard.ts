import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { VoterRole, VoterStatus } from '../../../generated/prisma/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const communityId = request.params.communityId;
    const requiredRoles = this.reflector.getAllAndOverride<VoterRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles?.length) {
      return true;
    }
    
    const req = context.switchToHttp().getRequest();
    const authUser = req.user as { id: string } | undefined;

    if (!authUser?.id) {
      throw new ForbiddenException('Authentication required');
    }

    // Routes without :communityId (e.g. billing/seat counts) must not pick an
    // arbitrary membership - require the user to be an admin of *any* community.
    const membership = communityId
      ? await this.prisma.communityMembers.findFirst({
          where: { memberId: authUser.id, communityId },
        })
      : await this.prisma.communityMembers.findFirst({
          where: {
            memberId: authUser.id,
            memberRole: VoterRole.ADMIN,
            memberStatus: VoterStatus.APPROVED,
          },
        });

    if (!membership) {
      throw new ForbiddenException(
        communityId
          ? 'Not a member of this community'
          : 'Admin access required',
      );
    }

    // A pending or rejected row grants nothing, whatever its role. Plan
    // limits only count APPROVED admins, so this also stops an admin from
    // "rejecting" themselves to drop out of the seat/election counts.
    if (membership.memberStatus !== VoterStatus.APPROVED) {
      throw new ForbiddenException('Membership is not approved');
    }

    if (membership.memberRole === VoterRole.ADMIN) {
      req.dbUser = membership;
      return true;
    }

    if (!requiredRoles.includes(membership.memberRole)) {
      throw new ForbiddenException('Admin access required');
    }

    req.dbUser = membership;

    return true;
  }
}
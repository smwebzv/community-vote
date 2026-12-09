import { SetMetadata } from '@nestjs/common';
import { VoterRole } from '../../../generated/prisma/enums';

export const ROLES_KEY = 'roles';

export const Roles = (...roles: VoterRole[]) => SetMetadata(ROLES_KEY, roles);
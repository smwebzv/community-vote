import type * as Db from 'generated/prisma/enums';
import type {
  ElectionStatus,
  PackagePlan,
  VoterRole,
  VoterStatus,
} from '@community-vote/shared';

/**
 * The database's enums must hold the same values as the ones the site knows
 * (packages/shared/src/values.ts). A value added to or renamed in
 * schema.prisma fails this build until packages/shared has it too.
 */
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type Holds<T extends true> = T;

export type PrismaEnumsMatchShared = [
  Holds<Same<Db.ElectionStatus, ElectionStatus>>,
  Holds<Same<Db.VoterStatus, VoterStatus>>,
  Holds<Same<Db.VoterRole, VoterRole>>,
  Holds<Same<Db.PackagePlans, PackagePlan>>,
];

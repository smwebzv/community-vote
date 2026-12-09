import { VoterStatus } from 'generated/prisma/enums';
import { PrismaService } from 'src/prisma/prisma.service';
import type { Turnout } from '@community-vote/shared';

export type { Turnout };

/** The election fields turnout needs. */
export type TurnoutElection = {
  id: string;
  /** Approved members when voting ended; null while open or for old votes. */
  eligibleAtClose?: number | null;
};

export function toTurnout(voted: number, eligible: number): Turnout {
  const safeVoted = Math.max(0, voted);
  const safeEligible = Math.max(0, eligible);
  return {
    eligible: safeEligible,
    voted: safeVoted,
    percent:
      safeEligible > 0 ? Math.round((safeVoted / safeEligible) * 100) : 0,
  };
}

const approvedMembers = (prisma: PrismaService, communityId: string) =>
  prisma.communityMembers.count({
    where: { communityId, memberStatus: VoterStatus.APPROVED },
  });

/**
 * People who may vote, and how many already have, per election in a
 * community. A closed vote keeps the member count of the moment it ended;
 * an open one (or one closed before that count was kept) uses today's.
 */
export async function turnoutByElection(
  prisma: PrismaService,
  communityId: string,
  elections: TurnoutElection[],
): Promise<Map<string, Turnout>> {
  const out = new Map<string, Turnout>();
  if (elections.length === 0) return out;

  const needsLiveCount = elections.some(
    (election) => typeof election.eligibleAtClose !== 'number',
  );
  const [current, rows] = await Promise.all([
    needsLiveCount ? approvedMembers(prisma, communityId) : 0,
    // One receipt per member per election: counting them is counting voters.
    prisma.voteReceipt.groupBy({
      by: ['electionId'],
      where: { electionId: { in: elections.map((election) => election.id) } },
      _count: { _all: true },
    }),
  ]);
  const votedBy = new Map<string, number>();
  for (const row of rows) {
    votedBy.set(row.electionId, row._count._all);
  }
  for (const election of elections) {
    const eligible =
      typeof election.eligibleAtClose === 'number'
        ? election.eligibleAtClose
        : current;
    out.set(election.id, toTurnout(votedBy.get(election.id) ?? 0, eligible));
  }
  return out;
}

export async function turnoutForElection(
  prisma: PrismaService,
  communityId: string,
  election: TurnoutElection,
): Promise<Turnout> {
  const map = await turnoutByElection(prisma, communityId, [election]);
  return map.get(election.id) ?? toTurnout(0, 0);
}

/**
 * What closing a vote stores: when it ended and how many members could vote
 * at that moment. Every path that sets an election to CLOSED spreads this in.
 */
export async function closingSnapshot(
  prisma: PrismaService,
  communityId: string | null,
  closedAt: Date,
): Promise<{ closedAt: Date; eligibleAtClose: number | null }> {
  return {
    closedAt,
    eligibleAtClose: communityId
      ? await approvedMembers(prisma, communityId)
      : null,
  };
}

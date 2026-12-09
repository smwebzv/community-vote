import { PrismaService } from 'src/prisma/prisma.service';

/**
 * Detaches ballots from the receipts they were written with.
 *
 * A receipt and its ballot rows are written in ONE transaction, so Postgres
 * stamps them with the same hidden transaction id (`xmin`). Anyone with direct
 * database access could join the two on it and learn who voted for what.
 *
 * This rewrites every ballot row of an election in a single, separate
 * transaction: the old rows are deleted and the same choices are inserted again
 * in random order with fresh ids. The new rows carry the scrub's `xmin`, which
 * matches no receipt, and the old rows (with the matching `xmin`) are dead and
 * removed by VACUUM. The tally never changes.
 *
 * Safe to run any time and as often as wanted, also while voting is open.
 * Returns how many ballot rows were rewritten.
 */
export async function scrubBallots(
  prisma: PrismaService,
  electionId: string,
): Promise<number> {
  return prisma.$transaction(async (tx) => {
    // Serialises with castVote's inserts for this election only.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${'ballots:' + electionId}))`;

    const ballots = await tx.vote.findMany({
      where: { electionId },
      select: { questionId: true, candidateId: true },
    });
    if (ballots.length === 0) return 0;

    await tx.vote.deleteMany({ where: { electionId } });
    await tx.vote.createMany({
      data: shuffle(ballots).map((ballot) => ({ electionId, ...ballot })),
    });
    return ballots.length;
  });
}

/** Fisher-Yates with a CSPRNG, so the order says nothing about arrival order. */
export function shuffle<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomBelow(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function randomBelow(max: number): number {
  // Rejection sampling avoids modulo bias.
  const limit = Math.floor(0xffffffff / max) * max;
  const buffer = new Uint32Array(1);
  let value: number;
  do {
    crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);
  return value % max;
}

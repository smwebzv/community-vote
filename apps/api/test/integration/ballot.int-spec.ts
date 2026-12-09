/**
 * Runs against a REAL Postgres (set TEST_DATABASE_URL, a throw-away database
 * with every migration applied). Mocks cannot prove these properties:
 *   - one member can never vote twice, even with racing requests;
 *   - the database itself holds no link between a voter and a choice;
 *   - the cron advisory lock admits exactly one instance.
 */
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client';
import { VoteService } from '../../src/vote/vote.service';
import { runExclusive } from '../../src/common/cron-lock';
import { scrubBallots } from '../../src/vote/ballot-scrub';

const url = process.env.TEST_DATABASE_URL;
const describeDb = url ? describe : describe.skip;

describeDb('anonymous ballots (real Postgres)', () => {
  let pool: Pool;
  let prisma: PrismaClient;
  let votes: VoteService;

  const day = 86_400_000;

  beforeAll(async () => {
    pool = new Pool({ connectionString: url });
    prisma = new PrismaClient({ adapter: new PrismaPg(pool) });
    votes = new VoteService(prisma as never);
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await pool.end();
  });

  beforeEach(async () => {
    await pool.query(
      'TRUNCATE "Vote","VoteReceipt","VoteInvite","Candidate","Question","Election","CommunityMembers","Community","User" CASCADE',
    );
    await prisma.user.createMany({
      data: [
        { id: 'u1', name: 'Ana', email: 'a@x.com' },
        { id: 'u2', name: 'Ben', email: 'b@x.com' },
      ],
    });
    await prisma.community.create({ data: { id: 'c1', title: 'Home' } });
    await prisma.communityMembers.createMany({
      data: [
        { memberId: 'u1', communityId: 'c1', memberStatus: 'APPROVED' },
        { memberId: 'u2', communityId: 'c1', memberStatus: 'APPROVED' },
      ],
    });
    await prisma.election.create({
      data: {
        id: 'e1',
        title: 'Cameras',
        status: 'LIVE',
        communityId: 'c1',
        startDate: new Date(Date.now() - day),
        endDate: new Date(Date.now() + day),
      },
    });
    await prisma.question.create({
      data: { id: 'q1', electionId: 'e1', title: 'Install?' },
    });
    await prisma.candidate.createMany({
      data: [
        { id: 'yes', electionId: 'e1', questionId: 'q1', name: 'Yes' },
        { id: 'no', electionId: 'e1', questionId: 'q1', name: 'No' },
      ],
    });
  });

  const dto = (candidateId: string) => ({
    electionId: 'e1',
    communityId: 'c1',
    candidateId,
  });

  it('stores one receipt and one anonymous ballot row per vote', async () => {
    await votes.submitVote(dto('yes'), 'u1');

    expect(await prisma.voteReceipt.count()).toBe(1);
    expect(await prisma.vote.count()).toBe(1);
  });

  it('lets a member vote only once, even when requests race', async () => {
    const attempts = await Promise.allSettled(
      Array.from({ length: 8 }, () => votes.submitVote(dto('yes'), 'u1')),
    );

    expect(attempts.filter((a) => a.status === 'fulfilled')).toHaveLength(1);
    expect(await prisma.voteReceipt.count()).toBe(1);
    expect(await prisma.vote.count()).toBe(1);
  });

  it('has no column anywhere that links a voter to a choice', async () => {
    const { rows } = await pool.query(
      `SELECT column_name FROM information_schema.columns WHERE table_name = 'Vote'`,
    );
    const columns = rows.map((r) => r.column_name).sort();

    expect(columns).toEqual(['candidateId', 'electionId', 'id', 'questionId']);
  });

  it('does not let the ballot row be matched to the receipt by id or time', async () => {
    await votes.submitVote(dto('yes'), 'u1');
    const [vote] = await prisma.vote.findMany();
    const [receipt] = await prisma.voteReceipt.findMany();

    expect(vote.id).not.toBe(receipt.id);
    expect(vote).not.toHaveProperty('createdAt');
    expect(vote).not.toHaveProperty('voterId');
  });

  it('counts voters from receipts and choices from ballots', async () => {
    await votes.submitVote(dto('yes'), 'u1');
    await votes.submitVote(dto('no'), 'u2');

    const tally = await prisma.vote.groupBy({
      by: ['candidateId'],
      _count: { _all: true },
    });
    expect(Object.fromEntries(tally.map((t) => [t.candidateId, t._count._all]))).toEqual({
      yes: 1,
      no: 1,
    });
    expect(await prisma.voteReceipt.count()).toBe(2);
  });

  describe('detaching ballots from receipts (the xmin leak)', () => {
    /** Who voted for what, recovered the way someone with DB access would. */
    const joinOnXmin = async () => {
      const { rows } = await pool.query(`
        SELECT r."voterId", v."candidateId"
        FROM "VoteReceipt" r JOIN "Vote" v ON v.xmin = r.xmin`);
      return rows;
    };

    it('proves the leak exists before a scrub', async () => {
      await votes.submitVote(dto('yes'), 'u1');
      await votes.submitVote(dto('no'), 'u2');

      const leaked = await joinOnXmin();
      expect(leaked).toEqual(
        expect.arrayContaining([
          { voterId: 'u1', candidateId: 'yes' },
          { voterId: 'u2', candidateId: 'no' },
        ]),
      );
    });

    it('closes the leak: no ballot shares a transaction with any receipt', async () => {
      await votes.submitVote(dto('yes'), 'u1');
      await votes.submitVote(dto('no'), 'u2');

      await expect(scrubBallots(prisma as never, 'e1')).resolves.toBe(2);

      expect(await joinOnXmin()).toEqual([]);
    });

    it('never changes the tally', async () => {
      await votes.submitVote(dto('yes'), 'u1');
      await votes.submitVote(dto('no'), 'u2');
      const tally = () =>
        pool.query(
          `SELECT "candidateId", count(*)::int n FROM "Vote" GROUP BY 1 ORDER BY 1`,
        );
      const before = (await tally()).rows;

      await scrubBallots(prisma as never, 'e1');
      await scrubBallots(prisma as never, 'e1');

      expect((await tally()).rows).toEqual(before);
    });

    it('gives every ballot a fresh id', async () => {
      await votes.submitVote(dto('yes'), 'u1');
      const before = (await prisma.vote.findMany()).map((v) => v.id);

      await scrubBallots(prisma as never, 'e1');
      const after = (await prisma.vote.findMany()).map((v) => v.id);

      expect(after).toHaveLength(1);
      expect(after[0]).not.toBe(before[0]);
    });

    it('is safe while members are still voting', async () => {
      await prisma.user.createMany({
        data: Array.from({ length: 6 }, (_, i) => ({
          id: `w${i}`,
          name: `W${i}`,
          email: `w${i}@x.com`,
        })),
      });
      await prisma.communityMembers.createMany({
        data: Array.from({ length: 6 }, (_, i) => ({
          memberId: `w${i}`,
          communityId: 'c1',
          memberStatus: 'APPROVED' as const,
        })),
      });

      await Promise.all([
        ...Array.from({ length: 6 }, (_, i) =>
          votes.submitVote(dto(i % 2 ? 'yes' : 'no'), `w${i}`),
        ),
        scrubBallots(prisma as never, 'e1'),
        scrubBallots(prisma as never, 'e1'),
      ]);
      await scrubBallots(prisma as never, 'e1');

      expect(await prisma.voteReceipt.count()).toBe(6);
      expect(await prisma.vote.count()).toBe(6);
      expect(await joinOnXmin()).toEqual([]);
    });
  });

  it('forbids a duplicate membership', async () => {
    await expect(
      prisma.communityMembers.create({
        data: { memberId: 'u1', communityId: 'c1' },
      }),
    ).rejects.toMatchObject({ code: 'P2002' });
  });

  it('runs a cron job on exactly one instance at a time', async () => {
    let running = 0;
    let peak = 0;
    let executed = 0;
    const job = async () => {
      executed += 1;
      running += 1;
      peak = Math.max(peak, running);
      await new Promise((resolve) => setTimeout(resolve, 150));
      running -= 1;
    };

    const results = await Promise.all(
      Array.from({ length: 5 }, () => runExclusive(prisma as never, 'test-job', job)),
    );

    expect(results.filter(Boolean)).toHaveLength(1);
    expect(executed).toBe(1);
    expect(peak).toBe(1);
    // ...and the lock is free again afterwards.
    await expect(runExclusive(prisma as never, 'test-job', job)).resolves.toBe(true);
  });
});

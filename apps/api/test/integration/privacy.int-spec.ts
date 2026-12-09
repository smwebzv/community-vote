/**
 * Real Postgres (TEST_DATABASE_URL). Proves what mocks cannot: the audit log is
 * truly append-only, and deleting an account leaves the results untouched.
 */
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client';
import { AuditService } from '../../src/audit/audit.service';
import { PrivacyService } from '../../src/privacy/privacy.service';
import { VoteService } from '../../src/vote/vote.service';

const url = process.env.TEST_DATABASE_URL;
const describeDb = url ? describe : describe.skip;

describeDb('privacy and audit (real Postgres)', () => {
  let pool: Pool;
  let prisma: PrismaClient;
  let audit: AuditService;
  let privacy: PrivacyService;
  let votes: VoteService;
  const deleteUser = jest.fn().mockResolvedValue({ error: null });
  const day = 86_400_000;

  beforeAll(() => {
    pool = new Pool({ connectionString: url });
    prisma = new PrismaClient({ adapter: new PrismaPg(pool) });
    audit = new AuditService(prisma as never);
    privacy = new PrivacyService(prisma as never, {
      getAdminClient: () => ({ auth: { admin: { deleteUser } } }),
    } as never);
    votes = new VoteService(prisma as never);
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await pool.end();
  });

  beforeEach(async () => {
    deleteUser.mockClear();
    await pool.query(
      'TRUNCATE "AuditLog","Vote","VoteReceipt","VoteInvite","Candidate","Question","Election","CommunityMembers","Community","Subscription","User" CASCADE',
    );
    await prisma.user.createMany({
      data: [
        { id: 'admin', name: 'Admin', email: 'admin@x.com' },
        { id: 'u1', name: 'Ana', email: 'ana@x.com' },
        { id: 'u2', name: 'Ben', email: 'ben@x.com' },
      ],
    });
    await prisma.community.create({ data: { id: 'c1', title: 'Home' } });
    await prisma.communityMembers.createMany({
      data: [
        { memberId: 'admin', communityId: 'c1', memberRole: 'ADMIN', memberStatus: 'APPROVED' },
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
    await prisma.question.create({ data: { id: 'q1', electionId: 'e1', title: 'Install?' } });
    await prisma.candidate.createMany({
      data: [
        { id: 'yes', electionId: 'e1', questionId: 'q1', name: 'Yes' },
        { id: 'no', electionId: 'e1', questionId: 'q1', name: 'No' },
      ],
    });
  });

  describe('audit log', () => {
    it('stores and lists entries, newest first, with the actor name', async () => {
      await audit.record({ communityId: 'c1', actorId: 'admin', action: 'election.created', targetId: 'e1' });
      await audit.record({ communityId: 'c1', actorId: 'admin', action: 'election.closed', targetId: 'e1' });

      const rows = await audit.list('c1');

      expect(rows.map((r) => r.action)).toEqual(['election.closed', 'election.created']);
      expect(rows[0].actor).toBe('Admin');
    });

    it('cannot be edited', async () => {
      await audit.record({ communityId: 'c1', actorId: 'admin', action: 'election.created' });

      await expect(
        pool.query(`UPDATE "AuditLog" SET "action" = 'nothing happened'`),
      ).rejects.toThrow(/append-only/);
    });

    it('keeps the history when the actor deletes their account', async () => {
      await audit.record({ communityId: 'c1', actorId: 'u1', action: 'member.approved' });
      await privacy.deleteAccount('u1', 'ana@x.com');

      const rows = await audit.list('c1');
      expect(rows).toHaveLength(1);
      expect(rows[0].actor).toBe('Deleted account');
    });
  });

  describe('account deletion', () => {
    const vote = (candidateId: string, voter: string) =>
      votes.submitVote({ electionId: 'e1', communityId: 'c1', candidateId }, voter);

    it('removes the person but leaves the results exactly as they were', async () => {
      await vote('yes', 'u1');
      await vote('no', 'u2');
      const tally = () =>
        pool.query(`SELECT "candidateId", count(*)::int n FROM "Vote" GROUP BY 1 ORDER BY 1`);
      const before = (await tally()).rows;

      await privacy.deleteAccount('u1', 'ana@x.com');

      expect((await tally()).rows).toEqual(before);
      expect(await prisma.user.findUnique({ where: { id: 'u1' } })).toBeNull();
      expect(await prisma.voteReceipt.count({ where: { voterId: 'u1' } })).toBe(0);
      expect(await prisma.communityMembers.count({ where: { memberId: 'u1' } })).toBe(0);
      expect(deleteUser).toHaveBeenCalledWith('u1');
    });

    it('leaves other members untouched', async () => {
      await vote('no', 'u2');
      await privacy.deleteAccount('u1', 'ana@x.com');

      expect(await prisma.user.findUnique({ where: { id: 'u2' } })).not.toBeNull();
      expect(await prisma.voteReceipt.count({ where: { voterId: 'u2' } })).toBe(1);
    });

    it('is refused for the only admin of a community with members', async () => {
      await expect(privacy.deleteAccount('admin', 'admin@x.com')).rejects.toThrow(
        /only admin of "Home"/,
      );
      expect(await prisma.user.findUnique({ where: { id: 'admin' } })).not.toBeNull();
    });

    it('is refused while a subscription is billing', async () => {
      await prisma.subscription.create({
        data: { userId: 'u1', plan: 'PRO', status: 'active', cancelAtPeriodEnd: false },
      });

      await expect(privacy.deleteAccount('u1', 'ana@x.com')).rejects.toThrow(
        /Cancel your subscription/,
      );
      expect(await prisma.user.findUnique({ where: { id: 'u1' } })).not.toBeNull();
    });

    it('exports what is held, without any choice', async () => {
      await vote('yes', 'u1');

      const data = await privacy.exportData('u1');

      expect(data.account.email).toBe('ana@x.com');
      expect(data.communities).toHaveLength(1);
      expect(data.votesCast).toHaveLength(1);
      expect(JSON.stringify(data)).not.toMatch(/candidate|"yes"/i);
    });
  });
});


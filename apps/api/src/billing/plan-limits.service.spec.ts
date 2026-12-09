import { PlanLimitsService } from './plan-limits.service';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

type Plan = 'FREE' | 'PRO' | 'BUSINESS';
type Member = {
  id: string;
  memberId: string;
  communityId: string;
  memberRole: 'ADMIN' | 'VOTER';
  memberStatus: 'APPROVED' | 'PENDING';
};
type Election = {
  id: string;
  communityId: string;
  title: string;
  status: string;
};
type Pass = {
  id: string;
  userId: string | null;
  voters: number;
  electionId: string | null;
  usedAt: Date | null;
  revokedAt?: Date | null;
  createdAt: Date;
};

/**
 * A small in-memory database answering exactly the queries the service
 * makes, so the tests read as situations ("Free, 20 voters, one pass")
 * instead of lists of mocked return values.
 */
function fakeDb() {
  const state = {
    plans: {} as Record<string, Plan>,
    members: [] as Member[],
    elections: [] as Election[],
    passes: [] as Pass[],
  };
  const passOf = (electionId: string) =>
    state.passes.find((p) => p.electionId === electionId) ?? null;
  const matchesPass = (p: Pass, where: any) =>
    (where.id === undefined || p.id === where.id) &&
    (where.userId === undefined || p.userId === where.userId) &&
    (where.electionId === undefined || p.electionId === where.electionId) &&
    (where.revokedAt === undefined ||
      (p.revokedAt ?? null) === where.revokedAt) &&
    (where.voters?.gte === undefined || p.voters >= where.voters.gte);

  const prisma = {
    user: {
      findUnique: jest.fn(async ({ where }: any) => ({
        packagePlan: state.plans[where.id] ?? 'FREE',
      })),
    },
    communityMembers: {
      findFirst: jest.fn(
        async ({ where }: any) =>
          state.members.find(
            (m) => m.id === where.id && m.communityId === where.communityId,
          ) ?? null,
      ),
      count: jest.fn(
        async ({ where }: any) =>
          state.members.filter(
            (m) =>
              m.communityId === where.communityId &&
              m.memberStatus === where.memberStatus,
          ).length,
      ),
      findMany: jest.fn(async ({ where, select }: any) => {
        const planIn = (where as { member?: { packagePlan?: { in?: Plan[] } } })
          .member?.packagePlan?.in;
        const rows = state.members.filter(
          (m) =>
            (where.memberId === undefined ||
              typeof where.memberId !== 'string' ||
              m.memberId === where.memberId) &&
            (where.memberId?.not === undefined ||
              m.memberId !== where.memberId.not) &&
            (where.memberRole === undefined ||
              m.memberRole === where.memberRole) &&
            m.memberStatus === where.memberStatus &&
            (planIn === undefined ||
              planIn.includes(state.plans[m.memberId] ?? 'FREE')) &&
            (where.communityId === undefined ||
              (typeof where.communityId === 'string'
                ? m.communityId === where.communityId
                : where.communityId.in.includes(m.communityId))),
        );
        if (select.member) {
          return rows.map((m) => ({
            member: { packagePlan: state.plans[m.memberId] ?? 'FREE' },
          }));
        }
        return rows.map((m) => ({
          communityId: m.communityId,
          memberId: m.memberId,
        }));
      }),
    },
    election: {
      count: jest.fn(
        async ({ where }: any) =>
          state.elections.filter(
            (e) =>
              where.communityId.in.includes(e.communityId) &&
              where.status.in.includes(e.status) &&
              (where.votePass?.is !== null || passOf(e.id) === null) &&
              (where.id?.not === undefined || e.id !== where.id.not),
          ).length,
      ),
      findMany: jest.fn(async ({ where }: any) =>
        state.elections
          .filter(
            (e) =>
              e.communityId === where.communityId &&
              where.status.in.includes(e.status),
          )
          .map((e) => ({
            title: e.title,
            votePass: passOf(e.id) ? { voters: passOf(e.id)!.voters } : null,
          })),
      ),
    },
    votePass: {
      findUnique: jest.fn(async ({ where }: any) => passOf(where.electionId)),
      findFirst: jest.fn(async ({ where }: any) => {
        const found = state.passes
          .filter((p) => matchesPass(p, where))
          .sort(
            (a, b) =>
              a.voters - b.voters ||
              a.createdAt.getTime() - b.createdAt.getTime(),
          );
        return found[0] ?? null;
      }),
      updateMany: jest.fn(async ({ where, data }: any) => {
        const rows = state.passes.filter((p) => matchesPass(p, where));
        rows.forEach((p) => Object.assign(p, data));
        return { count: rows.length };
      }),
    },
  };
  return { state, prisma };
}

describe('PlanLimitsService', () => {
  let db: ReturnType<typeof fakeDb>;
  let service: PlanLimitsService;

  /** Community c1 run by `admin`, with `voters` approved members in all. */
  const community = (voters: number, plan: Plan = 'FREE') => {
    db.state.plans.admin = plan;
    db.state.members.push({
      id: 'row-admin',
      memberId: 'admin',
      communityId: 'c1',
      memberRole: 'ADMIN',
      memberStatus: 'APPROVED',
    });
    for (let i = 1; i < voters; i++) {
      db.state.members.push({
        id: `row-${i}`,
        memberId: `m${i}`,
        communityId: 'c1',
        memberRole: 'VOTER',
        memberStatus: 'APPROVED',
      });
    }
  };
  const pass = (id: string, voters: number, electionId: string | null = null) =>
    db.state.passes.push({
      id,
      userId: 'admin',
      voters,
      electionId,
      usedAt: electionId ? new Date() : null,
      createdAt: new Date(db.state.passes.length * 1000),
    });
  const runningVote = (id: string, status = 'LIVE') =>
    db.state.elections.push({
      id,
      communityId: 'c1',
      title: `Vote ${id}`,
      status,
    });

  beforeEach(() => {
    db = fakeDb();
    service = new PlanLimitsService(db.prisma as any);
  });

  describe('checkVote', () => {
    it('lets Free run a vote of up to 15 voters', async () => {
      community(15);
      await expect(service.checkVote('admin', 'c1')).resolves.toEqual({
        claim: null,
        release: null,
      });
    });

    it('refuses a bigger vote on Free and says which pass would cover it', async () => {
      community(20);
      await expect(service.checkVote('admin', 'c1')).rejects.toMatchObject({
        response: {
          code: 'PLAN_LIMIT_VOTERS',
          voters: 20,
          cap: 15,
          votePass: 50,
          plan: 'Free',
        },
      });
    });

    it('uses the smallest unused pass that fits', async () => {
      community(20);
      pass('big', 250);
      pass('small', 50);
      await expect(service.checkVote('admin', 'c1')).resolves.toEqual({
        claim: 'small',
        release: null,
      });
    });

    it('never uses a refunded pass', async () => {
      community(20);
      pass('refunded', 50);
      db.state.passes[0].revokedAt = new Date();
      await expect(service.checkVote('admin', 'c1')).rejects.toMatchObject({
        response: { code: 'PLAN_LIMIT_VOTERS', votePass: 50 },
      });
    });

    it('asks for the 250 pass when a 50 one is too small', async () => {
      community(60);
      pass('small', 50);
      await expect(service.checkVote('admin', 'c1')).rejects.toMatchObject({
        response: { code: 'PLAN_LIMIT_VOTERS', votePass: 250 },
      });
    });

    it('has no pass to offer above 250 voters', async () => {
      community(251, 'BUSINESS');
      await expect(service.checkVote('admin', 'c1')).rejects.toMatchObject({
        response: { code: 'PLAN_LIMIT_VOTERS', cap: 250, votePass: null },
      });
    });

    it('covers a community by the biggest plan among its admins', async () => {
      community(40); // the acting admin is on Free
      db.state.plans.coadmin = 'PRO';
      db.state.members.push({
        id: 'row-co',
        memberId: 'coadmin',
        communityId: 'c1',
        memberRole: 'ADMIN',
        memberStatus: 'APPROVED',
      });
      await expect(service.checkVote('admin', 'c1')).resolves.toEqual({
        claim: null,
        release: null,
      });
    });

    it('keeps Free to one vote at a time, unless a pass pays for the second', async () => {
      community(5);
      runningVote('e1');
      await expect(service.checkVote('admin', 'c1')).rejects.toMatchObject({
        response: { code: 'PLAN_LIMIT_ELECTIONS', votePass: 50 },
      });

      pass('p', 50);
      await expect(service.checkVote('admin', 'c1')).resolves.toEqual({
        claim: 'p',
        release: null,
      });
    });

    it('lets a Free co-admin run more votes in a community a Pro admin covers', async () => {
      community(5);
      db.state.plans.owner = 'PRO';
      db.state.members.push({
        id: 'row-owner',
        memberId: 'owner',
        communityId: 'c1',
        memberRole: 'ADMIN',
        memberStatus: 'APPROVED',
      });
      runningVote('e1');
      await expect(service.checkVote('admin', 'c1')).resolves.toEqual({
        claim: null,
        release: null,
      });
    });

    it("does not count a covered community's votes against the co-admin's own Free slot", async () => {
      community(5);
      db.state.plans.owner = 'PRO';
      db.state.members.push({
        id: 'row-owner',
        memberId: 'owner',
        communityId: 'c1',
        memberRole: 'ADMIN',
        memberStatus: 'APPROVED',
      });
      runningVote('e1');
      // The co-admin's own community, where only they (Free) are admin.
      db.state.members.push({
        id: 'row-admin-c2',
        memberId: 'admin',
        communityId: 'c2',
        memberRole: 'ADMIN',
        memberStatus: 'APPROVED',
      });
      await expect(service.checkVote('admin', 'c2')).resolves.toEqual({
        claim: null,
        release: null,
      });

      db.state.elections.push({
        id: 'e2',
        communityId: 'c2',
        title: 'Vote e2',
        status: 'LIVE',
      });
      await expect(service.checkVote('admin', 'c2')).rejects.toMatchObject({
        response: { code: 'PLAN_LIMIT_ELECTIONS' },
      });
    });

    it('does not count a vote paid once against the Free slot', async () => {
      community(5);
      runningVote('paid');
      pass('used', 50, 'paid');
      await expect(service.checkVote('admin', 'c1')).resolves.toEqual({
        claim: null,
        release: null,
      });
    });

    it('does not count the vote being edited', async () => {
      community(5);
      runningVote('e1', 'DRAFT');
      await expect(service.checkVote('admin', 'c1', 'e1')).resolves.toEqual({
        claim: null,
        release: null,
      });
    });

    it('needs nothing more for an edited vote whose pass still fits', async () => {
      community(30);
      runningVote('e1', 'DRAFT');
      pass('used', 50, 'e1');
      await expect(service.checkVote('admin', 'c1', 'e1')).resolves.toEqual({
        claim: null,
        release: null,
      });
    });

    it('swaps in a bigger pass when the vote outgrew its own', async () => {
      community(80);
      runningVote('e1', 'DRAFT');
      pass('used', 50, 'e1');
      pass('bigger', 250);
      await expect(service.checkVote('admin', 'c1', 'e1')).resolves.toEqual({
        claim: 'bigger',
        release: 'used',
      });
    });
  });

  describe('applyCover', () => {
    it('gives the old pass back, then attaches the new one', async () => {
      pass('used', 50, 'e1');
      pass('bigger', 250);
      await service.applyCover(db.prisma as any, 'e1', {
        claim: 'bigger',
        release: 'used',
      });
      const byId = Object.fromEntries(db.state.passes.map((p) => [p.id, p]));
      expect(byId.used).toMatchObject({ electionId: null, usedAt: null });
      expect(byId.bigger.electionId).toBe('e1');
      expect(byId.bigger.usedAt).toBeInstanceOf(Date);
    });

    it('fails when the pass was used by another save in the meantime', async () => {
      pass('p', 50, 'other');
      await expect(
        service.applyCover(db.prisma as any, 'e1', {
          claim: 'p',
          release: null,
        }),
      ).rejects.toMatchObject({ status: 409 });
    });
  });

  describe('assertCanApproveMember', () => {
    const pending = () =>
      db.state.members.push({
        id: 'row-new',
        memberId: 'newbie',
        communityId: 'c1',
        memberRole: 'VOTER',
        memberStatus: 'PENDING',
      });

    it('has no member limit while no vote is scheduled or open', async () => {
      community(200);
      pending();
      await expect(
        service.assertCanApproveMember('c1', 'row-new'),
      ).resolves.toMatchObject({ id: 'row-new' });
    });

    it('refuses to overfill a running vote', async () => {
      community(15);
      runningVote('e1');
      pending();
      await expect(
        service.assertCanApproveMember('c1', 'row-new'),
      ).rejects.toMatchObject({
        response: {
          code: 'PLAN_LIMIT_RUNNING_VOTE',
          voters: 15,
          title: 'Vote e1',
        },
      });
    });

    it('counts the pass of a running vote', async () => {
      community(15);
      runningVote('e1', 'DRAFT');
      pass('used', 50, 'e1');
      pending();
      await expect(
        service.assertCanApproveMember('c1', 'row-new'),
      ).resolves.toBeDefined();
    });

    it('never blocks someone already approved', async () => {
      community(15);
      runningVote('e1');
      await expect(
        service.assertCanApproveMember('c1', 'row-1'),
      ).resolves.toBeDefined();
    });

    it('says when the member does not exist', async () => {
      community(3);
      await expect(
        service.assertCanApproveMember('c1', 'nope'),
      ).rejects.toMatchObject({ status: 404 });
    });
  });

  describe('seatMemberIds', () => {
    it('counts approved members across communities, the admin excepted', async () => {
      community(4);
      await expect(service.seatsUsed('admin')).resolves.toBe(3);
    });
  });
});

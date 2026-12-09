import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { AdminService } from './admin.service';
import { MailService } from 'src/mail/mail.service';
import { VoteInvitesService } from 'src/vote-invites/vote-invites.service';
import { ResultsShareService } from 'src/elections/results-share.service';
import { PlanLimitsService } from 'src/billing/plan-limits.service';
import { AuditService } from 'src/audit/audit.service';
import { ElectionStatus } from 'generated/prisma/enums';
import { AddElectionDto } from './dto/election-create';

/** What a mocked prisma write was called with, typed for the assertions. */
const writeData = (fn: jest.Mock) =>
  (fn.mock.calls[0] as [{ data: Record<string, unknown> }])[0].data;

jest.mock('@nestjs-modules/mailer', () => ({ MailerService: class MailerService {} }));
jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));
jest.mock('../vote/ballot-scrub', () => ({
  scrubBallots: jest.fn().mockResolvedValue(0),
}));


describe('AdminService', () => {
  let service: AdminService;
  const planLimits = {
    checkVote: jest.fn(),
    applyCover: jest.fn(),
    assertCanApproveMember: jest.fn(),
    seatsUsed: jest.fn(),
  };
  const covered = { claim: null, release: null };
  const mail = {
    sendInvite: jest.fn(),
    notifyMemberApproved: jest.fn(),
    notifyMemberPromoted: jest.fn(),
  };
  const audit = {
    record: jest.fn(),
    forTarget: jest.fn().mockResolvedValue([]),
  };
  let prisma = {
    user: {
      update: jest.fn(),
    },
    communityMembers: {
      updateMany: jest.fn(),
      findFirst: jest.fn(),
      count: jest.fn().mockResolvedValue(0),
    },
    voteReceipt: {
      groupBy: jest.fn().mockResolvedValue([]),
    },
    election: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      create: jest.fn(),
    },
    question: {
      create: jest.fn().mockResolvedValue({ id: 'q1' }),
      deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
    },
    // Interactive transactions run on the same mock.
    $transaction: jest.fn(),
  };
  beforeEach(async () => {
    jest.clearAllMocks();
    prisma.$transaction.mockImplementation((fn: (tx: unknown) => unknown) =>
      fn(prisma),
    );
    planLimits.checkVote.mockResolvedValue(covered);
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminService,
        { provide: PrismaService, useValue: prisma },
        { provide: MailService, useValue: mail },
        {
          provide: VoteInvitesService,
          useValue: { dispatchForElection: jest.fn() },
        },
        {
          provide: ResultsShareService,
          useValue: { dispatchClosed: jest.fn() },
        },
        { provide: PlanLimitsService, useValue: planLimits },
        { provide: AuditService, useValue: audit },
      ],
    }).compile();

    service = module.get<AdminService>(AdminService);
  });

  describe('updateElection', () => {
    it('throws NotFoundException when election does not exist', async () => {
      prisma.election.findFirst.mockResolvedValue(null);

      await expect(
        service.updateElection(
          {
            title: 'test',
            description: 'desc',
            status: ElectionStatus.DRAFT,
            startDate: new Date('2026-06-15'),
            endDate: new Date('2026-06-25'),
            candidates: [],
          },
          'election-1',
          'community-1',
          'admin-1',
        ),
      ).rejects.toMatchObject({
        response: {
          message: 'Election not found or is not in DRAFT status',
        },
      });
    });

    it('successfully updates election', async () => {
      const data: any = {
        title: 'title 1',
        description: 'description 1',
        status: ElectionStatus.DRAFT,
        startDate: '2026-06-15',
        endDate: '2026-06-25',
        candidates: [{ name: 'Test' }, { name: 'Test 2' }],
      };

      prisma.election.findFirst.mockResolvedValue({
        id: 'election-1',
        status: ElectionStatus.DRAFT,
      });

      prisma.election.update.mockResolvedValue({
        id: 'election-1',
        ...data,
      });

      const result = await service.updateElection(
        data,
        'election-1',
        'community-1',
        'admin-1',
      );

      expect(result.id).toBe('election-1');
    });

    it('checks the plan for a vote that is still to run, counting this vote', async () => {
      prisma.election.findFirst.mockResolvedValue({
        id: 'election-1',
        status: ElectionStatus.DRAFT,
      });
      prisma.election.update.mockResolvedValue({
        id: 'election-1',
        status: ElectionStatus.DRAFT,
      });
      const cover = { claim: 'pass-2', release: 'pass-1' };
      planLimits.checkVote.mockResolvedValue(cover);

      await service.updateElection(
        {
          title: 't',
          startDate: new Date(Date.now() + 86_400_000),
          endDate: new Date(Date.now() + 3 * 86_400_000),
          candidates: [{ name: 'a' }, { name: 'b' }],
        } as any,
        'election-1',
        'community-1',
        'admin-1',
      );

      expect(planLimits.checkVote).toHaveBeenCalledWith(
        'admin-1',
        'community-1',
        'election-1',
      );
      expect(planLimits.applyCover).toHaveBeenCalledWith(
        prisma,
        'election-1',
        cover,
      );
    });

    it('keeps the message of a refused ballot instead of a generic one', async () => {
      prisma.election.findFirst.mockResolvedValue({
        id: 'election-1',
        status: ElectionStatus.DRAFT,
      });
      await expect(
        service.updateElection(
          {
            title: 't',
            startDate: new Date(Date.now() + 86_400_000),
            endDate: new Date(Date.now() + 3 * 86_400_000),
            candidates: [{ name: 'only one' }],
          } as any,
          'election-1',
          'community-1',
          'admin-1',
        ),
      ).rejects.toThrow('Each question needs a title and at least two options');
    });
  });

  describe('updateStatus', () => {
    beforeEach(() => {
      // A pending voter of community c1, unless a test says otherwise.
      prisma.communityMembers.findFirst.mockResolvedValue({
        memberStatus: 'PENDING',
        memberRole: 'VOTER',
      });
      planLimits.assertCanApproveMember.mockResolvedValue(undefined);
    });

    it('should throw BadRequestException when missing userId or status', async () => {
      await expect(
        service.updateStatus({ userId: '', status: '' }, 'c1', 'admin-1'),
      ).rejects.toMatchObject({
        response: {
          message: 'Missing data',
        },
      });
    });

    it('emails the member once when they are approved', async () => {
      prisma.communityMembers.findFirst.mockResolvedValue({
        memberStatus: 'PENDING',
      });
      prisma.communityMembers.updateMany.mockResolvedValue({ count: 1 });
      await service.updateStatus(
        { userId: 'm1', status: 'APPROVED' },
        'c1',
        'admin-1',
      );
      expect(mail.notifyMemberApproved).toHaveBeenCalledWith('m1');
    });

    it('does not email again when the member was already approved', async () => {
      prisma.communityMembers.findFirst.mockResolvedValue({
        memberStatus: 'APPROVED',
      });
      prisma.communityMembers.updateMany.mockResolvedValue({ count: 1 });
      await service.updateStatus(
        { userId: 'm1', status: 'APPROVED' },
        'c1',
        'admin-1',
      );
      expect(mail.notifyMemberApproved).not.toHaveBeenCalled();
    });

    it('does not email a rejected member', async () => {
      prisma.communityMembers.findFirst.mockResolvedValue({
        memberStatus: 'PENDING',
      });
      prisma.communityMembers.updateMany.mockResolvedValue({ count: 1 });
      await service.updateStatus(
        { userId: 'm1', status: 'REJECTED' },
        'c1',
        'admin-1',
      );
      expect(mail.notifyMemberApproved).not.toHaveBeenCalled();
    });

    it('approves a member within the plan limit', async () => {
      prisma.communityMembers.updateMany.mockResolvedValue({ count: 1 });
      await service.updateStatus(
        { userId: 'm1', status: 'APPROVED' },
        'c1',
        'admin-1',
      );
      expect(planLimits.assertCanApproveMember).toHaveBeenCalledWith('c1', 'm1');
      expect(prisma.communityMembers.updateMany).toHaveBeenCalledWith({
        where: { id: 'm1', communityId: 'c1' },
        data: { memberStatus: 'APPROVED' },
      });
    });

    it('does not approve when the plan limit is reached', async () => {
      planLimits.assertCanApproveMember.mockRejectedValue(
        new Error('PLAN_LIMIT_SEATS'),
      );
      await expect(
        service.updateStatus(
          { userId: 'm1', status: 'APPROVED' },
          'c1',
          'admin-1',
        ),
      ).rejects.toThrow('PLAN_LIMIT_SEATS');
      expect(prisma.communityMembers.updateMany).not.toHaveBeenCalled();
    });

    it('rejecting never needs a free seat', async () => {
      prisma.communityMembers.updateMany.mockResolvedValue({ count: 1 });
      await service.updateStatus(
        { userId: 'm1', status: 'REJECTED' },
        'c1',
        'admin-1',
      );
      expect(planLimits.assertCanApproveMember).not.toHaveBeenCalled();
    });

    it.each(['REJECTED', 'APPROVED'])(
      'refuses to set an admin membership (e.g. your own) to %s',
      async (status) => {
        prisma.communityMembers.findFirst.mockResolvedValue({
          memberStatus: 'APPROVED',
          memberRole: 'ADMIN',
        });
        await expect(
          service.updateStatus(
            { userId: 'admin-row', status },
            'c1',
            'admin-1',
          ),
        ).rejects.toThrow('Admin memberships cannot be approved or rejected');
        expect(prisma.communityMembers.updateMany).not.toHaveBeenCalled();
        expect(planLimits.assertCanApproveMember).not.toHaveBeenCalled();
      },
    );

    it('cannot touch a member of another community', async () => {
      prisma.communityMembers.findFirst.mockResolvedValue(null);
      await expect(
        service.updateStatus(
          { userId: 'foreign', status: 'APPROVED' },
          'c1',
          'admin-1',
        ),
      ).rejects.toThrow('Member not found');
      expect(prisma.communityMembers.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'foreign', communityId: 'c1' },
        }),
      );
      expect(prisma.communityMembers.updateMany).not.toHaveBeenCalled();
    });

    it('still reports a row that vanished between the check and the update', async () => {
      prisma.communityMembers.updateMany.mockResolvedValue({ count: 0 });
      await expect(
        service.updateStatus(
          { userId: 'foreign', status: 'REJECTED' },
          'c1',
          'admin-1',
        ),
      ).rejects.toThrow('Member not found');
    });
  });

  describe('getAllElectionsWithVotes', () => {
    it('says who voted and when, never which option', async () => {
      prisma.election.findMany.mockResolvedValue([
        {
          id: 'e1',
          title: 'Cameras',
          voteReceipts: [
            {
              voterId: 'u1',
              createdAt: new Date('2026-01-02T10:00:00Z'),
              voter: { name: 'Ana' },
            },
          ],
        },
      ]);

      const rows = await service.getAllElectionsWithVotes('c1');

      expect(rows).toEqual([
        {
          electionId: 'e1',
          title: 'Cameras',
          voterId: 'u1',
          voterName: 'Ana',
          votedAt: new Date('2026-01-02T10:00:00Z'),
        },
      ]);
      // The query itself must not even load the chosen candidate.
      const query = JSON.stringify(prisma.election.findMany.mock.calls[0][0]);
      expect(query).not.toContain('candidate');
    });
  });

  describe('addElection', () => {
    const day = 86_400_000;
    const iso = (offset: number) => new Date(Date.now() + offset).toISOString();
    const dto = (startOffset: number, endOffset: number): any => ({
      title: 't',
      description: 'd',
      // A client may claim anything; the dates decide.
      status: ElectionStatus.LIVE,
      startDate: iso(startOffset),
      endDate: iso(endOffset),
      candidates: [{ name: 'a' }, { name: 'b' }],
    });

    it('checks the plan limit before creating', async () => {
      planLimits.checkVote.mockRejectedValue(new Error('PLAN_LIMIT_VOTERS'));
      await expect(
        service.addElection(dto(-day, day), 'c1', 'admin-1'),
      ).rejects.toThrow('PLAN_LIMIT_VOTERS');
      expect(prisma.election.create).not.toHaveBeenCalled();
    });

    it('uses up the vote pass the plan check picked, in the same transaction', async () => {
      const cover = { claim: 'pass-1', release: null };
      planLimits.checkVote.mockResolvedValue(cover);
      prisma.election.create.mockResolvedValue({ id: 'e1', status: 'LIVE' });
      await service.addElection(dto(-day, day), 'c1', 'admin-1');
      expect(planLimits.checkVote).toHaveBeenCalledWith('admin-1', 'c1');
      expect(planLimits.applyCover).toHaveBeenCalledWith(prisma, 'e1', cover);
      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    });

    it('does not check the plan for a vote that already ended (a record)', async () => {
      prisma.election.create.mockResolvedValue({ id: 'e1', status: 'CLOSED' });
      await service.addElection(dto(-3 * day, -day), 'c1', 'admin-1');
      expect(planLimits.checkVote).not.toHaveBeenCalled();
      expect(planLimits.applyCover).not.toHaveBeenCalled();
    });

    it('rejects an end that is not after the start', async () => {
      await expect(
        service.addElection(dto(day, day), 'c1', 'admin-1'),
      ).rejects.toThrow('The end date must be after the start date');
      expect(prisma.election.create).not.toHaveBeenCalled();
    });

    it('keeps a vote that starts later as DRAFT, whatever the client says', async () => {
      prisma.election.create.mockResolvedValue({ id: 'e1', status: 'DRAFT' });
      await service.addElection(dto(day, 3 * day), 'c1', 'admin-1');
      expect(prisma.election.create.mock.calls[0][0].data.status).toBe(
        ElectionStatus.DRAFT,
      );
    });

    it('opens a vote that has already started', async () => {
      prisma.election.create.mockResolvedValue({ id: 'e1', status: 'LIVE' });
      await service.addElection(dto(-1000, 3 * day), 'c1', 'admin-1');
      expect(prisma.election.create.mock.calls[0][0].data.status).toBe(
        ElectionStatus.LIVE,
      );
    });

    it('stores an empty description as null', async () => {
      prisma.election.create.mockResolvedValue({ id: 'e1', status: 'LIVE' });
      await service.addElection(
        { ...dto(-1000, 3 * day), description: '   ' },
        'c1',
        'admin-1',
      );
      expect(prisma.election.create.mock.calls[0][0].data.description).toBeNull();
    });
  });

  describe('getElectionResults', () => {
    it('stays sealed for the admin too while voting is open', async () => {
      prisma.election.findFirst.mockResolvedValue({
        id: 'e1',
        status: 'LIVE',
        communityId: 'c1',
        questions: [],
        candidates: [{ id: 'k1', name: 'Yes', votes: [{}, {}] }],
      });
      await expect(service.getElectionResults('e1', 'c1')).rejects.toThrow(
        'Results are sealed until voting closes.',
      );
    });

    it("only reads an election of the admin's own community", async () => {
      prisma.election.findFirst.mockResolvedValue(null);
      await expect(
        service.getElectionResults('other-community-election', 'c1'),
      ).rejects.toThrow('Election does not exist.');
      expect(prisma.election.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'other-community-election', communityId: 'c1' },
        }),
      );
    });
  });

  describe('closing keeps a record of the moment', () => {
    it('stores when the admin closed it and how many members could vote', async () => {
      prisma.election.findUnique.mockResolvedValue({
        id: 'e1',
        status: 'LIVE',
        closedAt: null,
        title: 'Roof',
      });
      prisma.communityMembers.count.mockResolvedValue(14);
      const before = Date.now();

      await service.closeElection('e1', 'c1', 'admin-1');

      const data = writeData(prisma.election.update);
      expect(data.status).toBe(ElectionStatus.CLOSED);
      expect(data.eligibleAtClose).toBe(14);
      expect((data.closedAt as Date).getTime()).toBeGreaterThanOrEqual(before);
      expect(prisma.communityMembers.count).toHaveBeenCalledWith({
        where: { communityId: 'c1', memberStatus: 'APPROVED' },
      });
    });

    it('never moves the recorded end when closed a second time', async () => {
      prisma.election.findUnique.mockResolvedValue({
        id: 'e1',
        status: 'CLOSED',
        closedAt: new Date('2026-08-01T10:00:00Z'),
        title: 'Roof',
      });

      await service.closeElection('e1', 'c1', 'admin-1');

      expect(writeData(prisma.election.update)).toEqual({
        status: ElectionStatus.CLOSED,
      });
    });

    it('records a vote created with past dates as ended on its end date', async () => {
      prisma.election.create.mockResolvedValue({ id: 'e1', status: 'CLOSED' });
      prisma.communityMembers.count.mockResolvedValue(9);
      const end = new Date(Date.now() - 86_400_000);

      await service.addElection(
        {
          title: 't',
          description: 'd',
          startDate: new Date(end.getTime() - 86_400_000).toISOString(),
          endDate: end.toISOString(),
          candidates: [{ name: 'a' }, { name: 'b' }],
        } as unknown as AddElectionDto,
        'c1',
        'admin-1',
      );

      const data = writeData(prisma.election.create);
      expect(data.status).toBe(ElectionStatus.CLOSED);
      expect(data.closedAt).toEqual(end);
      expect(data.eligibleAtClose).toBe(9);
    });
  });

  describe('getElectionRecord', () => {
    const closed = {
      id: 'e1',
      title: 'Yard company',
      description: null,
      status: 'CLOSED',
      startDate: new Date('2026-07-25T08:00:00Z'),
      endDate: new Date('2026-08-01T18:00:00Z'),
      createdAt: new Date('2026-07-24T12:00:00Z'),
      closedAt: new Date('2026-08-01T18:00:00Z'),
      eligibleAtClose: 14,
      resultsToken: 'tok',
      communityId: 'c1',
      community: { title: 'Building A' },
      questions: [],
      candidates: [
        { id: 'a', name: 'GreenScape', votes: [{}, {}, {}] },
        { id: 'b', name: 'City Gardens', votes: [{}] },
      ],
    };

    it('is only there once voting has closed', async () => {
      prisma.election.findFirst.mockResolvedValue({
        ...closed,
        status: 'LIVE',
      });
      await expect(service.getElectionRecord('e1', 'c1')).rejects.toThrow(
        'The record is available once voting has closed.',
      );
    });

    it("only reads an election of the admin's own community", async () => {
      prisma.election.findFirst.mockResolvedValue(null);
      await expect(service.getElectionRecord('e1', 'c1')).rejects.toThrow(
        'Election does not exist.',
      );
      expect(prisma.election.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 'e1', communityId: 'c1' } }),
      );
    });

    it('measures turnout against the members who could vote when it ended', async () => {
      prisma.election.findFirst.mockResolvedValue(closed);
      // Six more members joined after the vote: the record must not change.
      prisma.communityMembers.count.mockResolvedValue(20);
      prisma.voteReceipt.groupBy.mockResolvedValue([
        { electionId: 'e1', _count: { _all: 4 } },
      ]);
      audit.forTarget.mockResolvedValue([
        {
          id: 'l1',
          action: 'election.created',
          actor: 'Maria',
          createdAt: closed.createdAt,
        },
      ]);

      const record = await service.getElectionRecord('e1', 'c1');

      expect(record.turnout).toEqual({ eligible: 14, voted: 4, percent: 29 });
      expect(record.eligibleAtClose).toBe(true);
      expect(record.community).toEqual({ id: 'c1', title: 'Building A' });
      expect(record.questions[0].candidates.map((c) => c.voteCount)).toEqual([
        3, 1,
      ]);
      expect(record.events.map((e) => e.action)).toEqual(['election.created']);
      expect(audit.forTarget).toHaveBeenCalledWith('c1', 'e1');
      expect(JSON.stringify(record)).not.toContain('voterId');
    });

    it('says so when the member count was not kept (closed before it existed)', async () => {
      prisma.election.findFirst.mockResolvedValue({
        ...closed,
        closedAt: null,
        eligibleAtClose: null,
      });
      prisma.communityMembers.count.mockResolvedValue(20);

      const record = await service.getElectionRecord('e1', 'c1');

      expect(record.eligibleAtClose).toBe(false);
      expect(record.turnout?.eligible).toBe(20);
    });
  });

  describe('promoteToAdmin', () => {
    it('makes an approved member an admin and logs who did it', async () => {
      prisma.communityMembers.findFirst.mockResolvedValue({
        memberRole: 'VOTER',
        memberStatus: 'APPROVED',
      });
      prisma.communityMembers.updateMany.mockResolvedValue({ count: 1 });

      await expect(
        service.promoteToAdmin('row1', 'c1', 'admin-1'),
      ).resolves.toEqual({ promoted: true });

      expect(prisma.communityMembers.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 'row1', communityId: 'c1' } }),
      );
      expect(prisma.communityMembers.updateMany).toHaveBeenCalledWith({
        where: { id: 'row1', communityId: 'c1' },
        data: { memberRole: 'ADMIN' },
      });
      expect(audit.record).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'member.promoted',
          actorId: 'admin-1',
          targetId: 'row1',
        }),
      );
      expect(mail.notifyMemberPromoted).toHaveBeenCalledWith('row1');
    });

    it('wants the member approved first', async () => {
      prisma.communityMembers.findFirst.mockResolvedValue({
        memberRole: 'VOTER',
        memberStatus: 'PENDING',
      });
      await expect(
        service.promoteToAdmin('row1', 'c1', 'admin-1'),
      ).rejects.toThrow('Approve this member before making them an admin.');
      expect(prisma.communityMembers.updateMany).not.toHaveBeenCalled();
    });

    it('does nothing for someone who is already an admin', async () => {
      prisma.communityMembers.findFirst.mockResolvedValue({
        memberRole: 'ADMIN',
        memberStatus: 'APPROVED',
      });
      await expect(
        service.promoteToAdmin('row1', 'c1', 'admin-1'),
      ).resolves.toEqual({ promoted: false });
      expect(prisma.communityMembers.updateMany).not.toHaveBeenCalled();
      expect(audit.record).not.toHaveBeenCalled();
      expect(mail.notifyMemberPromoted).not.toHaveBeenCalled();
    });

    it("cannot reach another community's member", async () => {
      prisma.communityMembers.findFirst.mockResolvedValue(null);
      await expect(
        service.promoteToAdmin('foreign', 'c1', 'admin-1'),
      ).rejects.toThrow('Member not found');
    });
  });
  describe('demoteAdmin', () => {
    it('makes another admin a member again and logs who did it', async () => {
      prisma.communityMembers.findFirst.mockResolvedValue({
        memberId: 'user-2',
        memberRole: 'ADMIN',
      });
      prisma.communityMembers.updateMany.mockResolvedValue({ count: 1 });

      await expect(
        service.demoteAdmin('row2', 'c1', 'admin-1'),
      ).resolves.toEqual({ demoted: true });

      expect(prisma.communityMembers.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 'row2', communityId: 'c1' } }),
      );
      expect(prisma.communityMembers.updateMany).toHaveBeenCalledWith({
        where: { id: 'row2', communityId: 'c1', memberRole: 'ADMIN' },
        data: { memberRole: 'VOTER', memberStatus: 'APPROVED' },
      });
      expect(audit.record).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'member.demoted',
          actorId: 'admin-1',
          targetId: 'row2',
        }),
      );
    });

    it('never lets an admin remove their own rights', async () => {
      prisma.communityMembers.findFirst.mockResolvedValue({
        memberId: 'admin-1',
        memberRole: 'ADMIN',
      });
      await expect(
        service.demoteAdmin('row1', 'c1', 'admin-1'),
      ).rejects.toThrow('You can’t remove your own admin rights.');
      expect(prisma.communityMembers.updateMany).not.toHaveBeenCalled();
    });

    it('does nothing for someone who is not an admin', async () => {
      prisma.communityMembers.findFirst.mockResolvedValue({
        memberId: 'user-3',
        memberRole: 'VOTER',
      });
      await expect(
        service.demoteAdmin('row3', 'c1', 'admin-1'),
      ).resolves.toEqual({ demoted: false });
      expect(prisma.communityMembers.updateMany).not.toHaveBeenCalled();
      expect(audit.record).not.toHaveBeenCalled();
    });

    it("cannot reach another community's admin", async () => {
      prisma.communityMembers.findFirst.mockResolvedValue(null);
      await expect(
        service.demoteAdmin('foreign', 'c1', 'admin-1'),
      ).rejects.toThrow('Member not found');
    });
  });
});

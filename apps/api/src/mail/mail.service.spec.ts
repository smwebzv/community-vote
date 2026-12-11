import { MailService } from './mail.service';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

describe('MailService member notifications', () => {
  const mailer = { sendMail: jest.fn() };
  const prisma = {
    communityMembers: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
    user: { findFirst: jest.fn() },
  };
  let service: MailService;
  const env = { ...process.env };

  beforeEach(() => {
    jest.resetAllMocks();
    delete process.env.RESEND_API_KEY;
    process.env.MAIL_USER = 'u';
    process.env.MAIL_PASS = 'p';
    process.env.APP_URL = 'https://communityvote.app';
    mailer.sendMail.mockResolvedValue(undefined);
    prisma.user.findFirst.mockResolvedValue(null);
    service = new MailService(mailer as any, prisma as any);
  });

  afterAll(() => {
    process.env = env;
  });

  describe('notifyAdminsOfPendingMember', () => {
    const pending = {
      memberStatus: 'PENDING',
      member: { name: 'Ana Kovac', email: 'ana@x.com' },
      community: { id: 'c1', title: 'Building A' },
    };

    it('emails every approved admin with a link to the members page', async () => {
      prisma.communityMembers.findUnique.mockResolvedValue(pending);
      prisma.communityMembers.findMany.mockResolvedValue([
        { member: { name: 'Boss One', email: 'a1@x.com' } },
        { member: { name: 'Boss Two', email: 'a2@x.com' } },
      ]);
      prisma.communityMembers.count.mockResolvedValue(3);

      await service.notifyAdminsOfPendingMember('m1');

      expect(mailer.sendMail).toHaveBeenCalledTimes(2);
      const first = mailer.sendMail.mock.calls[0][0];
      expect(first.to).toBe('a1@x.com');
      expect(first.subject).toBe('Ana Kovac wants to join Building A');
      expect(first.html).toContain('https://communityvote.app/admin/c1/users');
      expect(first.text).toContain('3 people are waiting');
    });

    it('only looks for approved admins of that community', async () => {
      prisma.communityMembers.findUnique.mockResolvedValue(pending);
      prisma.communityMembers.findMany.mockResolvedValue([]);
      prisma.communityMembers.count.mockResolvedValue(1);

      await service.notifyAdminsOfPendingMember('m1');

      expect(prisma.communityMembers.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            communityId: 'c1',
            memberRole: 'ADMIN',
            memberStatus: 'APPROVED',
          },
        }),
      );
      expect(mailer.sendMail).not.toHaveBeenCalled();
    });

    it('stays quiet when the member is no longer pending', async () => {
      prisma.communityMembers.findUnique.mockResolvedValue({
        ...pending,
        memberStatus: 'APPROVED',
      });
      await service.notifyAdminsOfPendingMember('m1');
      expect(mailer.sendMail).not.toHaveBeenCalled();
    });

    it('never throws, even when sending fails', async () => {
      prisma.communityMembers.findUnique.mockResolvedValue(pending);
      prisma.communityMembers.findMany.mockResolvedValue([
        { member: { name: 'Boss', email: 'a@x.com' } },
      ]);
      prisma.communityMembers.count.mockResolvedValue(1);
      mailer.sendMail.mockRejectedValue(new Error('smtp down'));

      await expect(
        service.notifyAdminsOfPendingMember('m1'),
      ).resolves.toBeUndefined();
    });
  });

  describe('notifyMemberApproved', () => {
    it('emails the approved member', async () => {
      prisma.communityMembers.findUnique.mockResolvedValue({
        memberStatus: 'APPROVED',
        member: { name: 'Ana Kovac', email: 'ana@x.com' },
        community: { title: 'Building A' },
      });

      await service.notifyMemberApproved('m1');

      expect(mailer.sendMail).toHaveBeenCalledTimes(1);
      const mail = mailer.sendMail.mock.calls[0][0];
      expect(mail.to).toBe('ana@x.com');
      expect(mail.subject).toContain('Building A');
      expect(mail.html).toContain('https://communityvote.app/login');
    });

    it('does not email someone who is not approved', async () => {
      prisma.communityMembers.findUnique.mockResolvedValue({
        memberStatus: 'REJECTED',
        member: { name: 'Ana', email: 'ana@x.com' },
        community: { title: 'Building A' },
      });
      await service.notifyMemberApproved('m1');
      expect(mailer.sendMail).not.toHaveBeenCalled();
    });
  });

  describe('support inbox alerts', () => {
    beforeEach(() => {
      delete process.env.ADMIN_NOTIFY_EMAIL;
    });

    it('emails support@ when someone registers', async () => {
      await service.notifyNewUser({
        name: 'Ana',
        email: 'ana@x.com',
        locale: 'el',
        communityTitle: 'Building A',
      });

      expect(mailer.sendMail).toHaveBeenCalledTimes(1);
      const mail = mailer.sendMail.mock.calls[0][0];
      expect(mail.to).toBe('support@communityvote.app');
      expect(mail.subject).toBe('New user: Ana (ana@x.com)');
      expect(mail.html).toContain('Greek (Cyprus)');
      expect(mail.html).toContain('Building A');
      expect(mail.html).not.toContain('Google');
    });

    it('says so when someone registers with Google', async () => {
      await service.notifyNewUser({
        name: 'Ana',
        email: 'ana@x.com',
        google: true,
      });

      const mail = mailer.sendMail.mock.calls[0][0];
      expect(mail.subject).toBe('New user via Google: Ana (ana@x.com)');
      expect(mail.html).toContain('Signed up with');
      expect(mail.html).toContain('Google (email already confirmed)');
    });

    it('emails support@ when someone confirms their email', async () => {
      await service.notifyEmailConfirmed({
        name: 'Ana',
        email: 'ana@x.com',
        locale: 'en',
      });

      expect(mailer.sendMail).toHaveBeenCalledTimes(1);
      const mail = mailer.sendMail.mock.calls[0][0];
      expect(mail.to).toBe('support@communityvote.app');
      expect(mail.subject).toBe('Email confirmed: Ana (ana@x.com)');
      expect(mail.html).toContain('English');
    });

    it('uses ADMIN_NOTIFY_EMAIL when it is set', async () => {
      process.env.ADMIN_NOTIFY_EMAIL = 'ops@example.com';
      await service.notifyNewUser({ name: 'Ana', email: 'ana@x.com' });
      expect(mailer.sendMail.mock.calls[0][0].to).toBe('ops@example.com');
    });
  });

  describe('sendSupportMessage', () => {
    const help = { email: 'ana@x.com', message: 'Link <b>broken</b>\nsince Friday' };

    it('emails the support inbox, and a reply goes to the visitor', async () => {
      delete process.env.ADMIN_NOTIFY_EMAIL;
      await service.sendSupportMessage(help);

      const mail = mailer.sendMail.mock.calls[0][0];
      expect(mail.to).toBe('support@communityvote.app');
      expect(mail.replyTo).toBe('ana@x.com');
      expect(mail.subject).toBe('Help message from ana@x.com');
      expect(mail.html).toContain('Link &lt;b&gt;broken&lt;/b&gt;\nsince Friday');
    });

    it('hands Resend the visitor as the reply address, over MAIL_REPLY_TO', async () => {
      process.env.RESEND_API_KEY = 're_test';
      process.env.MAIL_REPLY_TO = 'us@x.com';
      const fetchMock = jest
        .spyOn(global, 'fetch')
        .mockResolvedValue(new Response('{}'));

      await service.sendSupportMessage(help);

      const body = JSON.parse(fetchMock.mock.calls[0][1]?.body as string);
      expect(body.reply_to).toBe('ana@x.com');
      fetchMock.mockRestore();
      delete process.env.MAIL_REPLY_TO;
    });

    it('throws when the mail did not leave, so nobody is told it arrived', async () => {
      mailer.sendMail.mockRejectedValue(new Error('smtp down'));
      await expect(service.sendSupportMessage(help)).rejects.toThrow();
    });
  });

  it('sends a confirm-email check-in with the support address', async () => {
    prisma.user.findFirst.mockResolvedValue({ locale: 'el' });
    await service.sendConfirmReminderEmail({
      to: 'ana@x.com',
      name: 'Ana Kovac',
      tokenHash: 'tok',
      locale: 'el',
    });

    expect(mailer.sendMail).toHaveBeenCalledTimes(1);
    const mail = mailer.sendMail.mock.calls[0][0];
    expect(mail.to).toBe('ana@x.com');
    expect(mail.subject).toContain('εντάξει');
    expect(mail.html).toContain('support@communityvote.app');
    expect(mail.html).toContain('/confirm-email?token=tok');
  });

  it('sends a password reset link, in the user language', async () => {
    prisma.user.findFirst.mockResolvedValue({ locale: 'en' });
    await service.sendPasswordResetEmail({
      to: 'ana@x.com',
      name: 'Ana Kovac',
      tokenHash: 'a/b+c',
    });

    expect(mailer.sendMail).toHaveBeenCalledTimes(1);
    const mail = mailer.sendMail.mock.calls[0][0];
    expect(mail.to).toBe('ana@x.com');
    expect(mail.subject).toBe('Reset your Community Vote password');
    expect(mail.html).toContain(
      'https://communityvote.app/reset-password?token=a%2Fb%2Bc',
    );
    expect(mail.text).toContain('Hi Ana');
    expect(mail.text).toContain('/reset-password?token=a%2Fb%2Bc');
  });
});

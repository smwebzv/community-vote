import { Test, TestingModule } from '@nestjs/testing';
import { MailService } from 'src/mail/mail.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { SupabaseService } from 'src/supabase/supabase.service';
import { ConfirmReminderService } from './confirm-reminder.service';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

const stale = {
  id: 'u1',
  name: 'Ana',
  email: 'ana@x.com',
  locale: 'el',
};

describe('ConfirmReminderService', () => {
  let service: ConfirmReminderService;
  const prisma = {
    user: { update: jest.fn() },
    $queryRaw: jest.fn(),
  };
  const admin = {
    getUserById: jest.fn(),
    generateLink: jest.fn(),
  };
  const mail = {
    canSend: true,
    sendConfirmReminderEmail: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    mail.canSend = true;
    mail.sendConfirmReminderEmail.mockResolvedValue(undefined);
    prisma.user.update.mockResolvedValue(stale);
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConfirmReminderService,
        { provide: PrismaService, useValue: prisma },
        {
          provide: SupabaseService,
          useValue: { getAdminClient: () => ({ auth: { admin } }) },
        },
        { provide: MailService, useValue: mail },
      ],
    }).compile();
    service = module.get(ConfirmReminderService);
  });

  it('stays quiet when mail is not configured', async () => {
    mail.canSend = false;
    await expect(service.sendReminders()).resolves.toEqual({
      sent: 0,
      failed: 0,
      skipped: 0,
    });
    expect(prisma.$queryRaw).not.toHaveBeenCalled();
  });

  it('skips an account that already confirmed, without marking it', async () => {
    prisma.$queryRaw.mockResolvedValue([stale]);
    admin.getUserById.mockResolvedValue({
      data: { user: { email_confirmed_at: '2026-11-17' } },
    });

    await expect(service.sendReminders()).resolves.toEqual({
      sent: 0,
      failed: 0,
      skipped: 1,
    });
    expect(mail.sendConfirmReminderEmail).not.toHaveBeenCalled();
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('sends one check-in with a fresh confirm link', async () => {
    prisma.$queryRaw.mockResolvedValue([stale]);
    admin.getUserById.mockResolvedValue({
      data: { user: { email_confirmed_at: null } },
    });
    admin.generateLink.mockResolvedValue({
      data: { properties: { hashed_token: 'tok' } },
      error: null,
    });

    await expect(service.sendReminders()).resolves.toEqual({
      sent: 1,
      failed: 0,
      skipped: 0,
    });
    expect(mail.sendConfirmReminderEmail).toHaveBeenCalledWith({
      to: 'ana@x.com',
      name: 'Ana',
      tokenHash: 'tok',
      locale: 'el',
    });
    expect(prisma.user.update).toHaveBeenCalled();
  });

  it('retries later when the mail cannot be sent', async () => {
    prisma.$queryRaw.mockResolvedValue([stale]);
    admin.getUserById.mockResolvedValue({
      data: { user: { email_confirmed_at: null } },
    });
    admin.generateLink.mockResolvedValue({
      data: { properties: { hashed_token: 'tok' } },
      error: null,
    });
    mail.sendConfirmReminderEmail.mockRejectedValue(new Error('smtp down'));

    await expect(service.sendReminders()).resolves.toEqual({
      sent: 0,
      failed: 1,
      skipped: 0,
    });
    expect(prisma.user.update).not.toHaveBeenCalled();
  });
});

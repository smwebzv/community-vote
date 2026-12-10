import { Test, TestingModule } from '@nestjs/testing';
import {
  AuthApiError,
  AuthRetryableFetchError,
} from '@supabase/supabase-js';
import {
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthErrorCodes } from './constants/auth.errors';
import { PrismaService } from 'src/prisma/prisma.service';
import { SupabaseService } from 'src/supabase/supabase.service';
import { MailService } from 'src/mail/mail.service';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

describe('AuthService', () => {
  let service: AuthService;

  let prisma: {
    user: {
      findUnique: jest.Mock;
      findFirst: jest.Mock;
      create: jest.Mock;
    };
    community: {
      create: jest.Mock;
      findUnique: jest.Mock;
    };
    communityMembers: {
      create: jest.Mock;
      findFirst: jest.Mock;
    };
  };

  let mockSupabase: {
    adminClient: {
      auth: {
        admin: {
          generateLink: jest.Mock;
          deleteUser: jest.Mock;
        };
      };
    };
    getAdminClient: jest.Mock;
  };

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
      },
      community: {
        create: jest.fn(),
        findUnique: jest.fn(),
      },
      communityMembers: {
        create: jest.fn(),
        findFirst: jest.fn(),
      },
    };

    mockSupabase = {
      adminClient: {
        auth: {
          admin: {
            generateLink: jest.fn(),
            deleteUser: jest.fn(),
          },
        },
      },
      getAdminClient: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [AuthService,{ provide: PrismaService, useValue: prisma },{ provide: SupabaseService, useValue: mockSupabase },{ provide: MailService, useValue: { sendConfirmEmail: jest.fn().mockResolvedValue(undefined) } },],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('throws when user already exists', async () => {
    prisma.user.findFirst.mockResolvedValue({ id: 'u-1' });

    await expect(
      service.register({email: 'test@test.com',} as any),
    ).rejects.toMatchObject({
      response: {
        code: AuthErrorCodes.USER_ALREADY_EXISTS,
      },
    });
  });

  it('should throw BadRequestException if auth fails', async () => {
    prisma.user.findFirst.mockResolvedValue(null);
    mockSupabase.getAdminClient.mockReturnValue(mockSupabase.adminClient);
    mockSupabase.adminClient.auth.admin.generateLink.mockResolvedValue({data: {user: null,},error: new Error('fail'),});

    await expect(
      service.register({
        email: 'test@test.com',
        password: '123',
      } as any),
    ).rejects.toMatchObject({
      response: {
        code: AuthErrorCodes.AUTH_USER_CREATION_FAILED,
      },
    });
  });

  it('should NotFoundException throw community not found', async () => {
    prisma.user.findFirst.mockResolvedValue(null);
    mockSupabase.getAdminClient.mockReturnValue(mockSupabase.adminClient);
    mockSupabase.adminClient.auth.admin.generateLink.mockResolvedValue({data: {user: {id: 'auth-id'}, properties: {hashed_token: 'hash'}}, error: null});
    prisma.user.create.mockResolvedValue({id: 'auth-id',});
    prisma.community.findUnique.mockResolvedValue(null);

    await expect(
      service.register({
        email: 'test@test.com',
        password: '123456',
        name: 'Test',
        communityId: '321',
      } as any),
    ).rejects.toMatchObject({
      response: {
        code: AuthErrorCodes.COMMUNITY_NOT_FOUND,
      },
    });
  });

  it('should throw ConflictException user already in community', async () => {
    prisma.user.findFirst.mockResolvedValue(null);
    mockSupabase.getAdminClient.mockReturnValue(mockSupabase.adminClient);
    mockSupabase.adminClient.auth.admin.generateLink.mockResolvedValue({data: {user: {id: '123'}, properties: {hashed_token: 'hash'}}, error: null});
    prisma.user.create.mockResolvedValue({id: '123',});
    prisma.community.findUnique.mockResolvedValue({id: '321',});
    prisma.communityMembers.findFirst.mockResolvedValue({id: 'member-1',});

    await expect(
      service.register({
        email: 'test@test.com',
        password: '123456',
        name: 'Name',
        communityId: '321',
      } as any),
    ).rejects.toMatchObject({
      response: {
        code: AuthErrorCodes.USER_ALREADY_IN_COMMUNITY,
      },
    });
  });


  it('should create user and community', async () => {
    prisma.user.findFirst.mockResolvedValue(null);
    mockSupabase.getAdminClient.mockReturnValue(mockSupabase.adminClient);
    mockSupabase.adminClient.auth.admin.generateLink.mockResolvedValue({data: {user: {id: '123'}, properties: {hashed_token: 'hash'}}, error: null});
    prisma.user.create.mockResolvedValue({id: '123', email: 'test@test.com', });
    prisma.community.create.mockResolvedValue({id: 'comm-1',});
    prisma.communityMembers.create.mockResolvedValue({id: 'member-1',});

    const result = await service.register({
      email: 'test@test.com',
      password: '123456',
      name: 'Test',
      communityTitle: 'My community',
    } as any);

    expect(result.user.id).toBe('123');
    expect(result.community.id).toBe("comm-1");
    expect(result.member.id).toBe('member-1');
  });
});

describe('AuthService e-mail confirmation', () => {
  let service: AuthService;
  const prisma = {
    user: { findUnique: jest.fn(), create: jest.fn(), findFirst: jest.fn() },
    community: { create: jest.fn(), findUnique: jest.fn() },
    communityMembers: { create: jest.fn(), findFirst: jest.fn() },
  };
  const admin = {
    generateLink: jest.fn(),
    getUserById: jest.fn(),
    deleteUser: jest.fn(),
    signOut: jest.fn(),
    updateUserById: jest.fn(),
  };
  const adminAuth = {
    admin,
    signInWithPassword: jest.fn(),
    refreshSession: jest.fn(),
  };
  const authClient = { auth: { verifyOtp: jest.fn() } };
  const mail = {
    sendConfirmEmail: jest.fn(),
    sendPasswordResetEmail: jest.fn(),
    notifyAdminsOfPendingMember: jest.fn(),
    notifyEmailConfirmed: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    mail.sendConfirmEmail.mockResolvedValue(undefined);
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        {
          provide: SupabaseService,
          useValue: {
            getAdminClient: () => ({ auth: adminAuth }),
            createAuthClient: () => authClient,
          },
        },
        { provide: MailService, useValue: mail },
      ],
    }).compile();
    service = module.get(AuthService);
  });

  it('sends the confirmation mail with the token after registering', async () => {
    prisma.user.findFirst.mockResolvedValue(null);
    admin.generateLink.mockResolvedValue({
      data: { user: { id: 'u1' }, properties: { hashed_token: 'tok' } },
      error: null,
    });
    prisma.user.create.mockResolvedValue({ id: 'u1' });
    prisma.community.create.mockResolvedValue({ id: 'c1' });
    prisma.communityMembers.create.mockResolvedValue({ id: 'm1' });

    await service.register({
      email: 'a@b.com',
      password: 'secret123',
      name: 'Ana',
      communityTitle: 'Home',
    } as any);

    expect(mail.sendConfirmEmail).toHaveBeenCalledWith({
      to: 'a@b.com',
      name: 'Ana',
      tokenHash: 'tok',
      type: 'signup',
      locale: undefined,
    });
  });

  it('passes the chosen locale so the confirmation mail can be Greek', async () => {
    prisma.user.findFirst.mockResolvedValue(null);
    admin.generateLink.mockResolvedValue({
      data: { user: { id: 'u1' }, properties: { hashed_token: 'tok' } },
      error: null,
    });
    prisma.user.create.mockResolvedValue({ id: 'u1' });

    prisma.community.create.mockResolvedValue({ id: 'c1' });
    prisma.communityMembers.create.mockResolvedValue({ id: 'm1' });

    await service.register({
      email: 'a@b.com',
      password: 'secret123',
      name: 'Ana',
      locale: 'el',
      communityTitle: 'Home',
    } as any);

    expect(prisma.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ locale: 'el' }),
      }),
    );
    expect(mail.sendConfirmEmail).toHaveBeenCalledWith(
      expect.objectContaining({ locale: 'el' }),
    );
  });

  it('tells the community admins when someone registers through an invite', async () => {
    prisma.user.findFirst.mockResolvedValue(null);
    admin.generateLink.mockResolvedValue({
      data: { user: { id: 'u1' }, properties: { hashed_token: 'tok' } },
      error: null,
    });
    prisma.user.create.mockResolvedValue({ id: 'u1' });
    prisma.community.findUnique.mockResolvedValue({ id: 'c1' });
    prisma.communityMembers.findFirst.mockResolvedValue(null);
    prisma.communityMembers.create.mockResolvedValue({ id: 'm7' });

    await service.register({
      email: 'a@b.com',
      password: 'secret123',
      name: 'Ana',
      communityId: 'c1',
    } as any);

    expect(mail.notifyAdminsOfPendingMember).toHaveBeenCalledWith('m7');
  });

  it('does not fail the registration when the mail cannot be sent', async () => {
    prisma.user.findFirst.mockResolvedValue(null);
    admin.generateLink.mockResolvedValue({
      data: { user: { id: 'u1' }, properties: { hashed_token: 'tok' } },
      error: null,
    });
    prisma.user.create.mockResolvedValue({ id: 'u1' });
    prisma.community.create.mockResolvedValue({ id: 'c1' });
    prisma.communityMembers.create.mockResolvedValue({ id: 'm1' });
    mail.sendConfirmEmail.mockRejectedValue(new Error('smtp down'));

    await expect(
      service.register({
        email: 'a@b.com',
        password: 'secret123',
        name: 'Ana',
        communityTitle: 'Home',
      } as any),
    ).resolves.toBeDefined();
  });

  it('blocks login until the e-mail is confirmed, and logs it without the address', async () => {
    const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation();
    adminAuth.signInWithPassword.mockResolvedValue({
      data: { user: null },
      error: { code: 'email_not_confirmed' },
    });
    await expect(
      service.login({ email: 'a@b.com', password: 'x' } as any, 'VOTER' as any),
    ).rejects.toMatchObject({
      response: { code: AuthErrorCodes.EMAIL_NOT_CONFIRMED },
    });

    adminAuth.signInWithPassword.mockResolvedValue({
      data: { user: { id: 'u1', email_confirmed_at: null }, session: null },
      error: null,
    });
    await expect(
      service.login({ email: 'a@b.com', password: 'x' } as any, 'VOTER' as any),
    ).rejects.toMatchObject({
      response: { code: AuthErrorCodes.EMAIL_NOT_CONFIRMED },
    });
    expect(warn.mock.calls).toEqual([
      ['Login refused: email not confirmed'],
      ['Login refused: email not confirmed'],
    ]);
    warn.mockRestore();
  });

  it('rejects an invalid or used confirmation link, and logs why', async () => {
    const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation();
    authClient.auth.verifyOtp.mockResolvedValue({
      error: new AuthApiError('expired', 403, 'otp_expired'),
    });
    await expect(service.confirmEmail('bad', 'signup')).rejects.toMatchObject({
      response: { code: AuthErrorCodes.EMAIL_CONFIRM_INVALID },
    });
    expect(mail.notifyEmailConfirmed).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(
      'Confirmation link refused (signup): otp_expired',
    );
    warn.mockRestore();
  });

  it('confirms with a valid link', async () => {
    authClient.auth.verifyOtp.mockResolvedValue({
      data: { user: { id: 'u1', email: 'a@b.com' } },
      error: null,
    });
    prisma.user.findUnique.mockResolvedValue({
      name: 'Ana',
      email: 'a@b.com',
      locale: 'el',
    });
    await expect(service.confirmEmail('ok', 'magiclink')).resolves.toEqual({
      confirmed: true,
    });
    expect(authClient.auth.verifyOtp).toHaveBeenCalledWith({
      token_hash: 'ok',
      type: 'magiclink',
    });
    expect(mail.notifyEmailConfirmed).toHaveBeenCalledWith({
      name: 'Ana',
      email: 'a@b.com',
      locale: 'el',
    });
  });

  it('resend: silent for unknown or already confirmed users, rate limited', async () => {
    prisma.user.findFirst.mockResolvedValue(null);
    await service.resendConfirmation('nobody@x.com');
    expect(mail.sendConfirmEmail).not.toHaveBeenCalled();

    prisma.user.findFirst.mockResolvedValue({
      id: 'u1',
      name: 'Ana',
      email: 'a@b.com',
    });
    admin.getUserById.mockResolvedValue({
      data: { user: { email_confirmed_at: '2026-01-01' } },
    });
    await service.resendConfirmation('a@b.com');
    expect(mail.sendConfirmEmail).not.toHaveBeenCalled();
  });

  it('resend: sends a new link for an unconfirmed user, once per minute', async () => {
    prisma.user.findFirst.mockResolvedValue({
      id: 'u1',
      name: 'Ana',
      email: 'new@b.com',
    });
    admin.getUserById.mockResolvedValue({
      data: { user: { email_confirmed_at: null } },
    });
    admin.generateLink.mockResolvedValue({
      data: { properties: { hashed_token: 'fresh' } },
      error: null,
    });

    await service.resendConfirmation('new@b.com');
    await service.resendConfirmation('new@b.com');

    expect(mail.sendConfirmEmail).toHaveBeenCalledTimes(1);
    expect(mail.sendConfirmEmail).toHaveBeenCalledWith({
      to: 'new@b.com',
      name: 'Ana',
      tokenHash: 'fresh',
      type: 'magiclink',
      locale: undefined,
    });
  });

  it('stores the address lower-case and finds an existing one in any case', async () => {
    prisma.user.findFirst.mockResolvedValue({ id: 'u-old' });
    await expect(
      service.register({
        email: '  Ana@Example.com ',
        password: 'secret123',
        name: 'Ana',
        communityTitle: 'Home',
      } as any),
    ).rejects.toMatchObject({
      response: { code: AuthErrorCodes.USER_ALREADY_EXISTS },
    });
    expect(prisma.user.findFirst).toHaveBeenCalledWith({
      where: { email: { equals: 'ana@example.com', mode: 'insensitive' } },
      select: { id: true },
    });

    prisma.user.findFirst.mockResolvedValue(null);
    admin.generateLink.mockResolvedValue({
      data: { user: { id: 'u2' }, properties: { hashed_token: 'h' } },
      error: null,
    });
    prisma.user.create.mockResolvedValue({ id: 'u2' });
    prisma.community.create.mockResolvedValue({ id: 'c1' });
    prisma.communityMembers.create.mockResolvedValue({ id: 'm1' });
    await service.register({
      email: 'Ana@Example.com',
      password: 'secret123',
      name: 'Ana',
      communityTitle: 'Home',
    } as any);
    expect(admin.generateLink).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'ana@example.com' }),
    );
    expect(prisma.user.create.mock.calls[0][0].data.email).toBe(
      'ana@example.com',
    );
  });

  it('logs in by Supabase user id, whatever case the address was typed in', async () => {
    adminAuth.signInWithPassword.mockResolvedValue({
      data: {
        user: { id: 'u1', email_confirmed_at: '2026-01-01' },
        session: { access_token: 'at', refresh_token: 'rt' },
      },
      error: null,
    });
    prisma.user.findUnique.mockResolvedValue({ id: 'u1', email: 'ana@x.com' });

    await expect(
      service.login(
        { email: 'ANA@X.com', password: 'x' } as any,
        'VOTER' as any,
      ),
    ).resolves.toMatchObject({ user: { id: 'u1' }, accessToken: 'at' });
    expect(prisma.user.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'u1' } }),
    );
  });

  it('resend: finds a mixed-case account and mails the Supabase address in the user language', async () => {
    prisma.user.findFirst.mockResolvedValue({
      id: 'u9',
      name: 'Eleni',
      email: 'Eleni@B.com',
      locale: 'el',
    });
    admin.getUserById.mockResolvedValue({
      data: { user: { email: 'eleni@b.com', email_confirmed_at: null } },
    });
    admin.generateLink.mockResolvedValue({
      data: { properties: { hashed_token: 'h9' } },
      error: null,
    });

    await service.resendConfirmation(' ELENI@b.com ');

    expect(prisma.user.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { email: { equals: 'eleni@b.com', mode: 'insensitive' } },
      }),
    );
    expect(admin.generateLink).toHaveBeenCalledWith({
      type: 'magiclink',
      email: 'eleni@b.com',
    });
    expect(mail.sendConfirmEmail).toHaveBeenCalledWith({
      to: 'eleni@b.com',
      name: 'Eleni',
      tokenHash: 'h9',
      type: 'magiclink',
      locale: 'el',
    });
  });

  it('refresh: a rejected refresh token is a 401 (session over)', async () => {
    adminAuth.refreshSession.mockResolvedValue({
      data: { session: null },
      error: new AuthApiError('Invalid Refresh Token', 400, 'refresh_token_not_found'),
    });
    await expect(service.refresh('dead')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('refresh: Supabase unreachable is a 503, so nobody gets logged out', async () => {
    adminAuth.refreshSession.mockResolvedValue({
      data: { session: null },
      error: new AuthRetryableFetchError('fetch failed', 0),
    });
    await expect(service.refresh('fine')).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });

  it('logout signs out only this session at Supabase', async () => {
    admin.signOut.mockResolvedValue({ data: null, error: null });
    await service.logout('jwt');
    expect(admin.signOut).toHaveBeenCalledWith('jwt', 'local');
  });

  it('logout never fails because Supabase did', async () => {
    admin.signOut.mockResolvedValue({
      data: null,
      error: new AuthRetryableFetchError('down', 0),
    });
    await expect(service.logout('jwt')).resolves.toBeUndefined();
  });

  describe('password reset', () => {
    const knownUser = {
      id: 'u1',
      name: 'Ana',
      email: 'Ana@B.com',
      locale: 'el',
    };

    it('request: silent for an unknown address', async () => {
      prisma.user.findFirst.mockResolvedValue(null);
      await expect(
        service.requestPasswordReset('nobody@x.com'),
      ).resolves.toBeUndefined();
      expect(admin.generateLink).not.toHaveBeenCalled();
      expect(mail.sendPasswordResetEmail).not.toHaveBeenCalled();
    });

    it('request: mails a recovery link to the Supabase address, once per minute', async () => {
      prisma.user.findFirst.mockResolvedValue(knownUser);
      admin.getUserById.mockResolvedValue({
        data: { user: { email: 'ana@b.com' } },
      });
      admin.generateLink.mockResolvedValue({
        data: { properties: { hashed_token: 'rec' } },
        error: null,
      });
      mail.sendPasswordResetEmail.mockResolvedValue(undefined);

      await service.requestPasswordReset(' ANA@b.com ');
      await service.requestPasswordReset('ana@b.com');

      expect(prisma.user.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { email: { equals: 'ana@b.com', mode: 'insensitive' } },
        }),
      );
      expect(admin.generateLink).toHaveBeenCalledWith({
        type: 'recovery',
        email: 'ana@b.com',
      });
      expect(mail.sendPasswordResetEmail).toHaveBeenCalledTimes(1);
      expect(mail.sendPasswordResetEmail).toHaveBeenCalledWith({
        to: 'ana@b.com',
        name: 'Ana',
        tokenHash: 'rec',
        locale: 'el',
      });
    });

    it('request: never throws, even when the mail fails', async () => {
      prisma.user.findFirst.mockResolvedValue(knownUser);
      admin.getUserById.mockResolvedValue({
        data: { user: { email: 'ana@b.com' } },
      });
      admin.generateLink.mockResolvedValue({
        data: { properties: { hashed_token: 'rec' } },
        error: null,
      });
      mail.sendPasswordResetEmail.mockRejectedValue(new Error('smtp down'));

      await expect(
        service.requestPasswordReset('fail@b.com'),
      ).resolves.toBeUndefined();
    });

    it('reset: rejects an invalid or used link without touching the password', async () => {
      authClient.auth.verifyOtp.mockResolvedValue({
        data: { user: null, session: null },
        error: new Error('expired'),
      });
      await expect(
        service.resetPassword('bad', 'newpassword'),
      ).rejects.toMatchObject({
        response: { code: AuthErrorCodes.PASSWORD_RESET_INVALID },
      });
      expect(admin.updateUserById).not.toHaveBeenCalled();
    });

    it('reset: sets the new password and signs out every session', async () => {
      authClient.auth.verifyOtp.mockResolvedValue({
        data: { user: { id: 'u1' }, session: { access_token: 'jwt' } },
        error: null,
      });
      admin.updateUserById.mockResolvedValue({ data: {}, error: null });
      admin.signOut.mockResolvedValue({ data: null, error: null });

      await expect(service.resetPassword('ok', 'newpassword')).resolves.toEqual(
        { reset: true },
      );
      expect(authClient.auth.verifyOtp).toHaveBeenCalledWith({
        token_hash: 'ok',
        type: 'recovery',
      });
      expect(admin.updateUserById).toHaveBeenCalledWith('u1', {
        password: 'newpassword',
      });
      expect(admin.signOut).toHaveBeenCalledWith('jwt', 'global');
    });

    it('reset: a password Supabase refuses is reported, not swallowed', async () => {
      authClient.auth.verifyOtp.mockResolvedValue({
        data: { user: { id: 'u1' }, session: { access_token: 'jwt' } },
        error: null,
      });
      admin.updateUserById.mockResolvedValue({
        data: null,
        error: new Error('weak_password'),
      });

      await expect(
        service.resetPassword('ok', 'newpassword'),
      ).rejects.toMatchObject({
        response: { code: AuthErrorCodes.PASSWORD_RESET_FAILED },
      });
      expect(admin.signOut).not.toHaveBeenCalled();
    });

    it('reset: refuses over 72 bytes before using up the link', async () => {
      // 40 Greek letters: 40 characters, 80 bytes.
      await expect(
        service.resetPassword('ok', 'α'.repeat(40)),
      ).rejects.toMatchObject({
        response: { code: AuthErrorCodes.PASSWORD_TOO_LONG },
      });
      expect(authClient.auth.verifyOtp).not.toHaveBeenCalled();
    });
  });
});

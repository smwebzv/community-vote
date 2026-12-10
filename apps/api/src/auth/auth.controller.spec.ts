import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { GoogleAuthService } from './google-auth.service';
import { MailService } from 'src/mail/mail.service';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));
jest.mock('@nestjs-modules/mailer', () => ({
  MailerService: class MailerService {},
}));

describe('AuthController', () => {
  let controller: AuthController;
  const auth = {
    register: jest.fn(),
    confirmEmail: jest.fn(),
    resendConfirmation: jest.fn(),
    requestPasswordReset: jest.fn(),
    resetPassword: jest.fn(),
    logout: jest.fn(),
  };
  const mail = { notifyNewUser: jest.fn() };

  beforeEach(async () => {
    jest.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: auth },
        { provide: MailService, useValue: mail },
        { provide: GoogleAuthService, useValue: {} },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('registers and tells the owner about the new sign-up', async () => {
    auth.register.mockResolvedValue({ user: { id: 'u1' } });

    const result = await controller.register({
      name: 'Ana',
      email: 'a@b.com',
      password: 'secret123',
      communityTitle: 'Home',
    } as any);

    expect(result.message).toBe('User registered successfully');
    expect(mail.notifyNewUser).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Ana',
        email: 'a@b.com',
        locale: undefined,
      }),
    );
  });

  it('does not notify the owner when registration fails', async () => {
    auth.register.mockRejectedValue(new Error('nope'));
    await expect(
      controller.register({ name: 'Ana', email: 'a@b.com' } as any),
    ).rejects.toThrow('nope');
    expect(mail.notifyNewUser).not.toHaveBeenCalled();
  });

  it('confirms an email with the token from the link', async () => {
    auth.confirmEmail.mockResolvedValue({ confirmed: true });
    await expect(
      controller.confirmEmail({ token: 't', type: 'signup' }),
    ).resolves.toMatchObject({ confirmed: true });
    expect(auth.confirmEmail).toHaveBeenCalledWith('t', 'signup');
  });

  it('resend always answers the same, whatever the address', async () => {
    auth.resendConfirmation.mockResolvedValue(undefined);
    const a = await controller.resendConfirmation({ email: 'known@x.com' });
    const b = await controller.resendConfirmation({ email: 'unknown@x.com' });
    expect(a).toEqual(b);
  });

  it('forgot-password answers at once and the same, whatever the address', () => {
    // Never resolves: the answer must not wait for the lookup or the mail.
    auth.requestPasswordReset.mockReturnValue(new Promise(() => {}));
    const a = controller.forgotPassword({ email: 'known@x.com' });
    const b = controller.forgotPassword({ email: 'unknown@x.com' });
    expect(a).toEqual(b);
    expect(auth.requestPasswordReset).toHaveBeenCalledWith('known@x.com');
  });

  it('reset-password passes the token and the new password on', async () => {
    auth.resetPassword.mockResolvedValue({ reset: true });
    await expect(
      controller.resetPassword({ token: 't', password: 'newpassword' }),
    ).resolves.toMatchObject({ reset: true });
    expect(auth.resetPassword).toHaveBeenCalledWith('t', 'newpassword');
  });

  it('logout revokes the session of the token in the header', async () => {
    await controller.logout('Bearer the.jwt.token');
    expect(auth.logout).toHaveBeenCalledWith('the.jwt.token');
  });
});

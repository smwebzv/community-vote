import { createHash } from 'node:crypto';
import {
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { GoogleAuthService } from './google-auth.service';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));
jest.mock('@nestjs-modules/mailer', () => ({
  MailerService: class MailerService {},
}));

const sha256 = (v: string) => createHash('sha256').update(v).digest('hex');

describe('GoogleAuthService', () => {
  const prisma = { user: { findUnique: jest.fn(), create: jest.fn() } };
  const signInWithIdToken = jest.fn();
  const supabase = { createAuthClient: () => ({ auth: { signInWithIdToken } }) };
  const mail = { notifyNewUser: jest.fn() };
  const service = new GoogleAuthService(
    prisma as any,
    supabase as any,
    mail as any,
  );
  const google = jest.spyOn(global, 'fetch');
  const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation();
  const env = { ...process.env };

  const back = { code: 'c1', nonce: 'secret', state: sha256('secret') };
  const answer = (body: object, status = 200) =>
    google.mockResolvedValue(new Response(JSON.stringify(body), { status }));

  beforeEach(() => {
    jest.resetAllMocks();
    warn.mockImplementation();
    process.env.GOOGLE_CLIENT_ID = 'client-1';
    process.env.GOOGLE_CLIENT_SECRET = 'shh';
    process.env.APP_URL = 'https://site.test';
    answer({ id_token: 'idt', access_token: 'at' });
    signInWithIdToken.mockResolvedValue({
      data: {
        user: {
          id: 'u1',
          email: 'Ana@Gmail.com',
          user_metadata: { full_name: 'Ana Test' },
        },
        session: { access_token: 'a1', refresh_token: 'r1' },
      },
      error: null,
    });
  });

  afterAll(() => {
    process.env = env;
    google.mockRestore();
    warn.mockRestore();
  });

  it('start: Google gets the hash, only the site gets the secret', () => {
    const { url, nonce } = service.start();
    const query = new URL(url).searchParams;
    expect(query.get('nonce')).toBe(sha256(nonce));
    expect(query.get('state')).toBe(sha256(nonce));
    expect(url).not.toContain(nonce);
    expect(query.get('redirect_uri')).toBe(
      'https://site.test/auth/google/callback',
    );
  });

  it('is off (503) until both Google settings are there', async () => {
    delete process.env.GOOGLE_CLIENT_SECRET;
    expect(() => service.start()).toThrow(ServiceUnavailableException);
    await expect(service.signIn(back)).rejects.toThrow(
      ServiceUnavailableException,
    );
  });

  it('makes a profile on the first sign-in and tells support', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockImplementation(({ data }) => Promise.resolve(data));

    await expect(service.signIn({ ...back, locale: 'el' })).resolves.toEqual({
      user: { id: 'u1', name: 'Ana Test', email: 'ana@gmail.com', locale: 'el' },
      accessToken: 'a1',
      refreshToken: 'r1',
    });
    expect(signInWithIdToken).toHaveBeenCalledWith({
      provider: 'google',
      token: 'idt',
      access_token: 'at',
      nonce: 'secret',
    });
    expect(mail.notifyNewUser).toHaveBeenCalledTimes(1);
    expect(mail.notifyNewUser).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'ana@gmail.com', google: true }),
    );
  });

  it('keeps the profile of someone who signed up by e-mail before', async () => {
    const user = { id: 'u1', name: 'Ana', email: 'ana@gmail.com' };
    prisma.user.findUnique.mockResolvedValue(user);

    expect((await service.signIn(back)).user).toBe(user);
    expect(prisma.user.create).not.toHaveBeenCalled();
    expect(mail.notifyNewUser).not.toHaveBeenCalled();
  });

  it('refuses a return that another browser started, before asking Google', async () => {
    await expect(
      service.signIn({ ...back, nonce: 'someone-else' }),
    ).rejects.toThrow(UnauthorizedException);
    expect(google).not.toHaveBeenCalled();
  });

  it('refuses a used code and a token Supabase rejects, without an address in the log', async () => {
    answer({ error: 'invalid_grant' }, 400);
    await expect(service.signIn(back)).rejects.toThrow(UnauthorizedException);
    expect(signInWithIdToken).not.toHaveBeenCalled();

    answer({ id_token: 'idt' });
    signInWithIdToken.mockResolvedValue({
      data: { user: null, session: null },
      error: { code: 'bad_jwt', message: 'nope' },
    });
    await expect(service.signIn(back)).rejects.toThrow(UnauthorizedException);
    expect(warn.mock.calls).toEqual([
      ['Google sign-in refused: Google: invalid_grant'],
      ['Google sign-in refused: Supabase: bad_jwt'],
    ]);
  });
});

/**
 * HOW IT WORKS
 * "Continue with Google", for people whose confirmation mail never arrives.
 * 1. start() makes a secret (the nonce) and Google's address. The site keeps
 *    the secret in a cookie; Google only gets its hash.
 * 2. Google sends the person back to the site with a one-time code.
 * 3. signIn() trades the code for Google's ID token and hands that to
 *    Supabase, which checks it and opens the session. Supabase refuses a
 *    token whose hash does not match the secret, so a link made in another
 *    browser cannot sign someone in.
 * Google has verified the address, so there is nothing to confirm by mail.
 * An account with the same address is the same account, also when it was
 * never confirmed: Supabase then drops the unconfirmed password.
 */
import { createHash, randomBytes } from 'node:crypto';
import {
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { getAppUrl } from 'src/mail/app-url';
import { MailService } from 'src/mail/mail.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { SupabaseService } from 'src/supabase/supabase.service';
import { normalizeEmail, userSelect } from './auth.service';
import { GoogleSignInDto } from './dto/google-sign-in';

const sha256 = (value: string) =>
  createHash('sha256').update(value).digest('hex');

/** Must match the redirect URI registered in Google Cloud, to the letter. */
const redirectUri = () => `${getAppUrl()}/auth/google/callback`;

@Injectable()
export class GoogleAuthService {
  private readonly logger = new Logger(GoogleAuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly supabase: SupabaseService,
    private readonly mail: MailService,
  ) {}

  private credentials() {
    const id = process.env.GOOGLE_CLIENT_ID?.trim();
    const secret = process.env.GOOGLE_CLIENT_SECRET?.trim();
    if (!id || !secret) {
      throw new ServiceUnavailableException('Google sign-in is not configured');
    }
    return { id, secret };
  }

  start() {
    const nonce = randomBytes(32).toString('base64url');
    const hash = sha256(nonce);
    const query = new URLSearchParams({
      client_id: this.credentials().id,
      redirect_uri: redirectUri(),
      response_type: 'code',
      scope: 'openid email profile',
      prompt: 'select_account',
      state: hash,
      nonce: hash,
    });
    return {
      url: `https://accounts.google.com/o/oauth2/v2/auth?${query.toString()}`,
      nonce,
    };
  }

  async signIn({ code, state, nonce, locale }: GoogleSignInDto) {
    const { id, secret } = this.credentials();
    if (sha256(nonce) !== state) this.refuse('state does not match');

    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        client_id: id,
        client_secret: secret,
        redirect_uri: redirectUri(),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    const tokens = (await res.json().catch(() => ({}))) as {
      id_token?: string;
      access_token?: string;
      error?: string;
    };
    if (!res.ok || !tokens.id_token) {
      this.refuse(`Google: ${tokens.error ?? res.status}`);
    }

    const { data, error } = await this.supabase
      .createAuthClient()
      .auth.signInWithIdToken({
        provider: 'google',
        token: tokens.id_token,
        access_token: tokens.access_token,
        nonce,
      });
    if (error || !data.user?.email) {
      this.refuse(`Supabase: ${error?.code ?? error?.message ?? 'no e-mail'}`);
    }

    return {
      user: await this.profile(
        data.user.id,
        normalizeEmail(data.user.email),
        data.user.user_metadata,
        locale,
      ),
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
    };
  }

  /** Our own row for this Supabase user; made on the first sign-in. */
  private async profile(
    id: string,
    email: string,
    google: { full_name?: unknown; name?: unknown },
    locale?: string,
  ) {
    const existing = await this.prisma.user.findUnique({
      where: { id },
      select: userSelect,
    });
    if (existing) return existing;

    const name = [google.full_name, google.name].find(
      (value): value is string => typeof value === 'string' && !!value.trim(),
    );
    const user = await this.prisma.user.create({
      data: {
        id,
        name: name?.trim() ?? email.split('@')[0],
        email,
        locale: locale === 'el' ? 'el' : 'en',
      },
      select: userSelect,
    });
    void this.mail.notifyNewUser({ ...user, google: true });
    return user;
  }

  /** Says why in the log, without the address; the site only hears "no". */
  private refuse(reason: string): never {
    this.logger.warn(`Google sign-in refused: ${reason}`);
    throw new UnauthorizedException('Google sign-in failed');
  }
}

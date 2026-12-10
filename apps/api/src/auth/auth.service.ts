import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { RegisterUserDto } from './dto/register-user';
import { LoginUserDto } from './dto/login-user';
import { PrismaService } from 'src/prisma/prisma.service';
import { SupabaseService } from 'src/supabase/supabase.service';
import { VoterRole, VoterStatus } from 'generated/prisma/enums';
import { AuthErrors } from './constants/auth.errors';
import { throwAppException } from 'src/common/exceptions/app-error';
import { MailService } from 'src/mail/mail.service';
import { isTransientAuthError } from 'src/supabase/auth-errors';

export const userSelect = {
  id: true,
  name: true,
  email: true,
  locale: true,
  createdAt: true,
  packagePlan: true,
} as const;

/**
 * Supabase Auth stores addresses lower-case and matches them case-insensitively.
 * Do the same here, or "Ana@x.com" and "ana@x.com" end up as two different
 * people in our User table and one Supabase account.
 */
export const normalizeEmail = (email: string) => email.trim().toLowerCase();

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  /** email -> last time a confirmation mail was (re)sent. */
  private readonly resendCooldown = new Map<string, number>();
  /** email -> last time a password reset was requested. */
  private readonly resetCooldown = new Map<string, number>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly supabase: SupabaseService,
    private readonly mail: MailService,
  ) {}

  private async sendConfirmation(
    to: string,
    name: string,
    tokenHash: string,
    type: 'signup' | 'magiclink',
    locale?: string | null,
  ) {
    try {
      await this.mail.sendConfirmEmail({ to, name, tokenHash, type, locale });
    } catch (error) {
      // The account exists; the user can ask for a new mail from the login page.
      this.logger.error(
        `Failed to send confirmation email: ${(error as Error).message}`,
      );
    }
  }

  async register(registerDto: RegisterUserDto) {
    const email = normalizeEmail(registerDto.email);
    // Insensitive: rows created before normalisation may still be mixed-case.
    const existing = await this.prisma.user.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
      select: { id: true },
    });

    if (existing) {
      throwAppException(ConflictException, AuthErrors.USER_ALREADY_EXISTS);
    }
    // 1. Supabase Auth (auth.users). generateLink creates the (unconfirmed)
    // user WITHOUT sending Supabase's own mail; we send our branded one.
    const { data: linkData, error: authError } = await this.supabase
      .getAdminClient()
      .auth.admin.generateLink({
        type: 'signup',
        email,
        password: registerDto.password,
      });
    const authData = { user: linkData?.user };
    const confirmHash = linkData?.properties?.hashed_token;

    if (authError || !authData.user || !confirmHash) {
      throwAppException(
        BadRequestException,
        AuthErrors.AUTH_USER_CREATION_FAILED,
      );
    }

    const finish = <T>(result: T): T => {
      void this.sendConfirmation(
        email,
        registerDto.name,
        confirmHash,
        'signup',
        registerDto.locale,
      );
      return result;
    };

    let user;

    try {
      user = await this.prisma.user.create({
        data: {
          id: authData.user.id,
          name: registerDto.name,
          email,
          locale: registerDto.locale === 'el' ? 'el' : 'en',
        },
        select: userSelect,
      });
    } catch (error) {
      await this.supabase
        .getAdminClient()
        .auth.admin.deleteUser(authData.user.id);
      throwAppException(BadRequestException, AuthErrors.USER_CREATION_FAILED);
    }

    if (registerDto.communityTitle) {
      try {
        const community = await this.prisma.community.create({
          data: {
            title: registerDto.communityTitle,
          },
        });

        const member = await this.prisma.communityMembers.create({
          data: {
            memberId: user.id,
            communityId: community.id,
            memberRole: VoterRole.ADMIN,
            memberStatus: VoterStatus.APPROVED,
          },
        });
        return finish({ user, community, member });
      } catch (error) {
        throwAppException(
          BadRequestException,
          AuthErrors.COMMUNITY_CREATION_FAILED,
        );
      }
    }

    const community = await this.prisma.community.findUnique({
      where: { id: registerDto.communityId },
    });

    if (!community) {
      throwAppException(NotFoundException, AuthErrors.COMMUNITY_NOT_FOUND);
    }

    const existingMember = await this.prisma.communityMembers.findFirst({
      where: {
        memberId: user.id,
        communityId: registerDto.communityId,
      },
    });

    if (existingMember) {
      throwAppException(
        ConflictException,
        AuthErrors.USER_ALREADY_IN_COMMUNITY,
      );
    }

    try {
      const member = await this.prisma.communityMembers.create({
        data: {
          memberId: user.id,
          communityId: registerDto.communityId,
          memberRole: VoterRole.VOTER,
          memberStatus: VoterStatus.PENDING,
        },
      });

      // Tell the community admins someone is waiting. Never blocks sign-up.
      void this.mail.notifyAdminsOfPendingMember(member.id);

      return finish({ user, community, member });
    } catch (error) {
      throwAppException(
        BadRequestException,
        AuthErrors.COMMUNITY_MEMBER_CREATION_FAILED,
      );
    }
  }

  async login(loginDto: LoginUserDto, role: VoterRole) {
    const { data, error } = await this.supabase
      .getAdminClient()
      .auth.signInWithPassword({
        email: loginDto.email,
        password: loginDto.password,
      });
    if (
      error?.code === 'email_not_confirmed' ||
      (data.user && !data.user.email_confirmed_at)
    ) {
      // No address in the log: only that someone wanted in and could not.
      this.logger.warn('Login refused: email not confirmed');
      throwAppException(UnauthorizedException, AuthErrors.EMAIL_NOT_CONFIRMED);
    }
    if (error || !data.user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // By id, not by the typed address: Supabase already matched the e-mail
    // case-insensitively, and the id is what links its user to ours.
    const user = await this.prisma.user.findUnique({
      where: { id: data.user.id },
      select: userSelect,
    });

    if (!user) {
      throw new UnauthorizedException('User profile not found');
    }

    return {
      user,
      accessToken: data.session?.access_token,
      refreshToken: data.session?.refresh_token,
    };
  }

  async refresh(refreshToken: string) {
    const { data, error } = await this.supabase
      .getAdminClient()
      .auth.refreshSession({
        refresh_token: refreshToken,
      });
    // 401 tells the frontend the session is over and it deletes the cookies.
    // An unreachable Supabase must not do that, so it gets a 503 instead.
    if (isTransientAuthError(error)) {
      throw new ServiceUnavailableException('Auth service unavailable');
    }
    if (error || !data.session) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    return {
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
    };
  }

  /**
   * Ends this session at Supabase, so its refresh token stops working even
   * if a copy of the cookie survives. Only this device: other sessions stay.
   * Best effort: the frontend clears its cookies whatever happens here.
   */
  async logout(accessToken: string) {
    const { error } = await this.supabase
      .getAdminClient()
      .auth.admin.signOut(accessToken, 'local');
    if (error) {
      this.logger.warn(`Sign-out at Supabase failed: ${error.message}`);
    }
  }

  /** Confirms the e-mail address from the link in the confirmation mail. */
  async confirmEmail(tokenHash: string, type: 'signup' | 'magiclink') {
    const { data, error } = await this.supabase
      .createAuthClient()
      .auth.verifyOtp({ token_hash: tokenHash, type });

    if (error) {
      this.logger.warn(
        `Confirmation link refused (${type}): ${error.code ?? error.message}`,
      );
      throwAppException(BadRequestException, AuthErrors.EMAIL_CONFIRM_INVALID);
    }

    const info = await this.confirmedUserForSupport(
      data?.user?.id,
      data?.user?.email,
    );
    if (info) void this.mail.notifyEmailConfirmed(info);
    return { confirmed: true };
  }

  private async confirmedUserForSupport(
    userId?: string | null,
    email?: string | null,
  ) {
    try {
      const user = userId
        ? await this.prisma.user.findUnique({
            where: { id: userId },
            select: { name: true, email: true, locale: true },
          })
        : email
          ? await this.prisma.user.findFirst({
              where: { email: { equals: email, mode: 'insensitive' } },
              select: { name: true, email: true, locale: true },
            })
          : null;
      const address = user?.email ?? email?.trim();
      if (!address) return null;
      return {
        name: user?.name ?? address,
        email: address,
        locale: user?.locale,
      };
    } catch (error) {
      this.logger.error(
        `Failed to look up confirmed user for support: ${(error as Error).message}`,
      );
      return null;
    }
  }

  /**
   * Sends a fresh confirmation mail. Never reveals whether the address is
   * registered (always resolves), and is rate-limited per address.
   */
  async resendConfirmation(rawEmail: string) {
    const email = normalizeEmail(rawEmail);
    const last = this.resendCooldown.get(email) ?? 0;
    if (Date.now() - last < 60_000) return;
    this.resendCooldown.set(email, Date.now());

    const user = await this.prisma.user.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
      select: { id: true, name: true, email: true, locale: true },
    });
    if (!user) return;

    const admin = this.supabase.getAdminClient().auth.admin;
    const { data: authUser } = await admin.getUserById(user.id);
    if (!authUser?.user || authUser.user.email_confirmed_at) return;

    // Supabase's copy of the address is the one the link is issued for.
    const to = authUser.user.email ?? user.email;
    const { data, error } = await admin.generateLink({
      type: 'magiclink',
      email: to,
    });
    const hash = data?.properties?.hashed_token;
    if (error || !hash) {
      this.logger.error(
        `Could not create confirmation link: ${error?.message ?? 'no token'}`,
      );
      return;
    }

    await this.sendConfirmation(to, user.name, hash, 'magiclink', user.locale);
  }

  /**
   * Mails a one-time link to choose a new password. Never throws and never
   * reveals whether the address is registered; rate-limited per address.
   * The controller does not await it, so the response time gives nothing
   * away either.
   */
  async requestPasswordReset(rawEmail: string): Promise<void> {
    const email = normalizeEmail(rawEmail);
    const last = this.resetCooldown.get(email) ?? 0;
    if (Date.now() - last < 60_000) return;
    this.resetCooldown.set(email, Date.now());

    try {
      const user = await this.prisma.user.findFirst({
        where: { email: { equals: email, mode: 'insensitive' } },
        select: { id: true, name: true, email: true, locale: true },
      });
      if (!user) return;

      const admin = this.supabase.getAdminClient().auth.admin;
      const { data: authUser } = await admin.getUserById(user.id);
      if (!authUser?.user) return;

      // Supabase's copy of the address is the one the link is issued for.
      const to = authUser.user.email ?? user.email;
      const { data, error } = await admin.generateLink({
        type: 'recovery',
        email: to,
      });
      const hash = data?.properties?.hashed_token;
      if (error || !hash) {
        this.logger.error(
          `Could not create password reset link: ${error?.message ?? 'no token'}`,
        );
        return;
      }

      await this.mail.sendPasswordResetEmail({
        to,
        name: user.name,
        tokenHash: hash,
        locale: user.locale,
      });
    } catch (error) {
      this.logger.error(
        `Failed to send password reset email: ${(error as Error).message}`,
      );
    }
  }

  /**
   * Sets a new password from the link in the reset mail, then ends every
   * session of the account: whoever knew the old password is logged out.
   * Opening the link also proves the address, so Supabase marks it confirmed.
   */
  async resetPassword(tokenHash: string, password: string) {
    // Checked before the token is used up: a refused password would
    // otherwise burn the one-time link.
    if (Buffer.byteLength(password, 'utf8') > 72) {
      throwAppException(BadRequestException, AuthErrors.PASSWORD_TOO_LONG);
    }

    const { data, error } = await this.supabase
      .createAuthClient()
      .auth.verifyOtp({ token_hash: tokenHash, type: 'recovery' });
    const userId = data?.user?.id;
    if (error || !userId) {
      throwAppException(BadRequestException, AuthErrors.PASSWORD_RESET_INVALID);
    }

    const admin = this.supabase.getAdminClient().auth.admin;
    const { error: updateError } = await admin.updateUserById(userId, {
      password,
    });
    if (updateError) {
      this.logger.error(`Password reset failed: ${updateError.message}`);
      throwAppException(BadRequestException, AuthErrors.PASSWORD_RESET_FAILED);
    }

    const accessToken = data.session?.access_token;
    if (accessToken) {
      const { error: signOutError } = await admin.signOut(
        accessToken,
        'global',
      );
      if (signOutError) {
        this.logger.warn(
          `Sign-out after password reset failed: ${signOutError.message}`,
        );
      }
    }

    return { reset: true };
  }
}

import { Controller, Post, Body, HttpCode, Headers } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { RegisterUserDto } from './dto/register-user';
import { LoginUserDto } from './dto/login-user';
import { Public } from 'src/common/decorators/public.decorator';
import { VoterRole } from 'generated/prisma/enums';
import { MailService } from 'src/mail/mail.service';
import { ConfirmEmailDto, ResendConfirmationDto } from './dto/confirm-email';
import { RefreshTokenDto } from './dto/refresh-token';
import { ForgotPasswordDto, ResetPasswordDto } from './dto/password-reset';
import { GoogleSignInDto } from './dto/google-sign-in';
import { GoogleAuthService } from './google-auth.service';

// Brute-force protection: 10 requests / minute / IP on every auth route.
@Throttle({ default: { limit: 10, ttl: 60_000 } })
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly mail: MailService,
    private readonly google: GoogleAuthService,
  ) {}

  @Public()
  @Post('register')
  async register(@Body() registerDto: RegisterUserDto) {
    const user = await this.authService.register(registerDto);

    // Tell the owner about the new sign-up. Not awaited: a mail problem must
    // never delay or fail the registration itself.
    void this.mail.notifyNewUser({
      name: registerDto.name,
      email: registerDto.email,
      locale: registerDto.locale,
      communityTitle: registerDto.communityTitle,
      joinedCommunityTitle: registerDto.communityId
        ? ((user as { community?: { title?: string } })?.community?.title ??
          registerDto.communityId)
        : null,
    });
    return { message: 'User registered successfully', user };
  }

  @Public()
  @Post('confirm-email')
  @HttpCode(200)
  async confirmEmail(@Body() dto: ConfirmEmailDto) {
    const result = await this.authService.confirmEmail(dto.token, dto.type);
    return { message: 'Email confirmed', ...result };
  }

  @Public()
  @Post('resend-confirmation')
  @HttpCode(200)
  async resendConfirmation(@Body() dto: ResendConfirmationDto) {
    await this.authService.resendConfirmation(dto.email);
    return {
      message: 'If this account still needs confirmation, a new email is on its way.',
    };
  }

  /**
   * Not awaited: answering before the lookup and the mail means neither the
   * reply nor its timing says whether the address has an account.
   */
  @Public()
  @Post('forgot-password')
  @HttpCode(200)
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    void this.authService.requestPasswordReset(dto.email);
    return {
      message:
        'If an account exists for this address, a reset link is on its way.',
    };
  }

  @Public()
  @Post('reset-password')
  @HttpCode(200)
  async resetPassword(@Body() dto: ResetPasswordDto) {
    const result = await this.authService.resetPassword(
      dto.token,
      dto.password,
    );
    return { message: 'Password changed', ...result };
  }

  @Public()
  @Post('login')
  @HttpCode(200)
  async login(@Body() loginDto: LoginUserDto) {
    const result = await this.authService.login(loginDto, VoterRole.VOTER);
    return { message: 'Login successful', ...result };
  }

  /** Google's address and the secret the site keeps until they come back. */
  @Public()
  @Post('google/start')
  @HttpCode(200)
  startGoogle() {
    return this.google.start();
  }

  @Public()
  @Post('google')
  @HttpCode(200)
  async googleSignIn(@Body() dto: GoogleSignInDto) {
    const result = await this.google.signIn(dto);
    return { message: 'Login successful', ...result };
  }

  /** Revokes the caller's session. The global guard has checked the token. */
  @Post('logout')
  @HttpCode(204)
  async logout(@Headers('authorization') authorization: string) {
    await this.authService.logout(authorization.slice('Bearer '.length));
  }

  @Post('refresh')
  @Public()
  async refresh(@Body() body: RefreshTokenDto) {
    const result = await this.authService.refresh(body.refreshToken);
    return { message: 'Refresh successful', ...result };
  }
}

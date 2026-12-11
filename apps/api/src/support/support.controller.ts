import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Public } from 'src/common/decorators/public.decorator';
import { MailService } from 'src/mail/mail.service';
import { SupportMessageDto } from './dto/support-message';

/**
 * The Help box in the corner of every page. Public: someone who can't sign in
 * needs it most. It only ever emails our own support inbox, so it can't be
 * used to send mail to anyone else.
 */
@Controller('support')
export class SupportController {
  constructor(private readonly mail: MailService) {}

  // Per visitor, as the browser calls this itself (not the site's server).
  @Throttle({ default: { limit: 5, ttl: 3_600_000 } })
  @Public()
  @Post()
  @HttpCode(204)
  async send(@Body() dto: SupportMessageDto): Promise<void> {
    // Awaited: the visitor is told it arrived only when the mail has left.
    await this.mail.sendSupportMessage(dto);
  }
}

import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { DeleteAccountDto } from './dto/delete-account.dto';
import { PrivacyService } from './privacy.service';

/** Self-service data rights for the signed-in user. */
@Controller('privacy')
@Throttle({ default: { limit: 5, ttl: 60_000 } })
export class PrivacyController {
  constructor(private readonly privacy: PrivacyService) {}

  @Get('export')
  export(@CurrentUser('id') userId: string) {
    return this.privacy.exportData(userId);
  }

  @Post('delete-account')
  @HttpCode(200)
  deleteAccount(
    @CurrentUser('id') userId: string,
    @Body() dto: DeleteAccountDto,
  ) {
    return this.privacy.deleteAccount(userId, dto.email);
  }
}

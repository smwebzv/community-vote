import { Controller, Post, Body } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { VoteService } from './vote.service';
import { SubmitVoteDto } from './dto/submit-vote.dto';

@Throttle({ default: { limit: 30, ttl: 60_000 } })
@Controller('vote')
export class VoteController {
  constructor(private readonly voteService: VoteService) {}

  @Post()
  async submitVote(
    @CurrentUser('id') userId: string,
    @Body() dto: SubmitVoteDto,
  ) {
    return await this.voteService.submitVote(dto, userId);
  }
}
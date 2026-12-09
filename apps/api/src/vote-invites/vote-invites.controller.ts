import type { InviteBallot, Sendable } from '@community-vote/shared';
import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Public } from 'src/common/decorators/public.decorator';
import { CastInviteVoteDto } from './dto/cast-invite-vote.dto';
import { VoteInvitesService } from './vote-invites.service';

/**
 * Public on purpose: the unguessable token in the URL is the credential,
 * so members can vote straight from the email without logging in.
 */
// Token-guessing protection: the token is the only credential on these routes.
@Throttle({ default: { limit: 30, ttl: 60_000 } })
@Controller('vote-invites')
export class VoteInvitesController {
  constructor(private readonly voteInvites: VoteInvitesService) {}

  @Public()
  @Get(':token')
  get(@Param('token') token: string): Promise<Sendable<InviteBallot>> {
    return this.voteInvites.getByToken(token);
  }

  @Public()
  @Post(':token/vote')
  vote(@Param('token') token: string, @Body() dto: CastInviteVoteDto) {
    return this.voteInvites.castVote(token, dto);
  }
}

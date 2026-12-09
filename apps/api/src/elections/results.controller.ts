import type { PublicResults, Sendable } from '@community-vote/shared';
import { Controller, Get, Param } from '@nestjs/common';
import { Public } from 'src/common/decorators/public.decorator';
import { ResultsShareService } from './results-share.service';

/**
 * Public on purpose: the unguessable token is the credential.
 * The payload is counts only — who voted is never included.
 */
@Controller('results')
export class ResultsController {
  constructor(private readonly results: ResultsShareService) {}

  @Public()
  @Get(':token')
  get(@Param('token') token: string): Promise<Sendable<PublicResults>> {
    return this.results.getByToken(token);
  }
}

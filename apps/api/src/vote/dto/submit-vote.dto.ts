import type { BallotAnswer, SubmitVoteBody } from '@community-vote/shared';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

export class BallotAnswerDto implements BallotAnswer {
  @IsString()
  @IsNotEmpty()
  questionId: string;

  @IsString()
  @IsNotEmpty()
  candidateId: string;
}

export class SubmitVoteDto implements SubmitVoteBody {
  @IsString()
  @IsNotEmpty()
  electionId: string;

  @IsString()
  @IsNotEmpty()
  communityId: string;

  /** One option, when the ballot has a single question. */
  @IsOptional()
  @IsString()
  candidateId?: string;

  /** One option per question. Required when the ballot asks more than one. */
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BallotAnswerDto)
  answers?: BallotAnswerDto[];
}

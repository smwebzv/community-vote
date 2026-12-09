import type { CastInviteVoteBody } from '@community-vote/shared';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { BallotAnswerDto } from 'src/vote/dto/submit-vote.dto';

export class CastInviteVoteDto implements CastInviteVoteBody {
  @ValidateIf((dto) => !dto.answers?.length)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  candidateId?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BallotAnswerDto)
  answers?: BallotAnswerDto[];
}

import { Type } from 'class-transformer';
import { IsIn, IsNotEmpty, IsString } from 'class-validator';
import { VOTE_PASS_SIZES, type VotePassSize } from '../plans';

export class VotePassCheckoutDto {
  @Type(() => Number)
  @IsIn([...VOTE_PASS_SIZES])
  voters: VotePassSize;
}

export class VotePassConfirmDto {
  @IsString()
  @IsNotEmpty()
  transactionId: string;
}

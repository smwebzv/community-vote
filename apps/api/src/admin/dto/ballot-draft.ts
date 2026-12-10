import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class BallotDraftDto {
  /** The site checks the same length before it asks. */
  @IsString()
  @IsNotEmpty()
  @MaxLength(4000)
  description: string;
}

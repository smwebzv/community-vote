import { Type } from 'class-transformer';
import {
  IsArray,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { ElectionStatus } from 'generated/prisma/client';
import { BallotOption, BallotQuestionInput } from 'src/elections/ballot-questions';

export class AddElectionDto {
  @IsString()
  @IsNotEmpty()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(ElectionStatus)
  status?: ElectionStatus;

  @Type(() => Date)
  @IsDate()
  @IsNotEmpty()
  startDate?: Date;

  @Type(() => Date)
  @IsDate()
  @IsNotEmpty()
  endDate?: Date;

  @IsOptional()
  @IsArray()
  candidates?: BallotOption[];

  @IsOptional()
  @IsArray()
  questions?: BallotQuestionInput[];
}
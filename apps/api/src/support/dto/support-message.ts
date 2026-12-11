import { IsEmail, IsString, Matches, MaxLength } from 'class-validator';

export class SupportMessageDto {
  /** Where the answer goes. */
  @IsEmail()
  email: string;

  @IsString()
  @Matches(/\S/)
  @MaxLength(4000)
  message: string;
}

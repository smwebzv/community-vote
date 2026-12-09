import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class InviteMembersDto {
  /** One or more addresses separated by comma, semicolon, space or newline. */
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  emails: string;
}

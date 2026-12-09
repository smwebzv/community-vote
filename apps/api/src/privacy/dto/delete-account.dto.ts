import { IsEmail, IsNotEmpty } from 'class-validator';

export class DeleteAccountDto {
  /** The account's own email, typed again so a stray click cannot delete it. */
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

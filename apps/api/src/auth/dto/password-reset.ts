import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class ForgotPasswordDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

export class ResetPasswordDto {
  @IsString()
  @IsNotEmpty()
  token: string;

  /** Supabase (bcrypt) refuses more than 72 bytes; the service checks bytes. */
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;
}

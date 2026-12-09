import { IsEmail, IsIn, IsNotEmpty, IsString } from 'class-validator';

export class ConfirmEmailDto {
  @IsString()
  @IsNotEmpty()
  token: string;

  @IsIn(['signup', 'magiclink'])
  type: 'signup' | 'magiclink';
}

export class ResendConfirmationDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

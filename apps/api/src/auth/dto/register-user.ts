import { IsString, IsNotEmpty, IsEmail, IsOptional, IsIn } from 'class-validator';

export class RegisterUserDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsString()
  @IsOptional()
  communityTitle: string;

  @IsString()
  @IsOptional()
  communityId: string;

  @IsOptional()
  @IsIn(['en', 'el'])
  locale?: string;
}
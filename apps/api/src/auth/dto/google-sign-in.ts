import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

/** What the site's /auth/google/callback passes on. */
export class GoogleSignInDto {
  /** From Google, in the address of the callback. */
  @IsString()
  @IsNotEmpty()
  code: string;

  /** From Google too: the hash we sent along, unchanged. */
  @IsString()
  @IsNotEmpty()
  state: string;

  /** From the cookie of the browser that started the sign-in. */
  @IsString()
  @IsNotEmpty()
  nonce: string;

  @IsOptional()
  @IsIn(['en', 'el'])
  locale?: string;
}

/**
 * HOW IT WORKS
 * The site's "Allow Claude?" page (/oauth/consent) calls these two routes
 * with the signed-in user's own token (the global guard has checked it).
 * Supabase's OAuth server holds the request itself: we only pass the calls
 * on, because the site has no Supabase keys. Supabase answers with where
 * the browser goes next: back to Claude with a code, or with access_denied.
 */
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Param,
  Post,
  ServiceUnavailableException,
} from '@nestjs/common';
import type {
  OAuthAuthorization,
  OAuthConsentBody,
  OAuthRedirect,
  Sendable,
} from '@community-vote/shared';
import { ConsentDto } from './dto/consent.dto';

/** Supabase's ids are short random strings; nothing else goes into the URL. */
const AUTHORIZATION_ID = /^[A-Za-z0-9_-]{1,64}$/;

@Controller('oauth/authorizations')
export class OAuthConsentController {
  @Get(':id')
  details(
    @Param('id') id: string,
    @Headers('authorization') authorization: string,
  ): Promise<Sendable<OAuthAuthorization>> {
    return supabaseOAuth(id, '', authorization);
  }

  @Post(':id/consent')
  @HttpCode(200)
  consent(
    @Param('id') id: string,
    @Body() dto: ConsentDto,
    @Headers('authorization') authorization: string,
  ): Promise<Sendable<OAuthRedirect>> {
    return supabaseOAuth(id, '/consent', authorization, { action: dto.action });
  }
}

async function supabaseOAuth<T>(
  id: string,
  suffix: string,
  authorization: string,
  body?: OAuthConsentBody,
): Promise<T> {
  if (!AUTHORIZATION_ID.test(id)) {
    throw new BadRequestException('Invalid authorization id');
  }
  let response: Response;
  try {
    response = await fetch(
      `${process.env.SUPABASE_URL}/auth/v1/oauth/authorizations/${id}${suffix}`,
      {
        method: body ? 'POST' : 'GET',
        headers: {
          apikey: String(process.env.SUPABASE_ANON_KEY),
          Authorization: authorization,
          'Content-Type': 'application/json',
          // What supabase-js sends with these calls.
          'X-Supabase-Api-Version': '2024-01-01',
        },
        body: body ? JSON.stringify(body) : undefined,
      },
    );
  } catch {
    throw new ServiceUnavailableException('Auth service unavailable');
  }
  if (response.status >= 500) {
    throw new ServiceUnavailableException('Auth service unavailable');
  }
  if (!response.ok) {
    throw new BadRequestException(
      'This authorization request is invalid or has expired',
    );
  }
  return (await response.json()) as T;
}

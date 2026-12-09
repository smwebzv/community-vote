import {
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthApiError, AuthRetryableFetchError } from '@supabase/supabase-js';
import { SupabaseAuthGuard } from './supabase-auth.guard';
import { SupabaseService } from '../../supabase/supabase.service';

describe('SupabaseAuthGuard', () => {
  const getUser = jest.fn();
  const supabase = {
    getAdminClient: () => ({ auth: { getUser } }),
  } as unknown as SupabaseService;
  const reflector = {
    getAllAndOverride: () => false,
  } as unknown as Reflector;
  const guard = new SupabaseAuthGuard(reflector, supabase);

  function contextWith(authorization?: string) {
    const request = { headers: { authorization } } as Record<string, unknown>;
    return {
      request,
      context: {
        switchToHttp: () => ({ getRequest: () => request }),
        getHandler: () => undefined,
        getClass: () => undefined,
      } as never,
    };
  }

  beforeEach(() => getUser.mockReset());

  it('accepts a valid token', async () => {
    getUser.mockResolvedValue({ data: { user: { id: 'u1' } }, error: null });
    const { context, request } = contextWith('Bearer good');
    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request.user).toEqual({ id: 'u1' });
  });

  it('answers a bad token with 401', async () => {
    getUser.mockResolvedValue({
      data: { user: null },
      error: new AuthApiError('invalid JWT', 401, 'bad_jwt'),
    });
    await expect(
      guard.canActivate(contextWith('Bearer bad').context),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('answers an unreachable Supabase with 503, not 401', async () => {
    getUser.mockResolvedValue({
      data: { user: null },
      error: new AuthRetryableFetchError('fetch failed', 0),
    });
    await expect(
      guard.canActivate(contextWith('Bearer good').context),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('refuses a token issued to an OAuth app (Claude): those are for /mcp only', async () => {
    getUser.mockResolvedValue({ data: { user: { id: 'u1' } }, error: null });
    const claims = Buffer.from(JSON.stringify({ client_id: 'claude' })).toString(
      'base64url',
    );
    await expect(
      guard.canActivate(contextWith(`Bearer h.${claims}.s`).context),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('answers a missing header with 401', async () => {
    await expect(
      guard.canActivate(contextWith(undefined).context),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});

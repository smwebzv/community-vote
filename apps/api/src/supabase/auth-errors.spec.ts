import { AuthApiError, AuthRetryableFetchError } from '@supabase/supabase-js';
import { isTransientAuthError } from './auth-errors';

describe('isTransientAuthError', () => {
  it('is true when Supabase could not be reached or failed', () => {
    expect(isTransientAuthError(new AuthRetryableFetchError('down', 0))).toBe(
      true,
    );
    expect(
      isTransientAuthError(new AuthRetryableFetchError('bad gw', 502)),
    ).toBe(true);
    expect(
      isTransientAuthError(new AuthApiError('oops', 500, 'unexpected_failure')),
    ).toBe(true);
  });

  it('is false for a token Supabase rejected', () => {
    expect(
      isTransientAuthError(
        new AuthApiError(
          'Invalid Refresh Token',
          400,
          'refresh_token_not_found',
        ),
      ),
    ).toBe(false);
    expect(
      isTransientAuthError(new AuthApiError('jwt expired', 401, 'bad_jwt')),
    ).toBe(false);
  });

  it('is false when there is no error', () => {
    expect(isTransientAuthError(null)).toBe(false);
    expect(isTransientAuthError(undefined)).toBe(false);
  });
});

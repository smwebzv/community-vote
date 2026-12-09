import { isAuthRetryableFetchError } from '@supabase/supabase-js';

/**
 * True when Supabase Auth could not be reached or failed on its side
 * (network error, 5xx). Such an error says nothing about the token, so it
 * must not be answered with 401: the frontend treats 401 as "session over"
 * and would log the user out during a short outage.
 */
export function isTransientAuthError(error: unknown): boolean {
  if (!error) return false;
  if (isAuthRetryableFetchError(error)) return true;
  const status = (error as { status?: unknown }).status;
  return typeof status === 'number' && status >= 500;
}

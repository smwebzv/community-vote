/**
 * Reads a Supabase access token's claims WITHOUT checking its signature.
 * Only for a token Supabase has just accepted (auth.getUser), or for a
 * decision that grants nothing.
 */
export type JwtClaims = {
  /** Set only on tokens issued through Supabase's OAuth server (e.g. Claude). */
  client_id?: string;
  /** Expiry, seconds since epoch. */
  exp?: number;
};

export function jwtClaims(token: string): JwtClaims {
  try {
    return JSON.parse(
      Buffer.from(token.split('.')[1], 'base64url').toString('utf8'),
    ) as JwtClaims;
  } catch {
    return {};
  }
}

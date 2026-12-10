/**
 * HOW IT WORKS
 * "Continue with Google": the button opens /auth/google, which asks the API
 * for Google's address and keeps a secret in a cookie (and where the person
 * was going). Google sends them back to /auth/google/callback, which passes
 * the one-time code and the secret to the API and gets the session. The
 * checks themselves are in apps/api, google-auth.service.ts.
 */
export const GOOGLE_COOKIE = "google_login";
export const GOOGLE_COOKIE_PATH = "/auth/google";

/** Where the person was going: an invite, or a page that needs a login. */
export type GoogleTrip = { communityId?: string | null; next?: string | null };

/** `path` with what we know about the trip, and a note when Google failed. */
export function withTrip(
  path: "/login" | "/auth/google",
  trip: GoogleTrip,
  failed = false,
): string {
  const query = new URLSearchParams();
  if (trip.communityId) query.set("communityId", trip.communityId);
  if (trip.next) query.set("next", trip.next);
  if (failed) query.set("google", "failed");
  return query.size ? `${path}?${query}` : path;
}

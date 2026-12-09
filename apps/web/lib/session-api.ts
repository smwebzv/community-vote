/**
 * Talks to the API about the session itself (refresh, logout). Shared by the
 * proxy and server actions, so it must not import next/headers.
 */

export type RefreshResult =
  | { ok: true; accessToken: string; refreshToken?: string }
  /**
   * sessionEnded: the API rejected the refresh token, so the session is over.
   * Otherwise it was a hiccup (API or Supabase down, rate limit, network):
   * keep the cookies and try again on the next request.
   */
  | { ok: false; sessionEnded: boolean };

/** Only these mean "this refresh token is no good". 429 and 5xx do not. */
export function sessionEndedStatus(status: number): boolean {
  return status === 400 || status === 401 || status === 403;
}

export async function requestTokenRefresh(
  refreshToken: string,
): Promise<RefreshResult> {
  let res: Response;
  try {
    res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
    });
  } catch {
    return { ok: false, sessionEnded: false };
  }
  if (!res.ok) {
    return { ok: false, sessionEnded: sessionEndedStatus(res.status) };
  }
  const data = (await res.json().catch(() => null)) as {
    accessToken?: string;
    refreshToken?: string;
  } | null;
  if (!data?.accessToken) return { ok: false, sessionEnded: false };
  return {
    ok: true,
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
  };
}

/**
 * Asks the API to end this session at Supabase, so the refresh token stops
 * working. Best effort with a short timeout: logging out must never hang or
 * fail because the API is slow.
 */
export async function revokeSession(accessToken: string | undefined) {
  if (!accessToken) return;
  try {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/logout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    // The cookies are cleared anyway; the token then simply expires.
  }
}

"use server";

import { clearAuthCookies, setAuthCookies } from "@/lib/auth-tokens";
import { requestTokenRefresh } from "@/lib/session-api";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Renews the access token. Returns null when the API could not answer
 * (outage, rate limit): the session is kept and the caller shows its error.
 * Only a refresh token the API rejects ends the session.
 */
export async function refreshAccessToken() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get("refresh_token")?.value;

  if (!refreshToken) {
    redirect("/login");
  }

  const result = await requestTokenRefresh(refreshToken);
  if (result.ok) {
    await setAuthCookies(result.accessToken, result.refreshToken);
    return result;
  }
  if (result.sessionEnded) {
    await clearAuthCookies();
    redirect("/login");
  }
  return null;
}

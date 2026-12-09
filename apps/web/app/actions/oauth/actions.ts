"use server";

import type { OAuthConsentBody, OAuthRedirect } from "@community-vote/shared";
import { apiFetch } from "@/lib/api";
import { apiPath, isSafeId } from "@/lib/api-path";
import { httpUrl } from "@/lib/redirects";

/**
 * The answer on "Allow Claude?". Returns where the browser goes next (back
 * to the app, with a code or with access_denied), or nothing on a failure.
 */
export async function decideConsent(
  authorizationId: string,
  action: OAuthConsentBody["action"],
): Promise<{ redirectUrl?: string }> {
  if (!isSafeId(authorizationId)) return {};
  if (action !== "approve" && action !== "deny") return {};

  const res = await apiFetch(
    apiPath`/oauth/authorizations/${authorizationId}/consent`,
    {
      method: "POST",
      body: JSON.stringify({ action } satisfies OAuthConsentBody),
    },
  );
  if (!res.ok) return {};
  const data = (await res.json().catch(() => null)) as OAuthRedirect | null;
  const redirectUrl = httpUrl(data?.redirect_url);
  return redirectUrl ? { redirectUrl } : {};
}

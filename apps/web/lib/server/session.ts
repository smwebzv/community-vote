import { applyUserLocale } from "@/app/actions/user/locale/actions";
import { apiPath, isSafeId } from "@/lib/api-path";
import { setAuthCookies, type SessionUser } from "@/lib/server/auth";

/**
 * After a successful sign-in, by password or Google: the cookies, the user's
 * language and, from an invite link, the request to join that community.
 */
export async function startSession(
  data: { accessToken: string; refreshToken: string; user: SessionUser },
  invitedTo: unknown,
) {
  await setAuthCookies(data.accessToken, data.refreshToken, data.user);
  await applyUserLocale(data.user?.locale);

  const communityId = String(invitedTo ?? "").trim();
  // The id comes from the ?communityId= of the login link: only a plain id
  // may go into the path, or a crafted link could make this POST hit any
  // endpoint with the fresh token (e.g. "../billing/cancel?").
  if (isSafeId(communityId) && data.accessToken) {
    await fetch(
      process.env.NEXT_PUBLIC_API_URL + apiPath`/community/${communityId}/join`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.accessToken}`,
        },
      },
    );
  }
}

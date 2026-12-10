import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { isSafeId } from "@/lib/api-path";
import {
  GOOGLE_COOKIE,
  GOOGLE_COOKIE_PATH,
  withTrip,
  type GoogleTrip,
} from "@/lib/google-login";
import { safeNextPath } from "@/lib/redirects";

/** Off to Google. See lib/google-login.ts. */
export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams;
  const communityId = query.get("communityId");
  const trip: GoogleTrip = {
    communityId: isSafeId(communityId) ? communityId : null,
    next: safeNextPath(query.get("next")),
  };

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/auth/google/start`,
    { method: "POST", cache: "no-store" },
  ).catch(() => null);
  if (!res?.ok) redirect(withTrip("/login", trip, true));
  const { url, nonce } = (await res.json()) as { url: string; nonce: string };

  (await cookies()).set(GOOGLE_COOKIE, JSON.stringify({ ...trip, nonce }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: GOOGLE_COOKIE_PATH,
    maxAge: 10 * 60,
  });
  redirect(url);
}

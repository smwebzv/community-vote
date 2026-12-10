import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import {
  GOOGLE_COOKIE,
  GOOGLE_COOKIE_PATH,
  withTrip,
  type GoogleTrip,
} from "@/lib/google-login";
import { getRequestLocale } from "@/lib/i18n/locale";
import { safeNextPath } from "@/lib/redirects";
import { startSession } from "@/lib/server/session";

function readTrip(raw: string | undefined): GoogleTrip & { nonce?: string } {
  try {
    return JSON.parse(raw ?? "") ?? {};
  } catch {
    return {};
  }
}

/** Back from Google. See lib/google-login.ts. */
export async function GET(req: NextRequest) {
  const store = await cookies();
  const { nonce, ...trip } = readTrip(store.get(GOOGLE_COOKIE)?.value);
  store.delete({ name: GOOGLE_COOKIE, path: GOOGLE_COOKIE_PATH });

  const query = req.nextUrl.searchParams;
  // They pressed Cancel at Google: back to the form, nothing went wrong.
  if (query.get("error") === "access_denied") redirect(withTrip("/login", trip));

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/google`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      code: query.get("code"),
      state: query.get("state"),
      nonce,
      locale: await getRequestLocale(),
    }),
    cache: "no-store",
  }).catch(() => null);
  if (!res?.ok) redirect(withTrip("/login", trip, true));

  await startSession(await res.json(), trip.communityId);
  redirect(safeNextPath(trip.next) ?? "/my-communities");
}

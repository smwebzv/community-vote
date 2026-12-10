import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isSafeId } from "@/lib/api-path";

/**
 * "Manage billing": signs the customer in to Paddle's hosted portal.
 *
 * 1. The user must be signed in (access_token cookie) - checked first.
 * 2. We send NO customer id. The API looks the Paddle customer up from the
 *    signed-in user's own account, so nobody can open someone else's portal.
 * 3. We redirect the browser to the one-time URL Paddle returns.
 *
 * POST only (the button is a form), and the session cookie is SameSite=Lax,
 * so another website cannot trigger it for a visitor.
 *
 * When Paddle is unavailable we go back to the page the button was on:
 * "community" is set when that was an admin's workspace.
 */
export async function POST(request: Request) {
  const community = (await request.formData().catch(() => null))?.get("community");
  const page = isSafeId(community) ? `/admin/${community}/billing` : "/billing";
  const back = (query = "") =>
    NextResponse.redirect(new URL(`${page}${query}`, request.url), 303);

  const token = (await cookies()).get("access_token")?.value;
  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url), 303);
  }

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/billing/portal`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (res.status === 401) {
      return NextResponse.redirect(new URL("/login", request.url), 303);
    }
    const data = await res.json().catch(() => null);
    if (!res.ok || typeof data?.url !== "string") return back("?portal=unavailable");

    return NextResponse.redirect(data.url, 303);
  } catch {
    return back("?portal=unavailable");
  }
}

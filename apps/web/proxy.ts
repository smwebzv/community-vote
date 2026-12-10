import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { LOCALE_COOKIE, isLocale } from "@/lib/i18n/config";
import { requestTokenRefresh } from "@/lib/session-api";

const publicPaths = [
  "/",
  "/login",
  "/register",
  "/admin/login",
  "/confirm-email",
  "/forgot-password",
  "/reset-password",
  "/pricing",
  "/terms",
  "/privacy",
  "/refunds",
  "/compare",
  "/how-anonymity-works",
  "/security",
  "/sample-record",
  "/account-deleted",
  "/robots.txt",
  "/sitemap.xml",
  "/manifest.webmanifest",
];

function isPublicPath(path: string) {
  if (publicPaths.includes(path)) return true;
  if (path.startsWith("/invite/")) return true;
  if (path.startsWith("/for/")) return true;
  // Sign-in with Google: an old, dead session must not cut it short.
  if (path.startsWith("/auth/google")) return true;
  // One-time voting links from the email: the token is the credential.
  if (path.startsWith("/v/")) return true;
  // Public results page: the token in the URL is the credential.
  if (path.startsWith("/r/")) return true;
  // Social cards (Open Graph / Twitter). Crawlers carry no cookies, so a
  // redirect here silently breaks link previews.
  if (path.endsWith("/opengraph-image") || path.endsWith("/twitter-image")) {
    return true;
  }
  return false;
}

/** Logged-out visitors hitting these go to login/home. Anything else 404s. */
function needsAuth(path: string) {
  if (path.startsWith("/admin")) return path !== "/admin/login";
  return (
    path === "/welcome" ||
    path === "/pending" ||
    path === "/billing" ||
    path === "/account" ||
    path === "/my-communities" ||
    path === "/logout" ||
    path.startsWith("/community/") ||
    path.startsWith("/vote/")
  );
}

const THIRTY_DAYS = 60 * 60 * 24 * 30;

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: THIRTY_DAYS,
};

/** Reads `exp` (seconds) from a JWT without verifying it. The API verifies. */
function tokenExpiresAt(token: string | undefined): number {
  if (!token) return 0;
  try {
    const payload = token.split(".")[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return Number(JSON.parse(json).exp) || 0;
  } catch {
    return 0;
  }
}

export async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // ?lang=el on a public page (the final URL of the Greek ads): this page
  // opens in that language and the next ones follow. Only for this visit (a
  // session cookie): the visitor did not pick it in the language menu, which
  // is what keeps a choice for a year.
  const lang = req.nextUrl.searchParams.get("lang");
  if (isLocale(lang) && isPublicPath(path)) {
    req.cookies.set(LOCALE_COOKIE, lang);
    const res = NextResponse.next({ request: { headers: req.headers } });
    res.cookies.set(LOCALE_COOKIE, lang, { path: "/", sameSite: "lax" });
    return res;
  }

  const accessToken = req.cookies.get("access_token")?.value;
  const refreshToken = req.cookies.get("refresh_token")?.value;

  // The access token (Supabase JWT) lives ~1h. Server components can't write
  // cookies, so renew it here, before the page renders, and hand the fresh
  // token to both the page (request cookies) and the browser (response).
  const expiresSoon = tokenExpiresAt(accessToken) - 30 < Date.now() / 1000;
  if (refreshToken && expiresSoon && !isPublicPath(path)) {
    const fresh = await requestTokenRefresh(refreshToken);

    if (fresh.ok) {
      req.cookies.set("access_token", fresh.accessToken);
      if (fresh.refreshToken)
        req.cookies.set("refresh_token", fresh.refreshToken);

      const res = NextResponse.next({ request: { headers: req.headers } });
      res.cookies.set("access_token", fresh.accessToken, cookieOptions);
      if (fresh.refreshToken) {
        res.cookies.set("refresh_token", fresh.refreshToken, cookieOptions);
      }
      return res;
    }

    // API or Supabase down, rate limited, network blip: that says nothing
    // about the session. Keep the cookies and let the page show its own
    // error; the next request tries the refresh again.
    if (!fresh.sessionEnded) {
      return NextResponse.next();
    }

    // Refresh token is dead: the session is over, send to login.
    const redirect = NextResponse.redirect(
      new URL(path.includes("/admin") ? "/admin/login" : "/login", req.url),
    );
    redirect.cookies.delete("access_token");
    redirect.cookies.delete("refresh_token");
    redirect.cookies.delete("user");
    return redirect;
  }

  if (!accessToken && needsAuth(path)) {
    if (path.startsWith("/admin")) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
    return NextResponse.redirect(new URL("/", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml|webmanifest)$).*)",
  ],
};

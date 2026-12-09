import { NextResponse, type NextRequest } from "next/server";
import { revokeSession } from "@/lib/session-api";

/**
 * GET /logout does what the logout button does. It was a page before, but a
 * page may not change cookies while it renders, so it threw instead.
 */
export async function GET(req: NextRequest) {
  await revokeSession(req.cookies.get("access_token")?.value);

  const res = NextResponse.redirect(new URL("/", req.url));
  for (const name of ["access_token", "refresh_token", "user"]) {
    res.cookies.delete(name);
  }
  return res;
}

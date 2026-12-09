import { cookies } from "next/headers";

const cookieBase = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

/** Briše auth cookies — radi samo u Server Action / Route Handler lancu. */
export async function clearAuthCookies() {
  const cookieStore = await cookies();
  cookieStore.delete({ name: "access_token", path: "/" });
  cookieStore.delete({ name: "refresh_token", path: "/" });
  // Name and e-mail of the signed-in user: must not outlive the session.
  cookieStore.delete({ name: "user", path: "/" });
}

export async function setAuthCookies(accessToken: string, refreshToken?: string) {
  const cookieStore = await cookies();
  cookieStore.set("access_token", accessToken, {
    ...cookieBase,
    maxAge: 60 * 60 * 24 * 30,
  });
  if (refreshToken) {
    cookieStore.set("refresh_token", refreshToken, {
      ...cookieBase,
      maxAge: 60 * 60 * 24 * 30,
    });
  }
}


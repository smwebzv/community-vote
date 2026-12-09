"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { clearAuthCookies } from "@/lib/auth-tokens";
import { revokeSession } from "@/lib/session-api";

export async function logoutAction() {
  const cookieStore = await cookies();
  // End the session at Supabase too, so a copied refresh token is useless.
  await revokeSession(cookieStore.get("access_token")?.value);
  await clearAuthCookies();

  redirect("/");
}

"use server";

import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { deleteRefusal, type DeleteRefusal } from "@/lib/account-refusal";
import { clearAuthCookies } from "@/lib/auth-tokens";

/** The user's own data as pretty JSON, for a file download in the browser. */
export async function exportMyData(): Promise<
  { ok: true; json: string } | { ok: false }
> {
  const res = await apiFetch("/privacy/export");
  if (!res.ok) return { ok: false };
  const data: unknown = await res.json().catch(() => null);
  if (!data || typeof data !== "object") return { ok: false };
  return { ok: true, json: JSON.stringify(data, null, 2) };
}

/** Why it was refused (the page turns it into words and a link). */
export type DeleteAccountState = Partial<DeleteRefusal> & { email?: string };

export async function deleteMyAccount(
  _prev: DeleteAccountState,
  formData: FormData,
): Promise<DeleteAccountState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { reason: "mismatch", email };

  const res = await apiFetch("/privacy/delete-account", {
    method: "POST",
    body: JSON.stringify({ email }),
  });

  if (res.ok) {
    // The login no longer exists: drop the session cookies with it.
    await clearAuthCookies();
    redirect("/account-deleted");
  }

  const body: unknown = await res.json().catch(() => null);
  return { ...deleteRefusal(res.status, body), email };
}

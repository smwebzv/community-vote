"use server";

import { revalidatePath } from "next/cache";
import { apiFetch } from "@/lib/api";
import { apiPath, isSafeId } from "@/lib/api-path";

/** Makes an approved member an admin of the community too. */
export async function promoteMember(
  communityId: string,
  membershipId: string,
): Promise<{ ok: boolean }> {
  if (!isSafeId(communityId) || !isSafeId(membershipId)) return { ok: false };
  const res = await apiFetch(
    apiPath`/admin/communities/${communityId}/members/${membershipId}/admin`,
    { method: "PUT" },
  );
  if (!res.ok) return { ok: false };
  revalidatePath(`/admin/${communityId}`, "layout");
  return { ok: true };
}

/** Takes admin rights back from another admin; they stay a member. */
export async function demoteMember(
  communityId: string,
  membershipId: string,
): Promise<{ ok: boolean }> {
  if (!isSafeId(communityId) || !isSafeId(membershipId)) return { ok: false };
  const res = await apiFetch(
    apiPath`/admin/communities/${communityId}/members/${membershipId}/admin`,
    { method: "DELETE" },
  );
  if (!res.ok) return { ok: false };
  revalidatePath(`/admin/${communityId}`, "layout");
  return { ok: true };
}

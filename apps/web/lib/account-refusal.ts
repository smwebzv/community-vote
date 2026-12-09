import type { ApiErrorBody } from "@community-vote/shared";
import { isSafeId } from "@/lib/api-path";

export type DeleteRefusal = {
  reason: "mismatch" | "subscription" | "admin" | "failed";
  communityId?: string;
  communityTitle?: string;
};

/** Why the API refused to delete the account, from its status and body. */
export function deleteRefusal(status: number, body: unknown): DeleteRefusal {
  const data =
    body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  if (status === 400) return { reason: "mismatch" };
  const code = (data as ApiErrorBody).code;
  if (code === "ACCOUNT_DELETE_SUBSCRIPTION") {
    return { reason: "subscription" };
  }
  if (code === "ACCOUNT_DELETE_SOLE_ADMIN") {
    return {
      reason: "admin",
      // Only ever used to build a link, so it must be a plain id.
      communityId: isSafeId(data.communityId) ? data.communityId : undefined,
      communityTitle:
        typeof data.communityTitle === "string" ? data.communityTitle : "",
    };
  }
  return { reason: "failed" };
}

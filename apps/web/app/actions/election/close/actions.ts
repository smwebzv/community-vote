"use server";

import { apiFetch } from "@/lib/api";
import { revalidatePath, revalidateTag } from "next/cache";
import { getUi } from "@/lib/i18n/server-ui";
import { apiPath } from "@/lib/api-path";

export type CloseElectionState = {
  success?: boolean;
  message?: string;
};

export async function closeElection(
  _: CloseElectionState,
  formData: FormData,
): Promise<CloseElectionState> {
  const ui = await getUi();
  const electionId = String(formData.get("electionId") ?? "");
  const communityId = String(formData.get("communityId") ?? "");

  if (!electionId || !communityId) {
    return { success: false, message: ui.missingElection };
  }

  const res = await apiFetch(
    apiPath`/admin/communities/${communityId}/close/election/${electionId}`,
    {
      method: "PUT",
      body: JSON.stringify({ status: "CLOSED" }),
    },
  );

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return {
      success: false,
      message: data.message || ui.closeFailed,
    };
  }

  revalidateTag("elections", "max");
  revalidatePath(`/admin/${communityId}/elections/${electionId}`);
  revalidatePath(`/admin/${communityId}`, "layout");
  revalidatePath(`/community/${communityId}`);

  return { success: true, message: ui.votingClosedMsg };
}

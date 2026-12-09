"use server";

import type { BallotAnswer, SubmitVoteBody } from "@community-vote/shared";
import { revalidatePath } from "next/cache";
import { apiFetch } from "@/lib/api";
import { getUi } from "@/lib/i18n/server-ui";

export type submitVoteInitialState = {
  success: boolean;
  message: string;
};

export async function submitVote(
  prevState: submitVoteInitialState,
  formData: FormData,
): Promise<submitVoteInitialState> {
  const electionId = formData.get("electionId");
  const candidateId = formData.get("candidateId");
  const communityId = formData.get("communityId") as string;
  const answersRaw = formData.get("answers");
  let answers: BallotAnswer[] | undefined;
  if (typeof answersRaw === "string" && answersRaw.trim()) {
    try {
      const parsed = JSON.parse(answersRaw);
      if (Array.isArray(parsed)) answers = parsed;
    } catch {
      answers = undefined;
    }
  }
  const res = await apiFetch("/vote", {
    method: "POST",
    body: JSON.stringify({
      electionId: electionId as string,
      candidateId: (candidateId as string | null) || undefined,
      answers,
      communityId: communityId,
    } satisfies SubmitVoteBody),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return {
      success: false,
      message:
        typeof data?.message === "string" && data.message
          ? data.message
          : (await getUi()).voteFailRetry,
    };
  }

  revalidatePath(`/community/${communityId}`);
  return { success: true, message: "" };
}

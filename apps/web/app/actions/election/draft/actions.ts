"use server";

import type { ApiErrorBody, BallotDraft } from "@community-vote/shared";
import { apiFetch } from "@/lib/api";
import { apiPath } from "@/lib/api-path";
import { getUi } from "@/lib/i18n/server-ui";

/** The API refuses anything longer. */
const MAX_LENGTH = 4000;

export type DraftBallotResult =
  | { draft: BallotDraft; error?: undefined }
  | { draft?: undefined; error: string };

/** Has AI turn a description into a ballot. Saves nothing. */
export async function draftBallot(
  communityId: string,
  description: string,
): Promise<DraftBallotResult> {
  const ui = await getUi();
  if (description.length > MAX_LENGTH) return { error: ui.aiTooLong };

  const res = await apiFetch(
    apiPath`/admin/communities/${communityId}/elections/draft`,
    { method: "POST", body: JSON.stringify({ description }) },
  );
  if (!res.ok) {
    const body: ApiErrorBody = await res.json().catch(() => ({}));
    return {
      error: body.code === "AI_DRAFT_LIMIT" ? ui.aiLimit : ui.aiFailed,
    };
  }

  const draft: BallotDraft = await res.json();
  return draft.questions.length ? { draft } : { error: ui.aiNothing };
}

"use server";

import type {
  ApiErrorBody,
  VoteChatMessage,
  VoteChatReply,
} from "@community-vote/shared";
import { apiFetch } from "@/lib/api";
import { apiPath } from "@/lib/api-path";
import { getUi } from "@/lib/i18n/server-ui";

/** The API refuses a longer message. */
const MAX_LENGTH = 4000;

export type VoteChatResult =
  | { reply: VoteChatReply; error?: undefined }
  | { reply?: undefined; error: string };

/** AI's next answer in the chat that sets up a vote. Saves nothing. */
export async function askVoteChat(
  communityId: string,
  messages: VoteChatMessage[],
): Promise<VoteChatResult> {
  const ui = await getUi();
  const last = messages.at(-1);
  if (last?.role === "user" && last.text.length > MAX_LENGTH) {
    return { error: ui.aiTooLong };
  }

  const res = await apiFetch(
    apiPath`/admin/communities/${communityId}/elections/chat`,
    { method: "POST", body: JSON.stringify({ messages }) },
  );
  if (res.ok) return { reply: await res.json() };

  const body: ApiErrorBody = await res.json().catch(() => ({}));
  return { error: body.code === "AI_DRAFT_LIMIT" ? ui.aiLimit : ui.aiFailed };
}

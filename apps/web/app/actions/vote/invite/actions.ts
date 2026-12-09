"use server";

import type { BallotAnswer, CastInviteVoteBody } from "@community-vote/shared";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";

export type InviteVoteResult = {
  ok: boolean;
  error?: string;
};

/** Casts a vote with the personal link from the email. No session needed. */
export async function castInviteVote(
  token: string,
  choice: string | BallotAnswer[],
): Promise<InviteVoteResult> {
  const t = getMessages(await getRequestLocale());
  const ui = t.ui;
  const answers = Array.isArray(choice) ? choice : undefined;
  const candidateId = typeof choice === "string" ? choice : undefined;
  if (!token || (!candidateId && !answers?.length)) {
    return { ok: false, error: ui.pickOption };
  }

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/vote-invites/${encodeURIComponent(token)}/vote`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          (answers ? { answers } : { candidateId }) satisfies CastInviteVoteBody,
        ),
        cache: "no-store",
      },
    );

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return {
        ok: false,
        error:
          (typeof data.message === "string" && data.message) ||
          ui.voteFailRetry,
      };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: t.billing.serverUnreachable };
  }
}

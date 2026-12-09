// The answer of GET /vote-invites/:token (renamed: the component below is InviteBallot).
import type { InviteBallot as InviteResponse } from "@community-vote/shared";
import { InviteBallot, InviteStatus } from "@/components/vote/invite-ballot";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";
import { fill } from "@/lib/i18n/ui";

async function loadInvite(token: string): Promise<InviteResponse | null> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/vote-invites/${encodeURIComponent(token)}`,
      { cache: "no-store" },
    );
    if (!res.ok) return { state: "invalid" };
    return (await res.json()) as InviteResponse;
  } catch {
    return null; // backend unreachable
  }
}

export default async function VoteLinkPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const invite = await loadInvite(token);
  const ui = getMessages(await getRequestLocale()).ui;

  if (!invite) {
    return (
      <InviteStatus
        tone="neutral"
        title={ui.cantLoad}
        message={ui.tryMinute}
      />
    );
  }

  const { state, election, voterName, communityTitle } = invite;

  if (state === "ready" && election) {
    return (
      <InviteBallot
        token={token}
        voterName={voterName ?? ""}
        communityTitle={communityTitle ?? ""}
        election={election}
        candidates={invite.candidates ?? []}
        questions={invite.questions}
      />
    );
  }

  if (state === "voted") {
    return (
      <InviteStatus
        tone="success"
        title={ui.alreadyVoted}
        message={fill(ui.alreadyVotedBody, {
          forTitle: election ? ` “${election.title}”` : "",
        })}
        voterName={voterName}
        communityTitle={communityTitle}
      />
    );
  }

  if (state === "expired") {
    return (
      <InviteStatus
        tone="neutral"
        title={ui.inviteExpired}
        message={fill(ui.inviteExpiredBody, {
          onTitle: election ? ` “${election.title}”` : "",
        })}
        voterName={voterName}
        communityTitle={communityTitle}
      />
    );
  }

  if (state === "not_started") {
    return (
      <InviteStatus
        tone="neutral"
        title={ui.notStarted}
        message={ui.notStartedBody}
        voterName={voterName}
        communityTitle={communityTitle}
      />
    );
  }

  return (
    <InviteStatus
      tone="neutral"
      title={ui.invalidLink}
      message={ui.invalidLinkBody}
    />
  );
}

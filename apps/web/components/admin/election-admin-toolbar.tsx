"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { InviteMembersModal } from "@/components/admin/invite-members-modal";
import { CloseVotingModal } from "@/components/admin/close-voting-modal";
import { Button } from "@/components/ui";
import { ShareResultsButton } from "@/components/results/share-results-button";
import { RecordLink } from "@/components/results/record-link";
import { useI18n } from "@/components/i18n/language-provider";

type Props = {
  communityId: string;
  electionId: string;
  electionTitle: string;
  status: string;
  resultsToken?: string | null;
};

export function ElectionAdminToolbar({
  communityId,
  electionId,
  electionTitle,
  status,
  resultsToken,
}: Props) {
  const { t } = useI18n();
  const ui = t.ui;
  const [closeOpen, setCloseOpen] = useState(false);
  const isLive = status === "LIVE";

  return (
    <>
      <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
        {status === "CLOSED" ? (
          <RecordLink communityId={communityId} electionId={electionId} />
        ) : null}
        {resultsToken ? (
          <ShareResultsButton
            path={`/r/${resultsToken}`}
            label={ui.copyResultsLink}
          />
        ) : null}
        {isLive ? (
          <Button
            type="button"
            className="w-full sm:w-auto"
            onClick={() => setCloseOpen(true)}
          >
            {ui.closeVoting}
          </Button>
        ) : null}
      </div>

      <CloseVotingModal
        open={closeOpen}
        onClose={() => setCloseOpen(false)}
        electionId={electionId}
        communityId={communityId}
        electionTitle={electionTitle}
      />
    </>
  );
}

export function InviteMembersButton({
  communityId,
  communityName,
  variant = "outline",
}: {
  communityId: string;
  communityName: string;
  variant?: "dark" | "outline";
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant={variant}
        className="inline-flex w-full items-center justify-center gap-2 sm:w-auto"
        onClick={() => setOpen(true)}
      >
        <UserPlus aria-hidden className="h-4 w-4" />
        {t.ui.inviteMembers}
      </Button>
      <InviteMembersModal
        open={open}
        onClose={() => setOpen(false)}
        communityId={communityId}
        communityName={communityName}
      />
    </>
  );
}

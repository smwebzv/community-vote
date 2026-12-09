"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  closeElection,
  type CloseElectionState,
} from "@/app/actions/election/close/actions";
import { Button } from "@/components/ui";
import { Modal } from "@/components/modal";
import { useI18n } from "@/components/i18n/language-provider";
import { fill } from "@/lib/i18n/ui";

const initialState: CloseElectionState = {};

type Props = {
  open: boolean;
  onClose: () => void;
  electionId: string;
  communityId: string;
  electionTitle: string;
};

export function CloseVotingModal({
  open,
  onClose,
  electionId,
  communityId,
  electionTitle,
}: Props) {
  const { t } = useI18n();
  const ui = t.ui;
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    closeElection,
    initialState,
  );

  useEffect(() => {
    if (state.success) {
      onClose();
      router.refresh();
    }
  }, [state.success, onClose, router]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={ui.closeVotingQ}
      titleId="close-voting-title"
      size="sm"
    >
      <div className="px-5 pb-5 sm:px-6 sm:pb-6">
        <p className="text-sm text-slate-600">
          {fill(ui.closeVotingBody, { title: electionTitle })}
        </p>

        {state.message && !state.success ? (
          <p className="mt-3 text-sm font-semibold text-red-600">
            {state.message}
          </p>
        ) : null}

        <form action={formAction} className="mt-6 flex gap-2">
          <input type="hidden" name="electionId" value={electionId} />
          <input type="hidden" name="communityId" value={communityId} />
          <Button
            type="button"
            variant="outline"
            className="flex-1 rounded-full"
            onClick={onClose}
            disabled={isPending}
          >
            {t.billing.cancel}
          </Button>
          <Button
            type="submit"
            className="flex-1 rounded-full"
            disabled={isPending}
          >
            {isPending ? ui.closing : ui.yesClose}
          </Button>
        </form>
      </div>
    </Modal>
  );
}

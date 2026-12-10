"use client";

import { useActionState, useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Sparkles } from "lucide-react";
import type { ChatBallot, VoteChatMessage } from "@community-vote/shared";
import {
  addElection,
  type AddElectionState,
} from "@/app/actions/election/add/actions";
import { Button } from "@/components/ui";
import { Modal } from "@/components/modal";
import AddNewElection from "@/components/admin/add-new-election";
import { NewVoteChat } from "@/components/admin/new-vote-chat";
import { TEXT_ACTION } from "@/components/admin/panel";
import { useI18n } from "@/components/i18n/language-provider";

/**
 * A new vote: by chatting with AI, or with the form for who prefers it, needs
 * a later start, or finds AI not answering.
 */
export function CreateElectionModal({ communityId }: { communityId: string }) {
  const { t } = useI18n();
  const ui = t.ui;
  const router = useRouter();
  const [open, setOpen] = useState(false);
  // Stable, or a save would put this dialog above the plan one for Escape.
  const close = useCallback(() => setOpen(false), []);
  const [messages, setMessages] = useState<VoteChatMessage[]>([]);
  // Set while the form is used: the ballot it starts from, if there is one.
  const [byHand, setByHand] = useState<{ ballot: ChatBallot | null } | null>(
    null,
  );

  const created = () => {
    setOpen(false);
    setMessages([]);
    setByHand(null);
  };

  // Lives here, not in the chat, so closing the dialog while a vote is being
  // created can't leave its ballot behind to be created twice.
  const [saved, save, saving] = useActionState(
    async (previous: AddElectionState, formData: FormData) => {
      const next = await addElection(previous, formData);
      if (next.message) {
        router.refresh();
        created();
      }
      return next;
    },
    {},
  );

  return (
    <>
      <Button
        type="button"
        className="inline-flex cursor-pointer items-center gap-2"
        onClick={() => setOpen(true)}
      >
        <Plus className="h-4 w-4" />
        {ui.createElectionBtn}
      </Button>

      {/* The key: each side opens at its own top, not where the other was. */}
      <Modal
        key={byHand ? "form" : "chat"}
        open={open}
        onClose={close}
        title={ui.createElection}
        titleId="create-election-title"
        subtitle={byHand ? ui.createElectionLead : ui.aiLead}
        size={byHand ? "xl" : "lg"}
        headerBorder
      >
        {byHand ? (
          <>
            <div className="px-5 pt-4 sm:px-6">
              <button
                type="button"
                className={`${TEXT_ACTION} -ml-2`}
                onClick={() => setByHand(null)}
              >
                <Sparkles aria-hidden className="h-4 w-4" />
                {ui.aiBack}
              </button>
            </div>
            <AddNewElection
              communityId={communityId}
              initial={byHand.ballot}
              onSuccess={created}
            />
          </>
        ) : (
          <NewVoteChat
            communityId={communityId}
            messages={messages}
            onMessages={setMessages}
            onByHand={(ballot) => setByHand({ ballot })}
            save={save}
            saved={saved}
            saving={saving}
          />
        )}
      </Modal>
    </>
  );
}

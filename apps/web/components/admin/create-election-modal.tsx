"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui";
import { Modal } from "@/components/modal";
import AddNewElection from "@/components/admin/add-new-election";
import { useI18n } from "@/components/i18n/language-provider";

export function CreateElectionModal({ communityId }: { communityId: string }) {
  const { t } = useI18n();
  const ui = t.ui;
  const [open, setOpen] = useState(false);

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

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={ui.createElection}
        titleId="create-election-title"
        subtitle={ui.createElectionLead}
        size="xl"
        headerBorder
      >
        <AddNewElection
          communityId={communityId}
          onSuccess={() => setOpen(false)}
        />
      </Modal>
    </>
  );
}

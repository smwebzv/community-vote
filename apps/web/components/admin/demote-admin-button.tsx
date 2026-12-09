"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { demoteMember } from "@/app/actions/admin/promote/actions";
import { useI18n } from "@/components/i18n/language-provider";
import { Modal } from "@/components/modal";
import { Button } from "@/components/ui";
import { ROW_BUTTON } from "@/components/admin/panel";
import { accountCopy } from "@/lib/i18n/account";
import { fill } from "@/lib/i18n/ui";

/** "Remove admin" on another admin's row, behind a confirmation. */
export function DemoteAdminButton({
  communityId,
  membershipId,
  name,
}: {
  communityId: string;
  membershipId: string;
  name: string;
}) {
  const { locale } = useI18n();
  const copy = accountCopy(locale);
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  const confirm = () =>
    startTransition(async () => {
      setFailed(false);
      const result = await demoteMember(communityId, membershipId);
      if (!result.ok) {
        setFailed(true);
        return;
      }
      setOpen(false);
      router.refresh();
    });

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className={`shrink-0 ${ROW_BUTTON}`}
        onClick={() => {
          setFailed(false);
          setOpen(true);
        }}
      >
        {copy.removeAdmin}
      </Button>
      <Modal
        open={open}
        onClose={() => (pending ? undefined : setOpen(false))}
        title={fill(copy.removeTitle, { name })}
        titleId={`demote-${membershipId}`}
        size="sm"
      >
        <div className="px-5 pb-5 sm:px-6 sm:pb-6">
          <div className="space-y-3 text-sm leading-relaxed text-slate-600">
            <p>{copy.removeBody}</p>
            {failed ? (
              <p role="alert" className="font-semibold text-red-600">
                {copy.removeFail}
              </p>
            ) : null}
          </div>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={pending}
            >
              {copy.cancel}
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={confirm}
              disabled={pending}
            >
              {pending ? copy.removing : copy.removeConfirm}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

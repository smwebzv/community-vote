"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { promoteMember } from "@/app/actions/admin/promote/actions";
import { useI18n } from "@/components/i18n/language-provider";
import { Modal } from "@/components/modal";
import { Button } from "@/components/ui";
import { ROW_BUTTON } from "@/components/admin/panel";
import { accountCopy } from "@/lib/i18n/account";
import { fill } from "@/lib/i18n/ui";

/** "Make admin" on an approved member, behind a confirmation. */
export function PromoteMemberButton({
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
      const result = await promoteMember(communityId, membershipId);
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
        className={`inline-flex shrink-0 items-center gap-1.5 ${ROW_BUTTON}`}
        onClick={() => {
          setFailed(false);
          setOpen(true);
        }}
      >
        <ShieldCheck aria-hidden className="h-4 w-4" />
        {copy.makeAdmin}
      </Button>
      <Modal
        open={open}
        onClose={() => (pending ? undefined : setOpen(false))}
        title={fill(copy.confirmTitle, { name })}
        titleId={`promote-${membershipId}`}
        size="sm"
      >
        <div className="px-5 pb-5 sm:px-6 sm:pb-6">
          <div className="space-y-3 text-sm leading-relaxed text-slate-600">
            <p>{copy.confirmBody}</p>
            <p>{copy.confirmPlan}</p>
            {failed ? (
              <p role="alert" className="font-semibold text-red-600">
                {copy.promoteFail}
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
            <Button type="button" onClick={confirm} disabled={pending}>
              {pending ? copy.saving : copy.confirm}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

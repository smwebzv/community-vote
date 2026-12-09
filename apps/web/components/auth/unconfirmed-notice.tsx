"use client";

import { useState, useTransition } from "react";
import { MailWarning } from "lucide-react";
import { resendConfirmation } from "@/app/actions/user/confirm-email/actions";
import { useI18n } from "@/components/i18n/language-provider";
import { fill } from "@/lib/i18n/ui";

/** Shown when login fails because the email address isn't confirmed yet. */
export function UnconfirmedNotice({ email }: { email: string }) {
  const { t } = useI18n();
  const ui = t.ui;
  const [pending, startTransition] = useTransition();
  const [sent, setSent] = useState(false);

  return (
    <div
      role="alert"
      className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900"
    >
      <p className="flex items-start gap-2 font-semibold">
        <MailWarning className="mt-0.5 h-4 w-4 shrink-0" />
        {ui.unconfirmedTitle}
      </p>
      <p className="mt-1">{fill(ui.unconfirmedBody, { email })}</p>
      {sent ? (
        <p className="mt-2 font-semibold text-emerald-800">
          {ui.unconfirmedSent}
        </p>
      ) : (
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              await resendConfirmation(email);
              setSent(true);
            })
          }
          className="mt-2 font-semibold underline decoration-2 underline-offset-4 disabled:opacity-60"
        >
          {pending ? ui.unconfirmedSending : ui.unconfirmedSend}
        </button>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useActionState } from "react";
import { MailCheck } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button, Input } from "@/components/ui";
import { useI18n } from "@/components/i18n/language-provider";
import { fill } from "@/lib/i18n/ui";
import {
  requestPasswordReset,
  type ForgotPasswordState,
} from "@/app/actions/user/password-reset/actions";

const initialState: ForgotPasswordState = {};

export function ForgotPasswordForm() {
  const { t } = useI18n();
  const ui = t.ui;
  const [state, formAction, isPending] = useActionState(
    requestPasswordReset,
    initialState,
  );

  return (
    <AuthShell
      eyebrow={ui.forgotEyebrow}
      title={ui.forgotTitle}
      lead={ui.forgotLead}
    >
      {state.sentTo ? (
        <div
          role="status"
          className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-relaxed text-emerald-800"
        >
          <MailCheck className="mt-0.5 h-5 w-5 shrink-0" />
          {fill(ui.forgotSent, { email: state.sentTo })}
        </div>
      ) : (
        <form className="mt-7 space-y-4" action={formAction}>
          <Input
            label={t.auth.email}
            name="email"
            type="email"
            placeholder="you@example.com"
            defaultValue={state.email}
            errors={state.errors?.email}
            autoComplete="email"
          />
          <Button
            variant="accent"
            className="w-full py-3.5"
            type="submit"
            disabled={isPending}
          >
            {isPending ? ui.forgotSending : ui.forgotSubmit}
          </Button>
        </form>
      )}
      <p className="mt-5 text-center text-sm text-slate-500">
        <Link
          href="/login"
          className="font-semibold text-slate-950 underline decoration-accent decoration-2 underline-offset-4"
        >
          {ui.forgotBack}
        </Link>
      </p>
    </AuthShell>
  );
}

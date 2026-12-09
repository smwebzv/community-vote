"use client";

import Link from "next/link";
import { useActionState } from "react";
import { KeyRound } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button, Input } from "@/components/ui";
import { useI18n } from "@/components/i18n/language-provider";
import {
  resetPassword,
  type ResetPasswordState,
} from "@/app/actions/user/password-reset/actions";

export function ResetPasswordForm({ token }: { token: string | null }) {
  const { t } = useI18n();
  const ui = t.ui;
  const [state, formAction, isPending] = useActionState(
    resetPassword,
    (token
      ? {}
      : { linkInvalid: true, message: ui.resetIncomplete }) as ResetPasswordState,
  );

  if (state.done) {
    return (
      <AuthShell
        eyebrow={ui.resetDoneEyebrow}
        title={ui.resetDoneTitle}
        lead={ui.resetDoneLead}
      >
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <KeyRound className="h-5 w-5 shrink-0" />
          {ui.resetDoneTitle}
        </div>
        <Link
          href="/login"
          className="mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-accent px-4 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-accent/90"
        >
          {t.nav.login}
        </Link>
      </AuthShell>
    );
  }

  if (state.linkInvalid) {
    return (
      <AuthShell
        eyebrow={ui.resetEyebrow}
        title={ui.confirmFailTitle}
        lead={state.message}
      >
        <Link
          href="/forgot-password"
          className="mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-accent px-4 py-3.5 text-sm font-semibold text-cream transition hover:bg-wine-deep"
        >
          {ui.resetRequestNew}
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow={ui.resetEyebrow}
      title={ui.resetTitle}
      lead={ui.resetLead}
    >
      {state.message ? (
        <p
          role="alert"
          className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.message}
        </p>
      ) : null}
      <form className="mt-7 space-y-4" action={formAction}>
        <input type="hidden" name="token" value={token ?? ""} />
        <Input
          label={ui.resetNewPassword}
          name="password"
          type="password"
          placeholder={ui.resetNewPassword}
          errors={state.errors?.password}
          autoComplete="new-password"
        />
        <Input
          label={ui.resetRepeatPassword}
          name="confirm"
          type="password"
          placeholder={ui.resetRepeatPassword}
          errors={state.errors?.confirm}
          autoComplete="new-password"
        />
        <Button
          variant="accent"
          className="w-full py-3.5"
          type="submit"
          disabled={isPending}
        >
          {isPending ? ui.resetSaving : ui.resetSubmit}
        </Button>
      </form>
    </AuthShell>
  );
}

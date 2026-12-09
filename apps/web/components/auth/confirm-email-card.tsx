"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { MailCheck, MailX } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { confirmEmail } from "@/app/actions/user/confirm-email/actions";
import { useI18n } from "@/components/i18n/language-provider";

/** Same tab / React Strict Mode must not POST the one-time token twice. */
const started = new Set<string>();

export function ConfirmEmailCard({
  token,
  type,
}: {
  token: string | null;
  type: "signup" | "magiclink";
}) {
  const { t } = useI18n();
  const ui = t.ui;
  const [, startTransition] = useTransition();
  const [result, setResult] = useState<{
    ok: boolean;
    message?: string;
  } | null>(token ? null : { ok: false, message: ui.confirmIncomplete });

  useEffect(() => {
    if (!token) return;
    const key = `${type}:${token}`;
    if (started.has(key)) return;
    started.add(key);
    startTransition(async () => {
      setResult(await confirmEmail(token, type));
    });
  }, [token, type, startTransition]);

  if (result?.ok) {
    return (
      <AuthShell
        eyebrow={ui.confirmedEyebrow}
        title={ui.confirmedTitle}
        lead={ui.confirmedLead}
      >
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <MailCheck className="h-5 w-5 shrink-0" />
          {ui.confirmedNote}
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

  if (result && !result.ok) {
    return (
      <AuthShell
        eyebrow={ui.confirmFailEyebrow}
        title={ui.confirmFailTitle}
        lead={result.message}
      >
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <MailX className="h-5 w-5 shrink-0" />
          {ui.confirmFailNote}
        </div>
        <Link
          href="/login"
          className="mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-accent px-4 py-3.5 text-sm font-semibold text-cream transition hover:bg-wine-deep"
        >
          {ui.confirmFailLogin}
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow={ui.confirmEyebrow}
      title={ui.confirmTitle}
      lead={ui.confirmLead}
    >
      <p className="mt-7 text-center text-sm font-medium text-slate-500">
        {ui.confirming}
      </p>
    </AuthShell>
  );
}
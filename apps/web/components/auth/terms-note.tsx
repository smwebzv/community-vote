"use client";

import Link from "next/link";
import { useI18n } from "@/components/i18n/language-provider";

/** Wherever an account can be made: the register form, and Google at login. */
export function TermsNote() {
  const { t } = useI18n();
  return (
    <p className="text-center text-xs leading-relaxed text-slate-500">
      {t.auth.agree}{" "}
      <Link href="/terms" target="_blank" className="font-semibold underline underline-offset-2 hover:text-slate-950">
        {t.auth.terms}
      </Link>{" "}
      &amp;{" "}
      <Link href="/privacy" target="_blank" className="font-semibold underline underline-offset-2 hover:text-slate-950">
        {t.auth.privacy}
      </Link>
      .
    </p>
  );
}

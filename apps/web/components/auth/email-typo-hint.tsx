"use client";

import { useRef, useState, type FormEvent } from "react";
import { suggestEmail } from "@/lib/email-typo";
import { useI18n } from "@/components/i18n/language-provider";

const HINT_ID = "email-typo-hint";

/**
 * Watches an uncontrolled e-mail <Input> for a mistyped domain
 * ("gnail.com") and holds back the first submit until the person either
 * accepts the fix or says the address is right.
 */
export function useEmailTypoCheck() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [blocked, setBlocked] = useState(false);
  /** An address the person confirmed as correct; never flagged again. */
  const [kept, setKept] = useState<string | null>(null);

  const check = (value: string) => {
    const next = value.trim() === kept ? null : suggestEmail(value);
    setSuggestion(next);
    if (!next) setBlocked(false);
  };

  return {
    suggestion,
    blocked,
    inputProps: {
      ref: inputRef,
      onBlur: (e: FormEvent<HTMLInputElement>) => check(e.currentTarget.value),
      onChange: (e: FormEvent<HTMLInputElement>) => {
        // Only re-check while a hint is showing, so it goes away once fixed
        // by hand; a fresh hint waits for blur instead of nagging mid-typing.
        if (suggestion) check(e.currentTarget.value);
      },
      describedBy: suggestion ? HINT_ID : undefined,
    },
    /** For the form's onSubmit: stops the submit while a likely typo is unanswered. */
    guardSubmit: (e: FormEvent<HTMLFormElement>) => {
      const value = inputRef.current?.value ?? "";
      if (value.trim() === kept) return;
      const next = suggestEmail(value);
      if (!next) return;
      e.preventDefault();
      setSuggestion(next);
      setBlocked(true);
      inputRef.current?.focus();
    },
    fix: () => {
      if (inputRef.current && suggestion) inputRef.current.value = suggestion;
      setSuggestion(null);
      setBlocked(false);
    },
    keep: () => {
      setKept(inputRef.current?.value.trim() ?? null);
      setSuggestion(null);
      setBlocked(false);
    },
  };
}

export function EmailTypoHint({
  suggestion,
  blocked,
  onFix,
  onKeep,
}: {
  suggestion: string;
  blocked: boolean;
  onFix: () => void;
  onKeep: () => void;
}) {
  const { t } = useI18n();
  const [before, after = ""] = t.auth.emailTypo.split("{email}");

  return (
    <div
      id={HINT_ID}
      role={blocked ? "alert" : "status"}
      className={`-mt-2 rounded-2xl border bg-amber-50 px-4 py-3 text-sm text-amber-950 ${
        blocked ? "border-amber-500 ring-4 ring-amber-500/15" : "border-amber-300"
      }`}
    >
      <p>
        {before}
        <strong className="break-all font-semibold">{suggestion}</strong>
        {after}
      </p>
      {blocked ? (
        <p className="mt-1 text-amber-900/80">{t.auth.emailTypoWhy}</p>
      ) : null}
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        <button
          type="button"
          onClick={onFix}
          className="font-semibold underline decoration-amber-500 decoration-2 underline-offset-4 hover:text-slate-950"
        >
          {t.auth.emailTypoFix}
        </button>
        <button
          type="button"
          onClick={onKeep}
          className="text-amber-900/80 underline underline-offset-4 hover:text-slate-950"
        >
          {t.auth.emailTypoKeep}
        </button>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { LOCALE_OPTIONS, type Locale } from "@/lib/i18n/config";
import { useI18n } from "./language-provider";

export function LanguageSwitcher({
  tone = "light",
}: {
  tone?: "light" | "dark";
}) {
  const { locale, setLocale, t, pending } = useI18n();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const dark = tone === "dark";
  const selected =
    LOCALE_OPTIONS.find((option) => option.code === locale) ?? LOCALE_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pick = (next: Locale) => {
    setOpen(false);
    setLocale(next);
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        disabled={pending}
        // Starts with the visible text (the current language), so voice
        // control users can say what they see.
        aria-label={`${selected.native} (${t.nav.language})`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
        className={[
          "inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border py-1.5 pl-2 pr-2 text-xs font-semibold outline-none transition sm:gap-2 sm:pr-2.5 sm:text-sm",
          dark
            ? "border-white/15 text-fog hover:border-white/30 hover:text-white"
            : "border-slate-300 text-slate-700 hover:border-slate-400 hover:text-slate-950",
        ].join(" ")}
      >
        <LocaleFlag locale={selected.code} />
        <span className="hidden max-w-[9.5rem] truncate sm:inline">
          {selected.native}
        </span>
        <ChevronDown
          aria-hidden
          className={`h-3.5 w-3.5 shrink-0 ${dark ? "text-fog/70" : "text-slate-500"}`}
        />
      </button>
      {open ? (
        <ul
          id={menuId}
          role="listbox"
          aria-label={t.nav.language}
          className="absolute right-0 z-50 mt-1.5 min-w-[13.5rem] overflow-hidden rounded-2xl border border-slate-200 bg-white py-1 shadow-[0_18px_40px_-20px_rgb(48_36_32/0.45)]"
        >
          {LOCALE_OPTIONS.map((option) => {
            const active = option.code === locale;
            return (
              <li key={option.code} role="none">
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => pick(option.code)}
                  className={[
                    "flex w-full cursor-pointer items-center gap-2.5 px-3 py-2 text-left text-sm font-semibold transition",
                    active
                      ? "bg-slate-950/[0.06] text-slate-950"
                      : "text-slate-700 hover:bg-slate-950/[0.04] hover:text-slate-950",
                  ].join(" ")}
                >
                  <LocaleFlag locale={option.code} />
                  <span className="min-w-0 flex-1 truncate">{option.native}</span>
                  {active ? (
                    <Check className="h-4 w-4 shrink-0 text-accent" strokeWidth={2.5} />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function LocaleFlag({ locale }: { locale: Locale }) {
  const src = locale === "el" ? "/flags/cy.svg" : "/flags/gb.svg";
  return (
    <span
      aria-hidden
      className="relative inline-flex h-4 w-6 shrink-0 overflow-hidden rounded-[3px] bg-white ring-1 ring-black/15"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="h-full w-full object-cover" />
    </span>
  );
}

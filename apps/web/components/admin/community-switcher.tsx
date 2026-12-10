"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { useI18n } from "@/components/i18n/language-provider";
import { switchHref, type SwitchCommunity } from "@/lib/community-switch";

/** The community card on top of the sidebar; opens the list to switch. */
export function CommunitySwitcher({
  communityId,
  communities,
  pathname,
  onNavigate,
  children,
}: {
  communityId: string;
  communities: SwitchCommunity[];
  pathname: string;
  onNavigate: () => void;
  /** What the card shows when closed. */
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const leave = () => {
    setOpen(false);
    onNavigate();
  };

  return (
    <div ref={rootRef} className="relative mt-5">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-2 text-left transition-colors hover:border-white/20 hover:bg-white/[0.07]"
      >
        {children}
        <ChevronsUpDown aria-hidden className="h-4 w-4 shrink-0 text-slate-400" />
      </button>
      {open ? (
        <div
          id={listId}
          className="absolute inset-x-0 z-50 mt-1.5 overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-[0_18px_40px_-20px_rgb(48_36_32/0.45)]"
        >
          <ul className="max-h-[50vh] overflow-y-auto py-1">
            {communities.map((community) => {
              const current = community.id === communityId;
              return (
                <li key={community.id}>
                  <Link
                    href={switchHref(community, pathname)}
                    onClick={leave}
                    aria-current={current || undefined}
                    className={`flex items-center gap-2.5 px-3 py-2 transition ${
                      current
                        ? "bg-slate-950/[0.06] text-slate-950"
                        : "hover:bg-slate-950/[0.04] hover:text-slate-950"
                    }`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">
                        {community.title}
                      </span>
                      <span className="block truncate text-xs text-slate-500">
                        {community.isAdmin ? t.my.adminGroup : t.my.memberGroup}
                      </span>
                    </span>
                    {current ? (
                      <Check aria-hidden className="h-4 w-4 shrink-0 text-accent" strokeWidth={2.5} />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link
            href="/my-communities"
            onClick={leave}
            className="block border-t border-slate-200 px-3 py-2.5 text-sm font-semibold transition hover:bg-slate-950/[0.04] hover:text-slate-950"
          >
            {t.ui.shellAllCommunities}
          </Link>
        </div>
      ) : null}
    </div>
  );
}

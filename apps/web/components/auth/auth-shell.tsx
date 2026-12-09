"use client";

import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { useI18n } from "@/components/i18n/language-provider";
import { Eyebrow } from "@/components/ui";

/**
 * Two-panel shell shared by login / register: an ink "polling station" panel on
 * the left (desktop only) and the form on the right.
 */
export function AuthShell({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  children: ReactNode;
}) {
  const { t } = useI18n();
  const points = [t.auth.shellPoint1, t.auth.shellPoint2, t.auth.shellPoint3];
  return (
    <div className="rise-in mx-auto grid w-full max-w-5xl overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-[0_30px_60px_-30px_rgb(48_36_32/0.35)] lg:grid-cols-[0.82fr_1.18fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-10 text-white lg:flex">
        <div className="relative">
          <BrandLogo size={48} variant="onDark" />
        </div>
        <div className="relative">
          <p className="text-sm font-medium text-sand">{t.auth.shellStation}</p>
          <p className="mt-3 font-display text-4xl font-medium leading-[1.05] tracking-[-0.02em]">
            {t.auth.shellGroup} {t.auth.shellDecided}
          </p>
          <ul className="mt-8 space-y-3.5">
            {points.map((point) => (
              <li
                key={point}
                className="flex items-start gap-3 text-sm leading-snug text-slate-300"
              >
                <Check aria-hidden className="mt-px h-4 w-4 shrink-0 text-sand" />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative font-mono text-xs text-slate-400">
          Community Vote · Nº 0001
        </p>
      </aside>

      <div className="p-6 sm:p-10">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-2 font-display text-[2rem] font-medium leading-[1.05] tracking-[-0.02em] sm:text-4xl">
          {title}
        </h1>
        {lead ? (
          <p className="mt-3 leading-relaxed text-slate-600">{lead}</p>
        ) : null}
        {children}
      </div>
    </div>
  );
}

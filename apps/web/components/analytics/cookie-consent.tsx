"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { hasAnalytics, isPrivatePath } from "@/lib/analytics";
import { setConsent, useConsent } from "@/lib/consent";
import { useI18n } from "@/components/i18n/language-provider";

/** Asks once. Shown only when analytics is configured, never on ballot links. */
export function CookieConsent() {
  const consent = useConsent();
  const pathname = usePathname();
  const { t } = useI18n();

  if (!hasAnalytics || consent !== "unset" || isPrivatePath(pathname)) return null;

  return (
    <div
      role="dialog"
      aria-label={t.cookie.title}
      className="no-print fixed inset-x-3 bottom-3 z-[60] mx-auto flex max-w-3xl flex-col gap-3 rounded-2xl border border-white/10 bg-ink/95 p-4 text-sm text-fog shadow-2xl backdrop-blur sm:flex-row sm:items-center sm:gap-5"
    >
      <p className="min-w-0 flex-1 text-[13px] leading-relaxed text-mist">
        <span className="font-semibold text-white">{t.cookie.title}.</span>{" "}
        {t.cookie.body}{" "}
        <Link href="/privacy" className="underline hover:text-white">
          {t.landing.privacy}
        </Link>
      </p>
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={() => setConsent("granted")}
          className="cursor-pointer rounded-xl bg-accent px-4 py-2 font-semibold text-white transition hover:brightness-110"
        >
          {t.cookie.accept}
        </button>
        <button
          type="button"
          onClick={() => setConsent("denied")}
          className="cursor-pointer rounded-xl border border-white/20 px-4 py-2 font-semibold text-fog transition hover:bg-white/10"
        >
          {t.cookie.decline}
        </button>
      </div>
    </div>
  );
}

/** Footer link to change the choice later. Hidden when analytics is off. */
export function CookieSettingsLink({ className }: { className?: string }) {
  const consent = useConsent();
  const { t } = useI18n();
  if (!hasAnalytics || consent === "unknown") return null;
  return (
    <button
      type="button"
      onClick={() => setConsent("unset")}
      className={`cursor-pointer text-left ${className ?? ""}`}
    >
      {t.cookie.settings}
    </button>
  );
}

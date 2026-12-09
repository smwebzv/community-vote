"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { trackAdsPurchasePage } from "@/lib/analytics";
import {
  getBillingStatus,
  type BillingInfo,
} from "@/app/actions/billing/actions";
import { useI18n } from "@/components/i18n/language-provider";
import { fill } from "@/lib/i18n/ui";

const NAMES = { FREE: "Free", PRO: "Pro", BUSINESS: "Business" } as const;

/**
 * Where Paddle sends people after a successful payment. The plan is switched
 * by Paddle's webhook, which can arrive a few seconds later, so we wait for it.
 */
export function WelcomeStatus() {
  const { t } = useI18n();
  const ui = t.ui;
  const [billing, setBilling] = useState<BillingInfo | null>(null);
  const [gaveUp, setGaveUp] = useState(false);

  useEffect(() => {
    trackAdsPurchasePage();
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      for (let i = 0; i < 20 && !cancelled; i++) {
        const r = await getBillingStatus();
        if (r.ok) {
          setBilling(r.billing);
          if (r.billing.plan !== "FREE") return;
        }
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
      if (!cancelled) setGaveUp(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const active = billing && billing.plan !== "FREE";

  return (
    <div className="rise-in w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      {active ? (
        <>
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <h1 className="mt-4 font-display text-3xl font-medium tracking-tight text-slate-950">
            {fill(ui.welcomeHi, { plan: NAMES[billing.plan] })}
          </h1>
          <p className="mt-2 text-slate-600">{ui.welcomeBody}</p>
        </>
      ) : gaveUp ? (
        <>
          <h1 className="font-display text-3xl font-medium tracking-tight text-slate-950">
            {ui.welcomeThanks}
          </h1>
          <p className="mt-2 text-slate-600">{ui.welcomeSlow}</p>
        </>
      ) : (
        <>
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-accent" />
          <h1 className="mt-4 font-display text-3xl font-medium tracking-tight text-slate-950">
            {ui.welcomeActivating}
          </h1>
          <p className="mt-2 text-slate-600">{ui.welcomeMoment}</p>
        </>
      )}

      <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Link
          href="/my-communities"
          className="inline-flex items-center justify-center rounded-full bg-accent px-5 py-3 text-sm font-semibold text-cream transition hover:bg-wine-deep"
        >
          {ui.welcomeCommunities}
        </Link>
        <Link
          href="/billing"
          className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:border-slate-950"
        >
          {ui.welcomeBilling}
        </Link>
      </div>
    </div>
  );
}

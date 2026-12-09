"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Ticket } from "lucide-react";
import { Badge } from "@/components/ui";
import { track, trackPurchase } from "@/lib/analytics";
import { checkoutSettings, getPaddle } from "@/lib/paddle";
import type { Tier } from "@/lib/pricing/tiers";
import {
  startCheckout,
  type BillingInfo,
} from "@/app/actions/billing/actions";
import { useI18n } from "@/components/i18n/language-provider";
import { fill } from "@/lib/i18n/ui";

type Interval = "month" | "year";
type PaidId = "PRO" | "BUSINESS";

export type PricingConfig =
  | { configured: false }
  | {
      configured: true;
      environment: "sandbox" | "production";
      clientToken: string | null;
      prices: Record<PaidId, { month: string | null; year: string | null }> & {
        /** One vote paid once, by voters. Absent on an older API. */
        VOTE?: Record<"50" | "250", string | null>;
      };
    };

type Props = {
  tiers: Tier[];
  config: PricingConfig;
  /** Visitor's country when the request headers tell us; otherwise Paddle works it out. */
  country?: string;
  signedIn: boolean;
  billing: BillingInfo | null;
};

export function PricingTable({
  tiers,
  config,
  country,
  signedIn,
  billing,
}: Props) {
  const { t } = useI18n();
  const ui = t.ui;
  const ready = config.configured && Boolean(config.clientToken);
  const prices = config.configured ? config.prices : null;

  const hasYearly = Boolean(
    prices && prices.PRO.year && prices.BUSINESS.year,
  );
  // [voters, price id] of each vote that can be paid once.
  const votePrices = (["50", "250"] as const).flatMap((size) => {
    const id = prices?.VOTE?.[size];
    return id ? [[size, id] as const] : [];
  });
  const [interval, setInterval] = useState<Interval>("month");
  // priceId -> the total exactly as Paddle formatted it (we never touch it).
  const [totals, setTotals] = useState<Record<string, string>>({});
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [busy, setBusy] = useState<PaidId | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!config.configured || !config.clientToken || !prices) {
      setState("error");
      return;
    }
    const ids = [
      ...(["PRO", "BUSINESS"] as PaidId[]).flatMap((id) =>
        [prices[id].month, prices[id].year].filter((v): v is string =>
          Boolean(v),
        ),
      ),
      ...votePrices.map(([, id]) => id),
    ];
    let cancelled = false;

    getPaddle(config.clientToken, config.environment)
      .then((paddle) =>
        paddle.PricePreview({
          items: ids.map((priceId) => ({ priceId, quantity: 1 })),
          // Only send a country we actually know. Otherwise Paddle detects the
          // location from the visitor's IP.
          ...(country ? { address: { countryCode: country } } : {}),
        }),
      )
      .then((response) => {
        if (cancelled) return;
        const next: Record<string, string> = {};
        for (const line of response.data.details.lineItems) {
          next[line.price.id] = line.formattedTotals.total;
        }
        setTotals(next);
        setState("ready");
      })
      .catch(() => {
        if (!cancelled) setState("error");
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const subscribe = async (tierId: PaidId) => {
    if (!config.configured) return;
    track("begin_checkout", { plan: tierId, interval });
    setBusy(tierId);
    setMessage(null);
    try {
      const result = await startCheckout(tierId, interval);
      if (!result.ok) {
        setMessage(result.message);
        return;
      }
      if (result.mode === "changed") {
        window.location.assign("/welcome");
        return;
      }
      const paddle = await getPaddle(config.clientToken, config.environment, (e) => {
        if (e.name === "checkout.completed") {
          const data = e.data as {
            id?: string;
            currency_code?: string;
            totals?: { total?: string | number };
          };
          const raw = data?.totals?.total;
          const value = raw === undefined ? undefined : Number(raw);
          trackPurchase({
            plan: tierId,
            interval,
            transaction_id: data?.id ?? result.transactionId,
            currency: data?.currency_code,
            value: value !== undefined && Number.isFinite(value) ? value : undefined,
          });
        }
        if (e.name === "checkout.error") {
          setMessage(ui.checkoutProblem);
        }
      });
      // The transaction was created on our server for this user, so the plan
      // is applied to the right account when Paddle confirms the payment.
      paddle.Checkout.open({
        transactionId: result.transactionId,
        settings: checkoutSettings(),
      });
    } catch {
      setMessage(ui.checkoutFail);
    } finally {
      setBusy(null);
    }
  };

  const cta = (tier: Tier) => {
    const base =
      "mt-8 inline-flex min-h-12 w-full items-center justify-center rounded-xl px-4 py-2.5 text-center text-[15px] font-semibold leading-snug transition-colors disabled:cursor-default disabled:opacity-60";
    const dark = `${base} bg-accent text-cream hover:bg-wine-deep`;
    const accent = `${base} bg-accent text-white hover:bg-accent/90`;
    const light = `${base} border border-slate-300 bg-white text-slate-900 hover:border-slate-950 disabled:hover:border-slate-300`;

    if (tier.id === "FREE") {
      return (
        <Link href={signedIn ? "/my-communities" : "/register"} className={light}>
          {signedIn ? ui.openCommunities : ui.startFree}
        </Link>
      );
    }

    const style = tier.highlighted ? accent : dark;

    if (!signedIn) {
      return (
        <Link href="/register" className={style}>
          {ui.createToSubscribe}
        </Link>
      );
    }

    if (billing?.hasSubscription) {
      const isCurrent =
        billing.plan === tier.id &&
        (!billing.interval || billing.interval === interval);
      return isCurrent ? (
        <button type="button" disabled className={light}>
          {t.billing.currentBadge}
        </button>
      ) : (
        <Link href="/billing" className={dark}>
          {ui.changeInBilling}
        </Link>
      );
    }

    return (
      <button
        type="button"
        className={style}
        disabled={!ready || state !== "ready" || busy !== null}
        onClick={() => subscribe(tier.id as PaidId)}
      >
        {busy === tier.id ? ui.openingCheckout : ui.subscribe}
      </button>
    );
  };

  return (
    <>
      {hasYearly ? (
        <div className="mt-8">
          <div
            role="group"
            aria-label={ui.billingPeriod}
            className="inline-flex rounded-full border border-slate-300 bg-white/70 p-1 text-sm font-semibold"
          >
            {(["month", "year"] as Interval[]).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={interval === value}
                onClick={() => setInterval(value)}
                className={`rounded-full px-5 py-2 transition-colors ${
                  interval === value
                    ? "bg-slate-950 text-white"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                {value === "month" ? ui.monthly : ui.yearly}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* One price list, as on the landing page: a ballot-white sheet with a
          column per plan, and the pay-once vote torn off along the bottom. */}
      <div className="mt-8 overflow-hidden rounded-[1.25rem] border border-slate-200 bg-white">
        <section className="grid gap-px bg-slate-200 md:grid-cols-3">
          {tiers.map((tier) => {
            const priceId =
              tier.id === "FREE" || !prices ? null : prices[tier.id][interval];
            const total = priceId ? totals[priceId] : undefined;
            const current =
              signedIn &&
              billing?.plan === tier.id &&
              (tier.id === "FREE" ||
                !billing.interval ||
                billing.interval === interval);

            return (
              <div
                key={tier.id}
                className={`flex flex-col p-6 sm:p-8 ${
                  tier.highlighted
                    ? "bg-white shadow-[inset_0_3px_0_var(--color-accent)]"
                    : "bg-white"
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-[17px] font-semibold text-ink">{tier.name}</h2>
                  {current ? (
                    <Badge tone="dark">{ui.yourPlan}</Badge>
                  ) : tier.highlighted ? (
                    <span className="text-[13px] font-medium text-accent">{ui.popular}</span>
                  ) : null}
                </div>
                {/* Room for the longest description, so the prices line up. */}
                <p className="mt-1 text-[15px] leading-snug text-slate-500 md:min-h-[3.9rem] lg:min-h-[2.6rem]">
                  {tier.description}
                </p>

                <p className="mt-6 flex min-h-[2.75rem] flex-wrap items-baseline gap-x-1.5 gap-y-1">
                  {tier.id === "FREE" ? (
                    <span className={PRICE}>{ui.priceFree}</span>
                  ) : total ? (
                    <>
                      <span className={PRICE}>{total}</span>
                      <span className="text-sm text-slate-500">
                        {interval === "month" ? t.billing.perMonth : ui.perYear}
                      </span>
                    </>
                  ) : state === "loading" ? (
                    <span
                      aria-label={ui.loadingPrice}
                      className="skeleton inline-block h-10 w-32 rounded-xl align-middle"
                    />
                  ) : (
                    <span className="text-lg font-semibold text-slate-400">
                      {ui.priceUnavailable}
                    </span>
                  )}
                </p>

                <ul className="mt-6 flex-1 space-y-2.5 border-t border-slate-200 pt-5">
                  {tier.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-[15px] leading-snug text-slate-700"
                    >
                      <Check
                        aria-hidden
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          tier.highlighted ? "text-accent" : "text-slate-400"
                        }`}
                        strokeWidth={2.5}
                      />
                      {feature}
                    </li>
                  ))}
                </ul>

                {cta(tier)}
              </div>
            );
          })}
        </section>

        {votePrices.length ? (
          <section className="grid gap-5 border-t-2 border-dashed border-slate-300 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-center lg:gap-12">
            <div className="flex items-start gap-3">
              <Ticket aria-hidden className="mt-1.5 h-5 w-5 shrink-0 text-slate-500" />
              <div>
                <h2 className="font-display text-2xl font-medium text-ink">
                  {ui.pricingPerVoteTitle}
                </h2>
                <p className="mt-1 text-[15px] leading-relaxed text-slate-600">
                  {ui.pricingPerVoteBody}
                </p>
              </div>
            </div>
            <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
              {votePrices.map(([size, id]) => (
                <li
                  key={id}
                  className="flex items-baseline justify-between gap-3 px-4 py-3.5 text-[15px]"
                >
                  <span className="text-slate-700">
                    {fill(ui.pricingPerVoteLine, { n: size })}
                  </span>
                  <span className="font-display text-xl font-medium tabular-nums text-ink">
                    {totals[id] ?? "…"}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      {message ? (
        <p
          role="alert"
          className="mt-6 max-w-md rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
        >
          {message}
        </p>
      ) : null}

      <div className="mt-6 flex flex-col gap-2 text-sm text-slate-500">
        {!ready ? (
          <p>{ui.paymentsOff}</p>
        ) : state === "error" ? (
          <p>{ui.pricesFail}</p>
        ) : (
          <p className="text-[13px]">{ui.pricesTax}</p>
        )}
        {!signedIn ? (
          <p>
            {t.auth.alreadyHave}{" "}
            <Link
              href="/login"
              className="font-semibold text-slate-950 underline underline-offset-2"
            >
              {t.nav.login}
            </Link>
          </p>
        ) : null}
      </div>
    </>
  );
}

/** A plan's price: the ballot serif, like the figures on the record. */
const PRICE =
  "font-display text-[2.5rem] font-medium leading-none tracking-[-0.02em] tabular-nums text-ink";

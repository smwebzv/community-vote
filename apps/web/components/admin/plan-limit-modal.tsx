"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, Ticket } from "lucide-react";
import { Button } from "@/components/ui";
import { Modal } from "@/components/modal";
import { useI18n } from "@/components/i18n/language-provider";
import { fill } from "@/lib/i18n/ui";
import { checkoutSettings, getPaddle } from "@/lib/paddle";
import { trackPurchase } from "@/lib/analytics";
import type { PlanLimit } from "@/lib/plan-limit";
import { useBillingHref } from "@/lib/use-billing-href";
import {
  confirmVotePass,
  getBillingStatus,
  startVotePassCheckout,
  type BillingInfo,
  type VotePassSize,
} from "@/app/actions/billing/actions";

type Props = {
  open: boolean;
  onClose: () => void;
  /** Why the vote was refused, as the API said it. */
  limit?: PlanLimit;
  /** Older callers pass these two only. */
  plan?: string;
  activeElections?: number;
  /**
   * Called once a vote pass is paid and granted: the caller saves the vote
   * again, which uses the pass up. Without it, only the plans are offered.
   */
  onPaid?: () => void;
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function PlanLimitModal({
  open,
  onClose,
  limit,
  plan: planProp,
  activeElections: slotsProp,
  onPaid,
}: Props) {
  const { t } = useI18n();
  const billingHref = useBillingHref();
  const ui = t.ui;
  const plan = limit?.plan ?? planProp ?? "Free";
  const activeElections = limit?.activeElections ?? slotsProp ?? 1;
  const tooManyVoters = limit?.code === "PLAN_LIMIT_VOTERS";
  const size = (limit?.votePass ?? null) as VotePassSize | null;

  const [billing, setBilling] = useState<BillingInfo | null>(null);
  const [price, setPrice] = useState<string | null>(null);
  const [phase, setPhase] = useState<"idle" | "paying" | "confirming">("idle");
  const [error, setError] = useState<string | null>(null);
  const transaction = useRef<string | null>(null);

  const priceId = size ? (billing?.votePassPrices?.[size] ?? null) : null;
  const canPayOnce = Boolean(onPaid && size && priceId && billing?.clientToken);

  // Load what paying once needs (Paddle token, price id), then the price as
  // Paddle formats it for this visitor, taxes included.
  useEffect(() => {
    if (!open || !size || !onPaid) return;
    let cancelled = false;
    void (async () => {
      const status = await getBillingStatus();
      if (cancelled || !status.ok) return;
      setBilling(status.billing);
      const id = status.billing.votePassPrices?.[size];
      if (!id || !status.billing.clientToken) return;
      try {
        const paddle = await getPaddle(
          status.billing.clientToken,
          status.billing.environment,
        );
        const preview = await paddle.PricePreview({
          items: [{ priceId: id, quantity: 1 }],
        });
        const line = preview.data.details.lineItems[0];
        if (!cancelled && line) setPrice(line.formattedTotals.total);
      } catch {
        // No price shown; the checkout still shows it before paying.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, size, onPaid]);

  /** The payment went through: get the pass granted, then save again. */
  const finish = async (transactionId: string) => {
    setPhase("confirming");
    // Paddle may need a few seconds before the payment counts as paid.
    for (let attempt = 0; attempt < 8; attempt++) {
      const r = await confirmVotePass(transactionId);
      if (r.ok) {
        setPhase("idle");
        onPaid?.();
        return;
      }
      await sleep(1500);
    }
    setPhase("idle");
    setError(ui.payOnceSlow);
  };

  const payOnce = async () => {
    if (!size || !billing?.clientToken || phase !== "idle") return;
    setError(null);
    setPhase("paying");
    const r = await startVotePassCheckout(size);
    if (!r.ok) {
      setPhase("idle");
      setError(r.message);
      return;
    }
    transaction.current = r.transactionId;
    try {
      const paddle = await getPaddle(
        billing.clientToken,
        billing.environment,
        (event) => {
          if (event.name === "checkout.completed" && transaction.current) {
            const id = transaction.current;
            transaction.current = null;
            const data = event.data as {
              currency_code?: string;
              totals?: { total?: string | number };
            };
            const value = Number(data?.totals?.total);
            trackPurchase({
              plan: `VOTE_${size}`,
              transaction_id: id,
              currency: data?.currency_code,
              value: Number.isFinite(value) ? value : undefined,
            });
            paddle.Checkout.close();
            void finish(id);
          }
          if (event.name === "checkout.closed" && transaction.current) {
            // Closed without paying.
            transaction.current = null;
            setPhase("idle");
          }
        },
      );
      paddle.Checkout.open({
        transactionId: r.transactionId,
        settings: { ...checkoutSettings(), successUrl: undefined },
      });
    } catch {
      setPhase("idle");
      setError(ui.checkoutFail);
    }
  };

  const slots =
    activeElections === 1
      ? ui.slotOne
      : fill(ui.slotMany, { n: activeElections });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={tooManyVoters ? ui.limitVotersTitle : ui.planFull}
      titleId="plan-limit-title"
      subtitle={fill(ui.onPlan, { plan })}
      size="sm"
      zClassName="z-[60]"
      lockScroll={false}
    >
      <div className="space-y-4 px-5 pb-5 sm:px-6 sm:pb-6">
        <p className="text-sm leading-relaxed text-slate-600">
          {tooManyVoters
            ? fill(ui.limitVotersBody, {
                voters: limit?.voters ?? "",
                cap: limit?.cap ?? "",
                plan,
              })
            : fill(ui.planFullBody, { plan, slots })}
        </p>

        {tooManyVoters && !size ? (
          <p className="text-sm leading-relaxed text-slate-600">
            {ui.limitTooBig}
          </p>
        ) : null}

        {canPayOnce ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-slate-950">
              <Ticket className="h-4 w-4 text-accent" />
              {ui.payOnceTitle}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              {fill(ui.payOnceBody, { n: size ?? "" })}
            </p>
            <Button
              type="button"
              variant="accent"
              className="mt-3 w-full"
              disabled={phase !== "idle"}
              onClick={payOnce}
            >
              {phase === "confirming"
                ? ui.payOnceWaiting
                : price
                  ? fill(ui.payOnceButton, { price })
                  : ui.payOnceButtonNoPrice}
            </Button>
          </div>
        ) : null}

        {error ? (
          <p
            role="alert"
            className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
          >
            {error}
          </p>
        ) : null}

        <p className="text-sm leading-relaxed text-slate-600">
          {ui.planFullDraft}
        </p>
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="light" onClick={onClose}>
            {ui.keepEditing}
          </Button>
          <a
            href={billingHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-slate-400"
          >
            {ui.seePlans}
            <ExternalLink className="ml-2 h-4 w-4" />
          </a>
        </div>
      </div>
    </Modal>
  );
}

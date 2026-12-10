"use client";

import type { PackagePlan } from "@community-vote/shared";
import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AlertTriangle, Check } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { AdminPanel, ROW_BUTTON } from "@/components/admin/panel";
import { Modal } from "@/components/modal";
import { CONTACT_EMAIL } from "@/lib/site";
import { useI18n } from "@/components/i18n/language-provider";
import { trackPurchase } from "@/lib/analytics";
import { checkoutSettings, getPaddle } from "@/lib/paddle";
import {
  cancelSubscription,
  getBillingStatus,
  resumeSubscription,
  startCheckout,
  type BillingInfo,
} from "@/app/actions/billing/actions";

function fill(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? ""));
}

export type PlanId = PackagePlan | "CUSTOM";

export type Plan = {
  id: PlanId;
  name: string;
  price: number | null;
  features: string[];
  /** Most voters a vote may have on this plan; null when set up with us. */
  voters: number | null;
  contact?: boolean;
};

type Props = {
  /** Approved members across the admin's communities (not a limit). */
  membersCount: number;
  plans: Plan[];
  initialBilling: BillingInfo;
};

export function BillingManagePlan({
  membersCount,
  plans,
  initialBilling,
}: Props) {
  const router = useRouter();
  const { communityId } = useParams<{ communityId?: string }>();
  const { locale, t } = useI18n();
  const B = t.billing;
  const dateFormat = new Intl.DateTimeFormat(locale === "el" ? "el-CY" : "en-GB", {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const [billing, setBilling] = useState<BillingInfo>(initialBilling);
  const [pendingPlan, setPendingPlan] = useState<Plan | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [activating, setActivating] = useState(false);
  const targetPlan = useRef<PlanId | null>(null);

  const currentPlanId = billing.plan as PlanId;

  const current = plans.find((p) => p.id === currentPlanId) ?? plans[0];
  const passes = billing.votePasses ?? [];

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  /** After a payment the webhook updates the plan a moment later: wait for it. */
  const waitForActivation = async (plan: PlanId) => {
    setActivating(true);
    for (let i = 0; i < 20; i++) {
      const r = await getBillingStatus();
      if (r.ok && r.billing.plan === plan) {
        setBilling(r.billing);
        setActivating(false);
        setToast(
          fill(B.toastOnPlan, { plan: plan === "PRO" ? "Pro" : "Business" }),
        );
        router.refresh();
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
    setActivating(false);
    setToast(B.toastPaymentSoon);
    router.refresh();
  };

  const confirmSwitch = async () => {
    if (!pendingPlan || busy) return;
    const plan = pendingPlan;
    setBusy(true);

    try {
      if (plan.id === "FREE") {
        const r = await cancelSubscription();
        if (r.ok) {
          setBilling(r.billing);
          setToast(B.toastToFree);
        } else setToast(r.message);
        setPendingPlan(null);
        return;
      }

      if (plan.id !== "PRO" && plan.id !== "BUSINESS") return;
      const r = await startCheckout(plan.id);
      if (!r.ok) {
        setToast(r.message);
        setPendingPlan(null);
        return;
      }

      if (r.mode === "changed") {
        const status = await getBillingStatus();
        if (status.ok) setBilling(status.billing);
        setToast(fill(B.toastSwitched, { name: plan.name }));
        setPendingPlan(null);
        router.refresh();
        return;
      }

      // First purchase: open the Paddle checkout.
      if (!billing.clientToken) {
        setToast(B.toastBillingUnavailable);
        setPendingPlan(null);
        return;
      }
      targetPlan.current = plan.id;
      const paddle = await getPaddle(
        billing.clientToken,
        billing.environment,
        (event) => {
          if (event.name === "checkout.completed" && targetPlan.current) {
            const target = targetPlan.current;
            targetPlan.current = null;
            const data = event.data as {
              id?: string;
              currency_code?: string;
              totals?: { total?: string | number };
            };
            const raw = data?.totals?.total;
            const value = raw === undefined ? undefined : Number(raw);
            trackPurchase({
              plan: target,
              transaction_id: data?.id ?? r.transactionId,
              currency: data?.currency_code,
              value: value !== undefined && Number.isFinite(value) ? value : undefined,
            });
            paddle.Checkout.close();
            void waitForActivation(target);
          }
        },
      );
      setPendingPlan(null);
      // No successUrl here: we stay on this page and wait for the plan to switch.
      paddle.Checkout.open({
        transactionId: r.transactionId,
        settings: {
          ...checkoutSettings(),
          successUrl: undefined,
        },
      });
    } catch {
      setToast(B.toastError);
      setPendingPlan(null);
    } finally {
      setBusy(false);
    }
  };

  const resume = async () => {
    setBusy(true);
    const r = await resumeSubscription();
    if (r.ok) {
      setBilling(r.billing);
      setToast(B.toastResume);
    } else setToast(r.message);
    setBusy(false);
  };

  const periodEnd = billing.renewsAt
    ? dateFormat.format(new Date(billing.renewsAt))
    : null;
  const isPaid = currentPlanId === "PRO" || currentPlanId === "BUSINESS";

  const priceLine =
    current.price === null
      ? B.customPricing
      : isPaid && billing.interval === "year"
        ? B.billedYearly
        : `$${current.price} ${B.perMonth}`;
  // A plan above the current one is an upgrade (the dark button); one below,
  // or Free, is a quiet outline.
  const rank = (id: PlanId) => ["FREE", "PRO", "BUSINESS", "CUSTOM"].indexOf(id);

  return (
    <>
      <AdminPanel
        className="mt-8"
        title={B.currentPlan}
        action={
          billing.cancelAtPeriodEnd || billing.hasSubscription ? (
            <div className="flex flex-wrap gap-2">
              {billing.cancelAtPeriodEnd ? (
                <Button
                  type="button"
                  variant="dark"
                  className={ROW_BUTTON}
                  disabled={busy}
                  onClick={resume}
                >
                  {B.keepPlan}
                </Button>
              ) : null}
              {billing.hasSubscription ? (
                // A plain form post: the server signs in to Paddle's portal and redirects.
                <form action="/billing/portal" method="post">
                  {communityId ? (
                    <input type="hidden" name="community" value={communityId} />
                  ) : null}
                  <Button
                    type="submit"
                    variant="outline"
                    className={ROW_BUTTON}
                    disabled={busy}
                  >
                    {B.managePayment}
                  </Button>
                </form>
              ) : null}
            </div>
          ) : undefined
        }
      >
        <div className="px-5 py-5 sm:px-6">
          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-display text-[2rem] font-medium leading-none tracking-[-0.02em] text-ink">
              {current.name}
            </span>
            <span className="text-[15px] tabular-nums text-slate-500">{priceLine}</span>
          </p>
          {billing.status === "past_due" ? (
            <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-red-600">
              <AlertTriangle aria-hidden className="h-4 w-4" />
              {B.paymentFailed}
            </p>
          ) : billing.cancelAtPeriodEnd && periodEnd ? (
            <p className="mt-2 text-sm text-amber-700">
              {fill(B.endsOn, { date: periodEnd, plan: current.name })}
            </p>
          ) : isPaid && periodEnd ? (
            <p className="mt-2 text-sm text-slate-500">
              {fill(B.renewsOn, { date: periodEnd })}
            </p>
          ) : null}
          {activating ? (
            <p className="mt-2 text-sm font-semibold text-accent">{B.activating}</p>
          ) : null}
        </div>
        <div className="border-t border-slate-100 px-5 py-4 sm:px-6">
          <p className="text-sm font-semibold text-ink">
            {current.voters
              ? fill(B.planVoters, { voters: current.voters })
              : B.customVoters}
          </p>
          <p className="mt-0.5 text-sm text-slate-500">
            {fill(membersCount === 1 ? B.membersCountOne : B.membersCount, { used: membersCount })}
          </p>
          {passes.length ? (
            <p className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
              {fill(B.passesReady, {
                list: passes
                  .map((voters) => fill(B.passLine, { voters }))
                  .join(", "),
              })}
            </p>
          ) : null}
        </div>
      </AdminPanel>

      {/* The plans as one price list, as on the pricing page; the current
          one carries the blue mark. */}
      <AdminPanel className="mt-6" title={B.plans}>
        <div className="grid gap-px bg-slate-200 sm:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan) => {
            const isCurrent = plan.id === currentPlanId;
            const isContact = Boolean(plan.contact);
            return (
              <div
                key={plan.id}
                className={`flex flex-col bg-white p-5 sm:p-6 ${
                  isCurrent ? "shadow-[inset_0_3px_0_var(--color-accent)]" : ""
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-[17px] font-semibold text-ink">{plan.name}</h3>
                  {isCurrent ? <Badge tone="accent">{B.currentBadge}</Badge> : null}
                </div>
                <p className="mt-4 flex min-h-10 flex-wrap items-baseline gap-x-1.5 gap-y-1">
                  {plan.price === null ? (
                    <>
                      {/* Not "Custom" again under the plan's name: as on the pricing page. */}
                      <span className="font-display text-[1.75rem] font-medium leading-none tracking-[-0.02em] text-ink">
                        {t.ui.talkToUs}
                      </span>
                      <span className="text-sm text-slate-500">{B.pricedForYou}</span>
                    </>
                  ) : (
                    <>
                      <span className="font-display text-[2.5rem] font-medium leading-none tracking-[-0.02em] tabular-nums text-ink">
                        ${plan.price}
                      </span>
                      <span className="text-sm text-slate-500">{B.perMonth}</span>
                    </>
                  )}
                </p>
                <ul className="mt-5 flex-1 space-y-2.5 border-t border-slate-200 pt-5">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-[15px] leading-snug text-slate-700"
                    >
                      <Check
                        aria-hidden
                        strokeWidth={2.5}
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          isCurrent ? "text-accent" : "text-slate-400"
                        }`}
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
                {isContact ? (
                  isCurrent ? (
                    <Button
                      type="button"
                      variant="light"
                      disabled
                      className="mt-6 w-full disabled:cursor-default disabled:opacity-100"
                    >
                      {B.currentBadge}
                    </Button>
                  ) : (
                    <a
                      href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(B.contactSubject)}&body=${encodeURIComponent(B.contactBody)}`}
                      className="mt-6 inline-flex w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-950"
                    >
                      {B.contactUs}
                    </a>
                  )
                ) : (
                  <Button
                    type="button"
                    variant={
                      isCurrent ? "light" : rank(plan.id) > rank(currentPlanId) ? "dark" : "outline"
                    }
                    disabled={
                      isCurrent ||
                      busy ||
                      activating ||
                      (plan.id === "FREE" &&
                        (billing.cancelAtPeriodEnd || !billing.hasSubscription))
                    }
                    className="mt-6 w-full disabled:cursor-default disabled:opacity-100"
                    onClick={() => setPendingPlan(plan)}
                  >
                    {isCurrent
                      ? B.currentBadge
                      : plan.id === "FREE" && billing.cancelAtPeriodEnd
                        ? B.scheduled
                        : plan.id === "PRO" || plan.id === "BUSINESS"
                          ? billing.hasSubscription
                            ? fill(B.switchTo, { name: plan.name })
                            : fill(B.upgradeTo, { name: plan.name })
                          : fill(B.switchTo, { name: plan.name })}
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </AdminPanel>

      <Modal
        open={Boolean(pendingPlan)}
        onClose={() => setPendingPlan(null)}
        title={B.confirmTitle}
        titleId="confirm-plan-title"
        subtitle={B.confirmSubtitle}
        size="sm"
      >
        <div className="px-5 pb-5 sm:px-6 sm:pb-6">
          <p className="text-sm text-slate-600">
            {pendingPlan?.id === "FREE"
              ? periodEnd
                ? fill(B.switchFree, { plan: current.name, date: periodEnd })
                : fill(B.switchFreeNoDate, { plan: current.name })
              : billing.hasSubscription
                ? fill(B.switchPaid, {
                    name: pendingPlan?.name ?? "",
                    price: pendingPlan?.price ?? "",
                  })
                : fill(B.upgradePaid, {
                    name: pendingPlan?.name ?? "",
                    price: pendingPlan?.price ?? "",
                  })}
          </p>

          <div className="mt-6 flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => setPendingPlan(null)}
            >
              {B.cancel}
            </Button>
            <Button
              type="button"
              className="flex-1"
              onClick={confirmSwitch}
              disabled={busy}
            >
              {busy
                ? B.oneMoment
                : pendingPlan?.id === "FREE" || billing.hasSubscription
                  ? B.confirmSwitch
                  : B.continuePayment}
            </Button>
          </div>
        </div>
      </Modal>

      {toast ? (
        <div
          role="status"
          className="fixed inset-x-0 bottom-6 z-50 mx-auto w-fit rounded-full bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white shadow-lg"
        >
          {toast}
        </div>
      ) : null}
    </>
  );
}

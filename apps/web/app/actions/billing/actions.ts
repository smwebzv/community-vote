"use server";

import type { BillingInfo, VotePassSize } from "@community-vote/shared";
import { cookies } from "next/headers";
import { getRequestLocale } from "@/lib/i18n/locale";
import { getMessages } from "@/lib/i18n/messages";

export type { BillingInfo, VotePassSize };

type Result<T = object> =
  | ({ ok: true } & T)
  | { ok: false; message: string };

/** The API answers with plain JSON; each caller narrows it to what it expects. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- narrowed by each caller below
type ApiJson = any;

async function call(
  path: string,
  method: "GET" | "POST" = "POST",
  body?: unknown,
): Promise<Result<{ data: ApiJson }>> {
  const token = (await cookies()).get("access_token")?.value;
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const t = getMessages(await getRequestLocale()).billing;
      return {
        ok: false,
        message:
          typeof data?.message === "string" ? data.message : t.genericError,
      };
    }
    return { ok: true, data };
  } catch {
    const t = getMessages(await getRequestLocale()).billing;
    return { ok: false, message: t.serverUnreachable };
  }
}

export async function getBillingStatus(): Promise<Result<{ billing: BillingInfo }>> {
  const r = await call("/billing/me", "GET");
  return r.ok ? { ok: true, billing: r.data } : r;
}

/** First purchase returns a transactionId for Paddle.js; otherwise the plan is switched directly. */
export async function startCheckout(
  plan: "PRO" | "BUSINESS",
  interval: "month" | "year" = "month",
): Promise<
  Result<{ mode: "checkout"; transactionId: string } | { mode: "changed" }>
> {
  const r = await call("/billing/checkout", "POST", { plan, interval });
  return r.ok ? { ok: true, ...r.data } : r;
}

/** One vote paid once: the Paddle transaction to open with Paddle.js. */
export async function startVotePassCheckout(
  voters: VotePassSize,
): Promise<Result<{ transactionId: string }>> {
  const r = await call("/billing/vote-pass", "POST", { voters });
  return r.ok ? { ok: true, transactionId: r.data.transactionId } : r;
}

/**
 * Asks the API to check the payment with Paddle and grant the pass, so the
 * vote can be saved straight away. Fails while the payment is still going
 * through; the caller asks again.
 */
export async function confirmVotePass(
  transactionId: string,
): Promise<Result<{ voters: number }>> {
  const r = await call("/billing/vote-pass/confirm", "POST", { transactionId });
  return r.ok ? { ok: true, voters: r.data.voters } : r;
}

export async function cancelSubscription(): Promise<Result<{ billing: BillingInfo }>> {
  const r = await call("/billing/cancel");
  return r.ok ? { ok: true, billing: r.data } : r;
}

export async function resumeSubscription(): Promise<Result<{ billing: BillingInfo }>> {
  const r = await call("/billing/resume");
  return r.ok ? { ok: true, billing: r.data } : r;
}

export async function getInvoicePdf(id: string): Promise<Result<{ url: string }>> {
  const r = await call(`/billing/invoices/${encodeURIComponent(id)}/pdf`, "GET");
  return r.ok ? { ok: true, url: r.data.url } : r;
}

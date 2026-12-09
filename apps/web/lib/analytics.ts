/**
 * Google Analytics 4 and Google Ads. Off unless the matching env is set, and
 * even then only after the visitor accepts. Never loaded on private voting
 * links (/v/...): the token in that URL is a credential.
 */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID?.trim() || undefined;
export const ADS_ID =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_ID?.trim() || "AW-18575556057";
export const ADS_PURCHASE_LABEL =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL?.trim() ||
  "Uv1xCJWdw7gdENn7wZlF";

const ADS_TXN_KEY = "cv_ads_txn";
const ADS_THANKYOU_KEY = "cv_ads_purchase_page";

export const hasAnalytics = Boolean(GA_ID || ADS_ID);

/** Paths where analytics must never run. */
export const isPrivatePath = (pathname: string) =>
  pathname === "/v" || pathname.startsWith("/v/");

type GtagParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function allowed() {
  if (typeof window === "undefined" || !hasAnalytics) return false;
  return !isPrivatePath(window.location.pathname);
}

/** Fire a custom event. A no-op until analytics is loaded and consented. */
export function track(event: string, params?: GtagParams) {
  if (!allowed()) return;
  window.gtag?.("event", event, params);
}

/** GA4 purchase + Google Ads Purchase conversion (same moment). */
export function trackPurchase(params?: {
  plan?: string;
  interval?: string;
  value?: number;
  currency?: string;
  transaction_id?: string;
}) {
  track("purchase", {
    plan: params?.plan,
    interval: params?.interval,
    value: params?.value,
    currency: params?.currency,
    transaction_id: params?.transaction_id,
  });
  if (params?.transaction_id) {
    try {
      sessionStorage.setItem(ADS_TXN_KEY, params.transaction_id);
    } catch {
      /* ignore */
    }
  }
  fireAdsPurchase(params);
}

/** Thank-you page (`/welcome`). Same transaction_id so Ads counts the purchase once. */
export function trackAdsPurchasePage() {
  if (typeof window === "undefined") return;
  let transaction_id: string | undefined;
  try {
    if (sessionStorage.getItem(ADS_THANKYOU_KEY) === "1") return;
    transaction_id = sessionStorage.getItem(ADS_TXN_KEY) || undefined;
  } catch {
    return;
  }
  if (!transaction_id) return;
  try {
    sessionStorage.setItem(ADS_THANKYOU_KEY, "1");
  } catch {
    /* ignore */
  }
  fireAdsPurchase({ transaction_id });
}

function fireAdsPurchase(params?: {
  value?: number;
  currency?: string;
  transaction_id?: string;
}) {
  if (!allowed() || !ADS_ID || !ADS_PURCHASE_LABEL) return;
  window.gtag?.("event", "conversion", {
    send_to: `${ADS_ID}/${ADS_PURCHASE_LABEL}`,
    value: params?.value,
    currency: params?.currency ?? "USD",
    transaction_id: params?.transaction_id || undefined,
  });
}

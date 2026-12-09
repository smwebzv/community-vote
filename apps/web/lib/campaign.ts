/**
 * Ad-click and campaign parameters from the landing URL (?gclid=…, utm_…).
 *
 * Analytics starts only after consent, and by then the visitor may have
 * moved on to another page: the gclid is gone from the address bar, so
 * Google can no longer tie the visit (or a later purchase) to the ad click.
 * We keep the landing query in memory only (no cookie, no storage, so
 * nothing is stored before consent) and hand it to Google once allowed.
 */

const CAMPAIGN_KEYS = [
  "gclid",
  "gbraid",
  "wbraid",
  "dclid",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "utm_id",
] as const;

/** Only the campaign parameters of a query string, nothing else from it. */
export function campaignParams(search: string): URLSearchParams {
  const all = new URLSearchParams(search);
  const kept = new URLSearchParams();
  for (const key of CAMPAIGN_KEYS) {
    const value = all.get(key);
    if (value) kept.set(key, value);
  }
  return kept;
}

/**
 * `href` plus the landing page's campaign parameters it does not already
 * carry. Unchanged when the landing page had none.
 */
export function withCampaign(href: string, landingSearch: string): string {
  const campaign = campaignParams(landingSearch);
  if ([...campaign.keys()].length === 0) return href;
  const url = new URL(href);
  for (const [key, value] of campaign) {
    if (!url.searchParams.has(key)) url.searchParams.set(key, value);
  }
  return url.toString();
}

let landingSearch: string | null = null;

/** Call once, as early as possible on the first page of the visit. */
export function rememberLanding() {
  if (landingSearch === null && typeof window !== "undefined") {
    landingSearch = window.location.search;
  }
}

/** The current address with the landing page's campaign parameters. */
export function landingAwareLocation(): string {
  return withCampaign(window.location.href, landingSearch ?? "");
}

const NINETY_DAYS = 90 * 24 * 60 * 60;

/**
 * Google Ads' click cookie in the format gtag itself writes
 * (`_gcl_aw=GCL.<seconds>.<gclid>`). null for anything that is not a
 * plausible gclid, so nothing odd ever ends up in a cookie.
 */
export function adClickCookie(
  gclid: string,
  nowMs: number,
  hostname: string,
  secure: boolean,
): string | null {
  if (!/^[A-Za-z0-9_-]{10,200}$/.test(gclid)) return null;
  const isIp = /^[\d.]+$/.test(hostname) || hostname.includes(":");
  const domain =
    hostname.includes(".") && !isIp ? `; domain=${hostname}` : "";
  return (
    `_gcl_aw=GCL.${Math.floor(nowMs / 1000)}.${gclid}` +
    `; max-age=${NINETY_DAYS}; path=/${domain}${secure ? "; secure" : ""}`
  );
}

/**
 * Only after consent. gtag stores the gclid by itself, but only when it is
 * in the address bar while gtag loads. If consent came on a later page, the
 * gclid is gone from there and a later purchase would not be credited to the
 * ad, so store it the same way gtag would have.
 */
export function storeAdClick() {
  const gclid = campaignParams(landingSearch ?? "").get("gclid");
  if (!gclid) return;
  if (new URLSearchParams(window.location.search).has("gclid")) return;
  if (document.cookie.split("; ").some((c) => c.startsWith("_gcl_aw="))) {
    return;
  }
  const cookie = adClickCookie(
    gclid,
    Date.now(),
    window.location.hostname,
    window.location.protocol === "https:",
  );
  if (cookie) document.cookie = cookie;
}

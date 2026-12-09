"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ADS_ID, GA_ID, hasAnalytics, isPrivatePath } from "@/lib/analytics";
import {
  landingAwareLocation,
  rememberLanding,
  storeAdClick,
} from "@/lib/campaign";
import { useConsent } from "@/lib/consent";

/** Google Consent Mode v2 states. */
const GRANTED = {
  ad_storage: "granted",
  ad_user_data: "granted",
  ad_personalization: "granted",
  analytics_storage: "granted",
} as const;
const DENIED = {
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
  analytics_storage: "denied",
} as const;

/** JSON that is safe inside an inline <script> (no "</script>" breakout). */
const inlineJson = (value: unknown) =>
  JSON.stringify(value).replace(/</g, "\\u003c");

const setGaDisabled = (disabled: boolean) => {
  if (GA_ID) {
    (window as unknown as Record<string, unknown>)[`ga-disable-${GA_ID}`] =
      disabled;
  }
};

/**
 * GA4 + Google Ads with Consent Mode v2, "basic" implementation: nothing
 * from Google loads before the visitor accepts. Once they do, the tag loads
 * with consent granted, and the ad-click parameters of the landing page
 * (gclid, utm_…) reach Google even when consent was given on a later page.
 *
 * Page views: the first comes from the configs themselves, later ones are
 * sent by hand on each client-side navigation (GA's own history tracking is
 * off in our stream). Our Google tag ignores on-page config for GA4 (its tag
 * setting "Ignore duplicate instances of on-page configuration"), so GA4
 * sends its own first page view whatever send_page_view says; sending one
 * more by hand, as we used to, counted every visit twice. The address goes
 * through gtag('set'), which every later event picks up as well.
 */
export function Analytics() {
  const consent = useConsent();
  const pathname = usePathname();
  const [enabled, setEnabled] = useState(false);
  /** Path of the last page view sent; the configs send the first. */
  const lastSent = useRef<string | null>(null);
  /** Address of the first page view, with the landing campaign parameters. */
  const [firstLocation, setFirstLocation] = useState<string | null>(null);

  // Before anything else, while the landing URL is still in the address bar.
  useEffect(() => rememberLanding(), []);

  // Start only once, and never when the visit began on a private link.
  useEffect(() => {
    if (!hasAnalytics || consent !== "granted" || enabled) return;
    if (isPrivatePath(window.location.pathname)) return;
    setGaDisabled(false);
    if (window.gtag) {
      // Consent given again after being withdrawn: the tag is already loaded.
      window.gtag("consent", "update", GRANTED);
    } else {
      storeAdClick();
      lastSent.current = window.location.pathname + window.location.search;
      setFirstLocation(landingAwareLocation());
    }
    setEnabled(true);
  }, [consent, enabled]);

  // Withdrawn consent: tell Google, stop sending and drop the cookies it set.
  useEffect(() => {
    if (consent !== "denied" && consent !== "unset") return;
    if (!hasAnalytics) return;
    window.gtag?.("consent", "update", DENIED);
    setGaDisabled(true);
    for (const name of document.cookie.split("; ")) {
      const key = name.split("=")[0];
      // _ga*: Analytics. _gcl_*: Ads click ids (conversion linker).
      if (key === "_ga" || key.startsWith("_ga_") || key.startsWith("_gcl_")) {
        document.cookie = `${key}=; Max-Age=0; path=/; domain=${location.hostname}`;
        document.cookie = `${key}=; Max-Age=0; path=/`;
      }
    }
    setEnabled(false);
    lastSent.current = null;
  }, [consent]);

  // One page view per client-side navigation. Voting links carry a
  // credential in the URL: GA stays off on them.
  useEffect(() => {
    if (!enabled) return;
    const isPrivate = isPrivatePath(pathname);
    setGaDisabled(isPrivate);
    if (isPrivate) return;
    const path = pathname + window.location.search;
    if (lastSent.current === path) return;
    lastSent.current = path;
    const pageLocation = window.location.origin + path;
    // set: later events on this page (sign_up, purchase…) report it too.
    window.gtag?.("set", { page_location: pageLocation });
    window.gtag?.("event", "page_view", { page_location: pageLocation });
  }, [enabled, pathname]);

  const tagId = GA_ID || ADS_ID;
  if (!tagId || !enabled || !firstLocation) return null;

  // Order matters: consent first, then the address, then the configs (each
  // sends the first page view). gtag queues these in dataLayer until
  // gtag.js has loaded.
  const init = [
    "window.dataLayer=window.dataLayer||[];",
    "function gtag(){dataLayer.push(arguments);}window.gtag=gtag;",
    `gtag('consent','default',${inlineJson(DENIED)});`,
    `gtag('consent','update',${inlineJson(GRANTED)});`,
    "gtag('js',new Date());",
    `gtag('set',{page_location:${inlineJson(firstLocation)}});`,
    GA_ID ? `gtag('config',${inlineJson(GA_ID)});` : "",
    ADS_ID ? `gtag('config',${inlineJson(ADS_ID)});` : "",
  ].join("");

  return (
    <>
      <Script id="ga-init" strategy="afterInteractive">
        {init}
      </Script>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${tagId}`}
        strategy="afterInteractive"
      />
    </>
  );
}

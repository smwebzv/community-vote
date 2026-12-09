import type { Metadata } from "next";
import Link from "next/link";
import { cookies, headers } from "next/headers";
import { AppNav, PublicNav } from "@/components/nav";
import {
  PricingTable,
  type PricingConfig,
} from "@/components/pricing/pricing-table";
import { SiteFooter } from "@/components/landing/site-footer";
import { PAGE_LEAD, PAGE_TITLE } from "@/components/landing/page-parts";
import { detectCountry } from "@/lib/country";
import { PAGE_SHELL } from "@/lib/layout";
import { pageMetadata } from "@/lib/seo";
import { localizedTiers } from "@/lib/pricing/tiers";
import type { BillingInfo } from "@/app/actions/billing/actions";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = getMessages(await getRequestLocale());
  return pageMetadata({
    title: t.nav.pricing,
    description: t.ui.pricingLead,
    path: "/pricing",
  });
}

async function api<T>(path: string, accessToken?: string): Promise<T | null> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      cache: "no-store",
    });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

export default async function PricingPage() {
  const [requestHeaders, cookieStore] = await Promise.all([headers(), cookies()]);
  const accessToken = cookieStore.get("access_token")?.value;

  // Server-side country from the request headers. Undefined => not passed on,
  // and Paddle detects it from the visitor's IP.
  const country = detectCountry(requestHeaders);

  const [config, billing] = await Promise.all([
    api<PricingConfig>("/billing/config"),
    accessToken ? api<BillingInfo>("/billing/me", accessToken) : null,
  ]);
  // A cookie alone is not enough: an expired session counts as signed out.
  const signedIn = billing !== null;
  const locale = await getRequestLocale();
  const t = getMessages(locale);
  const ui = t.ui;

  return (
    <>
      {/* The same ballot paper as the landing page and the voting screens.
          Signed-in visitors keep the app's own nav. */}
      {signedIn ? <AppNav /> : <PublicNav />}
      <main className={`${PAGE_SHELL} pb-16 pt-12 sm:pb-24 sm:pt-16`}>
        <div className="flex max-w-2xl flex-col items-start gap-4">
          <h1 className={PAGE_TITLE}>
            {ui.pricingTitle} {ui.pricingAccent}
          </h1>
          <p className={PAGE_LEAD}>{ui.pricingLead}</p>
        </div>

        <PricingTable
          tiers={localizedTiers(ui)}
          config={config ?? { configured: false }}
          country={country}
          signedIn={signedIn}
          billing={billing}
        />

        <p className="mt-10 max-w-xl text-[13px] leading-relaxed text-slate-500">
          {ui.pricingLegal}{" "}
          <Link href="/terms" className="font-semibold underline underline-offset-2 hover:text-slate-950">{t.landing.terms}</Link>,{" "}
          <Link href="/privacy" className="font-semibold underline underline-offset-2 hover:text-slate-950">{t.landing.privacy}</Link>{" "}
          {locale === "el" ? "και" : "and"}{" "}
          <Link href="/refunds" className="font-semibold underline underline-offset-2 hover:text-slate-950">{t.landing.refunds}</Link>.
        </p>
      </main>
      <SiteFooter signedIn={signedIn} />
    </>
  );
}

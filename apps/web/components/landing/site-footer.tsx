"use client";

import Link from "next/link";
import { CookieSettingsLink } from "@/components/analytics/cookie-consent";
import { useI18n } from "@/components/i18n/language-provider";
import { BrandLockup } from "@/components/brand-logo";
import { landingCopy } from "@/lib/i18n/landing";
import { PAGE_SHELL } from "@/lib/layout";
import { CONTACT_EMAIL } from "@/lib/site";

/** The footer of the public pages: a cocoa band with who we are, three link
 * columns and the rule. */
export function SiteFooter({ signedIn = false }: { signedIn?: boolean }) {
  const { t, locale } = useI18n();
  const L = t.landing;
  const F = landingCopy(locale).footer;

  return (
    <footer className="bg-cocoa font-body text-cream">
      <div className={`${PAGE_SHELL} pb-16 pt-16 lg:pb-20 lg:pt-20`}>
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-[360px_168px_264px_minmax(0,1fr)]">
          <div className="col-span-2 flex flex-col sm:col-span-3 lg:col-span-1">
            <Link href="/" aria-label="Community Vote" className="w-fit">
              <BrandLockup />
            </Link>
            <p className="mt-7 max-w-[264px] text-base leading-[22px]">{F.tagline}</p>
            <p className="mt-12 text-base font-semibold uppercase leading-[22px] text-white">
              {F.getInTouch}
            </p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="mt-3 w-fit text-base leading-[22px] underline-offset-4 hover:underline"
            >
              {CONTACT_EMAIL}
            </a>
          </div>

          <FooterColumn title={L.product}>
            <Link href="/pricing">{t.nav.pricing}</Link>
            <Link href="/compare">{L.compare}</Link>
            <Link href="/claude">{L.claude}</Link>
            {signedIn ? (
              <Link href="/my-communities">{t.nav.communities}</Link>
            ) : (
              <>
                <Link href="/register">{t.nav.register}</Link>
                <Link href="/login">{t.nav.login}</Link>
              </>
            )}
          </FooterColumn>
          <FooterColumn title={F.communities}>
            <Link href="/for/buildings">{L.buildings}</Link>
            <Link href="/for/clubs">{L.clubs}</Link>
            <Link href="/for/teams">{L.teams}</Link>
            <Link href="/for/associations">{L.associations}</Link>
          </FooterColumn>
          <FooterColumn title={F.legal}>
            <Link href="/how-anonymity-works">{L.anonymity}</Link>
            <Link href="/security">{L.security}</Link>
            <Link href="/terms">{L.terms}</Link>
            <Link href="/privacy">{L.privacy}</Link>
            <Link href="/refunds">{L.refunds}</Link>
            <CookieSettingsLink />
          </FooterColumn>
        </div>

        <p className="mt-16 border-t border-cream/80 pt-6 text-base leading-[21px]">
          © 2026 Community Vote. {F.rights}
        </p>
      </div>
    </footer>
  );
}

/** A heading in DM Sans 20, then links 16px apart that underline on hover. */
function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 text-base leading-[22px] [&_a]:w-fit [&_a]:underline-offset-4 [&_a:hover]:underline [&_button]:w-fit [&_button:hover]:underline [&_button]:underline-offset-4">
      <p className="mb-2 text-xl font-semibold leading-[22px]">{title}</p>
      {children}
    </div>
  );
}

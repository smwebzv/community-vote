import Link from "next/link";
import { PublicNav } from "@/components/nav";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { PRIMARY_CTA } from "@/components/landing/cta";
import { SiteFooter } from "@/components/landing/site-footer";
import {
  ClosingTicket,
  PAGE_LEAD,
  PAGE_TITLE,
  Section,
  StepList,
  TEXT_LINK,
  TICKET_CTA,
} from "@/components/landing/page-parts";
import { PAGE_SHELL } from "@/lib/layout";
import type { Audience } from "@/lib/audiences";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";

/**
 * A page for one audience (buildings, clubs, teams, associations), in the
 * landing page's look. Its hero visual is a ballot holding the questions
 * that audience really votes on.
 */
export async function AudiencePage({
  audience,
  signedIn = false,
}: {
  audience: Audience;
  signedIn?: boolean;
}) {
  const locale = await getRequestLocale();
  const t = getMessages(locale);
  const ui = t.ui;
  const ctaHref = signedIn ? "/my-communities" : "/register";
  const ctaLabel = signedIn ? t.landing.openCommunities : t.landing.createCommunity;
  const steps = audience.steps.map(
    ([title, body], index) => [`0${index + 1}`, title, body] as const,
  );

  return (
    <div className="min-h-screen">
      <PublicNav signedIn={signedIn} />

      <main className={`${PAGE_SHELL} overflow-x-clip`}>
        <section className="grid min-w-0 items-center gap-12 border-b border-slate-300 py-12 sm:py-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16 lg:py-20">
          <div className="flex min-w-0 flex-col items-start gap-6">
            <h1 className={PAGE_TITLE}>
              {audience.headline} {audience.accent}
            </h1>
            <p className={`max-w-[34rem] ${PAGE_LEAD}`}>{audience.intro}</p>
            <TrackedLink
              href={ctaHref}
              event="cta_click"
              eventParams={{ location: `audience_${audience.slug}` }}
              className={`mt-2 ${PRIMARY_CTA}`}
            >
              {ctaLabel}
            </TrackedLink>
            <p className="text-sm text-slate-500">{t.landing.freeStart}</p>
          </div>

          {/* The questions, printed on the ballot they would be voted on. */}
          <div className="rise-in min-w-0">
            <div className="ballot-wrap">
              <div className="ballot">
                <div className="ballot-stub">
                  <span className="ballot-caps !text-slate-700">{t.ballot.official}</span>
                  <span className="ballot-caps truncate">{audience.label}</span>
                </div>
                <div className="ballot-perforation" />
                <div className="px-5 pb-4 pt-7 sm:px-7 sm:pb-5">
                  <h2 className="ballot-caps border-b border-slate-200 pb-2 !text-slate-950">
                    {audience.questionsTitle}
                  </h2>
                  <ol className="divide-y divide-slate-200">
                    {audience.questions.map((question, index) => (
                      <li key={question} className="flex items-baseline gap-4 py-4">
                        <span className="w-4 shrink-0 font-mono text-xs tabular-nums text-slate-400">
                          {index + 1}
                        </span>
                        <span className="font-display text-[1.2rem] font-medium leading-snug tracking-[-0.01em] text-ink">
                          {question}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Section title={ui.howVoteRuns} ruled={false}>
          <StepList steps={steps} />
        </Section>

        <Section title={ui.peopleAsk}>
          <dl className="divide-y divide-slate-300">
            {audience.faq.map(([question, answer]) => (
              <div key={question} className="py-6 first:pt-1 last:pb-0">
                <dt className="text-[17px] font-semibold leading-snug text-ink">{question}</dt>
                <dd className="mt-2 max-w-xl text-[15px] leading-relaxed text-slate-600">
                  {answer}
                </dd>
              </div>
            ))}
          </dl>
        </Section>

        <ClosingTicket stub={t.ballot.official} title={ui.startNext} body={ui.startNextBody}>
          <TrackedLink
            href={ctaHref}
            event="cta_click"
            eventParams={{ location: `audience_${audience.slug}_footer` }}
            className={TICKET_CTA}
          >
            {ctaLabel}
          </TrackedLink>
          <p className="mt-4 text-center text-[15px]">
            <Link href="/pricing" className={TEXT_LINK}>
              {ui.seePricing}
            </Link>
          </p>
        </ClosingTicket>
      </main>

      <SiteFooter signedIn={signedIn} />
    </div>
  );
}

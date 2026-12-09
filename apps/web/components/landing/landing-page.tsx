"use client";

import Image from "next/image";
import Link from "next/link";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { useI18n } from "@/components/i18n/language-provider";
import { PublicNav } from "@/components/nav";
import { SiteFooter } from "@/components/landing/site-footer";
import {
  NEXT_BUTTON,
  NEXT_BUTTON_OUTLINE,
  NEXT_H2,
  NEXT_H3,
  NEXT_LEAD,
  NEXT_SECTION,
  NEXT_SHELL,
} from "@/components/landing/styles";
import { landingCopy } from "@/lib/i18n/landing";
import { fill } from "@/lib/i18n/ui";
import { CONTACT_EMAIL } from "@/lib/site";

/*
  The home page, built from the Figma design: cream paper, cocoa bands, one
  wine accent (tokens in globals.css). Desktop follows the Figma frame; phone
  and tablet stack the same sections. Facts (plans, prices, questions) come
  from the same copy as the pricing page, so the two never disagree.
*/
export function LandingPage({ signedIn = false }: { signedIn?: boolean }) {
  const { t, locale } = useI18n();
  const L = t.landing;
  const C = landingCopy(locale);
  const ctaHref = signedIn ? "/my-communities" : "/register";

  return (
    <div className="min-h-screen bg-cream font-body text-cocoa">
      <PublicNav signedIn={signedIn} />

      <main className="overflow-x-clip">
        {/* Hero: the pitch on the left, the neighbours voting on the right. */}
        <section>
          <div
            className={`${NEXT_SHELL} grid items-center gap-10 py-12 sm:py-16 lg:min-h-[620px] lg:grid-cols-2 lg:gap-6 lg:py-[96px]`}
          >
            <div className="flex flex-col items-start">
              <h1 className="max-w-[552px] text-balance font-heading text-[2.5rem] font-semibold leading-[1.15] text-espresso sm:text-[3.25rem] lg:text-[56px] lg:leading-[64px]">
                {C.hero.title}
              </h1>
              <p className={`mt-3 max-w-[456px] ${NEXT_LEAD}`}>{C.hero.lead}</p>
              <TrackedLink
                href={ctaHref}
                event="cta_click"
                eventParams={{ location: "hero" }}
                className={`mt-10 w-full sm:w-auto sm:min-w-[264px] lg:mt-16 ${NEXT_BUTTON}`}
              >
                {signedIn ? L.openCommunities : C.hero.cta}
              </TrackedLink>
            </div>
            <Image
              src="/landing/hero-community.webp"
              alt=""
              width={1104}
              height={846}
              priority
              sizes="(min-width: 1024px) 552px, (min-width: 640px) 552px, 100vw"
              className="mx-auto h-auto w-full max-w-[552px] lg:mr-0"
            />
          </div>
        </section>

        {/* What every vote guarantees: three coloured cards. */}
        <section className={NEXT_SECTION}>
          <div className={NEXT_SHELL}>
            <div className="mx-auto max-w-[552px] text-center">
              <h2 className={NEXT_H2}>{C.why.title}</h2>
              <p className={`mt-3 ${NEXT_LEAD}`}>{C.why.lead}</p>
            </div>
            <ul className="mx-auto mt-12 grid max-w-[400px] gap-6 sm:max-w-none lg:mt-24 lg:grid-cols-3">
              {C.why.cards.map((card, i) => (
                <WhyCard key={card.title} {...card} tone={WHY_TONES[i]} />
              ))}
            </ul>
          </div>
        </section>

        {/* How a vote runs: three numbered steps on one wine rule. */}
        <section className={NEXT_SECTION}>
          <div className={NEXT_SHELL}>
            <h2 className={`max-w-[648px] ${NEXT_H2}`}>{C.how.title}</h2>
            <p className={`mt-3 ${NEXT_LEAD}`}>{L.howBody}</p>
            <ol className="relative mt-14 grid gap-12 md:grid-cols-3 md:gap-6 lg:mt-24">
              {/* From tablet up the rule runs on, under all three numbers. */}
              <span aria-hidden className="absolute inset-x-0 top-[72px] hidden h-0.5 bg-wine md:block lg:top-[108px]" />
              {C.how.steps.map((step, i) => (
                <li key={step.title} className="relative">
                  {/* The figure is cut by the rule: only its top shows. */}
                  <div
                    aria-hidden
                    className="h-[72px] overflow-hidden border-b-2 border-wine md:border-b-0 lg:h-[108px]"
                  >
                    <span className="block font-heading text-[134px] font-semibold leading-[88px] text-wine lg:text-[200px] lg:leading-[132px]">
                      {`0${i + 1}`}
                    </span>
                  </div>
                  {i < C.how.steps.length - 1 ? (
                    <Image
                      src="/landing/step-arrow.png"
                      alt=""
                      width={48}
                      height={48}
                      className="absolute left-[70.5%] top-[49px] hidden size-12 md:block lg:top-[85px]"
                    />
                  ) : null}
                  <h3 className={`mt-8 md:mt-7 lg:mt-10 ${NEXT_H3}`}>{step.title}</h3>
                  <p className={`mt-3 max-w-[360px] ${NEXT_LEAD}`}>{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Pricing: three plans in a row, the pay-per-vote option, then a
            way to talk to us for anything bigger. */}
        <section id="pricing" className={`scroll-mt-4 ${NEXT_SECTION}`}>
          <div className={NEXT_SHELL}>
            <h2 className={`max-w-[587px] [text-wrap:wrap] ${NEXT_H2}`}>
              {L.pricingTitle} {L.pricingAccent}
            </h2>
            <p className={`mt-3 ${NEXT_LEAD}`}>{L.pricingBody}</p>

            <div className="mt-14 grid gap-6 lg:mt-24 lg:grid-cols-3">
              <PlanCard
                name="Free"
                price="$0"
                cadence={C.pricing.perMonth}
                features={t.ui.freeFeat}
                cta={{ href: ctaHref, label: C.pricing.startFree }}
              />
              <PlanCard
                name="Pro"
                price="$25"
                cadence={C.pricing.perMonth}
                features={t.ui.proFeat}
                cta={{ href: "/pricing", label: fill(C.pricing.choose, { plan: "Pro" }) }}
                popular={L.popular}
              />
              <PlanCard
                name="Business"
                price="$59"
                cadence={C.pricing.perMonth}
                features={t.ui.businessFeat}
                cta={{ href: "/pricing", label: fill(C.pricing.choose, { plan: "Business" }) }}
              />
            </div>

            {/* No subscription: one vote, paid once. */}
            <div className="mt-6 grid gap-6 rounded-[10px] border border-wine bg-cream-card p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,456px)] lg:items-center lg:gap-12 lg:p-9">
              <div>
                <h3 className={NEXT_H3}>{t.ui.pricingPerVoteTitle}</h3>
                <p className={`mt-3 max-w-[520px] ${NEXT_LEAD}`}>{t.ui.pricingPerVoteBody}</p>
              </div>
              <ul className="divide-y divide-wine/20 rounded-[10px] border border-wine/40 bg-white">
                {PER_VOTE.map(({ voters, price }) => (
                  <li key={voters} className="flex items-center justify-between gap-4 px-5 py-4">
                    <span className="flex items-center gap-2 text-base leading-[22px]">
                      <Image src="/landing/check.png" alt="" width={24} height={24} className="size-6 shrink-0" />
                      {fill(t.ui.pricingPerVoteLine, { n: voters })}
                    </span>
                    <span className="font-heading text-[28px] font-semibold leading-8 tabular-nums text-espresso">
                      {price}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Anything bigger, or a question first: write to us. */}
            <div
              id="contact"
              className="mt-6 flex scroll-mt-4 flex-col gap-6 rounded-[10px] bg-cocoa p-6 text-cream sm:p-8 md:flex-row md:items-center md:justify-between lg:p-9"
            >
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.08em] text-cream/70">
                  {C.pricing.contactKicker}
                </p>
                <h3 className="mt-2 font-heading text-[1.5rem] font-semibold leading-[1.2] text-cream sm:text-[28px] sm:leading-8">
                  {C.pricing.contactTitle}
                </h3>
                <p className="mt-2 max-w-[560px] text-base leading-[22px] text-cream/85">
                  {C.pricing.contactBody}
                </p>
              </div>
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t.billing.contactSubject)}`}
                className="inline-flex min-h-14 shrink-0 items-center justify-center rounded-[10px] bg-cream px-8 py-4 text-base font-semibold leading-6 text-wine transition-colors hover:bg-white md:w-[264px]"
              >
                {t.billing.contactUs}
              </a>
            </div>
          </div>
        </section>

        {/* Who it is for: the picture on the left, four ways in on the right. */}
        <section id="about" className={`scroll-mt-4 ${NEXT_SECTION}`}>
          <div className={`${NEXT_SHELL} grid gap-y-10 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-6 lg:gap-y-0`}>
            <div className="lg:col-start-2">
              <h2 className={NEXT_H2}>{C.about.title}</h2>
              <p className={`mt-3 ${NEXT_LEAD}`}>{C.about.lead}</p>
            </div>
            <Image
              src="/landing/about-communities.webp"
              alt=""
              width={1104}
              height={1216}
              sizes="(min-width: 640px) 552px, 100vw"
              className="mx-auto h-auto w-full max-w-[552px] rounded-[10px] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mx-0"
            />
            <ul className="flex flex-col gap-6 sm:gap-8 lg:col-start-2 lg:mt-16">
              {C.about.items.map((item, i) => (
                <li key={item.title}>
                  <Link href={AUDIENCES[i].href} className="group flex items-center gap-4 sm:gap-6">
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-full border border-espresso sm:size-[72px]">
                      <Image
                        src={AUDIENCES[i].icon}
                        alt=""
                        width={34}
                        height={34}
                        className="size-7 sm:size-[34px]"
                      />
                    </span>
                    <span className="min-w-0">
                      <span className={`block underline-offset-4 transition-colors group-hover:text-wine group-hover:underline ${NEXT_H3}`}>
                        {item.title}
                      </span>
                      <span className={`mt-2 block ${NEXT_LEAD}`}>{item.body}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Questions. Native <details>: no JavaScript, and the answers stay in
            the HTML for search engines even while collapsed. */}
        <section className={NEXT_SECTION}>
          <div className={`${NEXT_SHELL} grid gap-10 lg:grid-cols-[456px_minmax(0,648px)] lg:justify-between lg:gap-6`}>
            <div>
              <h2 className={NEXT_H2}>{C.faq.title}</h2>
              <p className={`mt-3 ${NEXT_LEAD}`}>{C.faq.lead}</p>
              <Image
                src="/landing/faq-question.webp"
                alt=""
                width={912}
                height={880}
                sizes="456px"
                className="mt-24 hidden h-auto w-[456px] rounded-[10px] lg:block"
              />
            </div>
            <div className="border-b border-espresso/50">
              {L.faq.map(([question, answer], i) => (
                <details
                  key={question}
                  open={i === 0}
                  className="group border-t border-espresso/50 first:border-t-0"
                >
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 group-first:pt-0 marker:hidden [&::-webkit-details-marker]:hidden">
                    <span className="font-heading text-[1.25rem] font-semibold leading-[1.35] text-espresso sm:text-[28px] sm:leading-9">
                      {question}
                    </span>
                    <span aria-hidden className="mt-1.5 flex size-5 shrink-0 items-center justify-center sm:mt-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/landing/faq-plus.svg" alt="" width={20} height={20} className="size-5 group-open:hidden" />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/landing/faq-minus.svg" alt="" width={20} height={2} className="hidden h-0.5 w-5 group-open:block" />
                    </span>
                  </summary>
                  <p className={`-mt-3 max-w-[456px] pb-6 ${NEXT_LEAD}`}>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* The last word: start, with the finished result beside it. */}
        <section className={NEXT_SECTION}>
          <div className={`${NEXT_SHELL} grid items-center gap-10 lg:grid-cols-2 lg:gap-6`}>
            <div className="flex flex-col items-start">
              <h2 className={`max-w-[552px] ${NEXT_H2}`}>{C.closing.title}</h2>
              <p className={`mt-3 max-w-[456px] ${NEXT_LEAD}`}>{C.closing.body}</p>
              <TrackedLink
                href={ctaHref}
                event="cta_click"
                eventParams={{ location: "footer_cta" }}
                className={`mt-10 w-full sm:w-auto sm:min-w-[360px] lg:mt-16 ${NEXT_BUTTON}`}
              >
                {signedIn ? L.openCommunities : C.closing.cta}
              </TrackedLink>
            </div>
            <div className="relative mx-auto aspect-[552/312] w-full max-w-[552px] overflow-hidden rounded-[10px] lg:mr-0">
              <Image
                src="/landing/closing-result.webp"
                alt=""
                fill
                sizes="(min-width: 640px) 552px, 100vw"
                className="object-cover object-[50%_75%]"
              />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter signedIn={signedIn} />
    </div>
  );
}

const PER_VOTE = [
  { voters: "50", price: "$19" },
  { voters: "250", price: "$49" },
];

const AUDIENCES = [
  { href: "/for/buildings", icon: "/landing/audience-buildings.png" },
  { href: "/for/clubs", icon: "/landing/audience-clubs.png" },
  { href: "/for/teams", icon: "/landing/audience-teams.png" },
  { href: "/for/associations", icon: "/landing/audience-associations.png" },
];

type Tone = { card: string; image: string; wave: string };

const WHY_TONES: Tone[] = [
  {
    card: "from-peach-from to-peach-to shadow-[0_12px_24px_rgb(201_123_64/0.2)]",
    image: "/landing/why-ballot-box.webp",
    wave: "/landing/wave-peach.svg",
  },
  {
    card: "from-rose-from to-rose-to shadow-[0_12px_24px_rgb(185_81_96/0.2)]",
    image: "/landing/why-sealed-envelope.webp",
    wave: "/landing/wave-rose.svg",
  },
  {
    card: "from-butter-from to-butter-to shadow-[0_12px_24px_rgb(198_154_53/0.2)]",
    image: "/landing/why-results.webp",
    wave: "/landing/wave-butter.svg",
  },
];

/** A guarantee: its picture, title and line on a gradient, a wave at the foot. */
function WhyCard({ title, body, tone }: { title: string; body: string; tone: Tone }) {
  return (
    <li
      className={`relative flex flex-col items-center overflow-hidden rounded-[10px] border-2 border-white bg-linear-to-b px-6 pb-[104px] pt-9 text-center sm:flex-row sm:gap-8 sm:px-10 sm:pb-[84px] sm:pt-10 sm:text-left lg:min-h-[472px] lg:flex-col lg:gap-0 lg:px-8 lg:pb-[120px] lg:pt-[46px] lg:text-center ${tone.card}`}
    >
      <Image
        src={tone.image}
        alt=""
        width={192}
        height={168}
        className="h-[168px] w-[192px] shrink-0 object-cover sm:h-[140px] sm:w-[160px] lg:h-[168px] lg:w-[192px]"
      />
      <div className="relative z-10">
        <h3 className={`mt-12 sm:mt-0 lg:mt-12 ${NEXT_H3}`}>{title}</h3>
        <p className={`mt-3 max-w-[296px] sm:max-w-[420px] lg:max-w-[296px] ${NEXT_LEAD}`}>{body}</p>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={tone.wave} alt="" width={360} height={92} className="absolute -bottom-4 left-0 h-[92px] w-full" />
    </li>
  );
}

/** A plan: name, price, the wine rule, its features, then its button. */
function PlanCard({
  name,
  price,
  cadence,
  features,
  cta,
  popular,
}: {
  name: string;
  price: string;
  cadence: string;
  features: string[];
  cta: { href: string; label: string };
  popular?: string;
}) {
  return (
    <div
      className={`relative flex flex-col rounded-[10px] border border-wine p-6 sm:p-8 lg:p-9 ${
        popular ? "bg-white" : "bg-cream-card"
      }`}
    >
      {popular ? (
        <span className="absolute -top-[13px] left-1/2 -translate-x-1/2 rounded-[10px] bg-wine px-[18px] py-px text-base font-semibold leading-6 text-white">
          {popular}
        </span>
      ) : null}
      <h3 className={NEXT_H3}>{name}</h3>
      <p className="mt-2 flex flex-wrap items-baseline gap-x-2 border-b border-wine pb-2">
        <span className="font-heading text-[44px] font-semibold leading-[52px] text-espresso">{price}</span>
        <span className="text-base leading-[22px] text-cocoa">{cadence}</span>
      </p>
      <ul className="mt-5 mb-10 grid gap-3 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-1">
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-base leading-[22px]">
            <Image src="/landing/check.png" alt="" width={24} height={24} className="size-6 shrink-0" />
            <span className="pt-px">{feature}</span>
          </li>
        ))}
      </ul>
      <Link href={cta.href} className={`mt-auto w-full ${popular ? NEXT_BUTTON : NEXT_BUTTON_OUTLINE}`}>
        {cta.label}
      </Link>
    </div>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";
import { PublicNav } from "@/components/nav";
import { CookieSettingsLink } from "@/components/analytics/cookie-consent";
import { PAGE_SHELL } from "@/lib/layout";
import { CONTACT_EMAIL, LEGAL_UPDATED } from "@/lib/site";
import type { LegalDoc } from "@/lib/i18n/legal";
import { fill } from "@/lib/i18n/ui";
import { getMessages } from "@/lib/i18n/messages";
import type { Locale } from "@/lib/i18n/config";

function BoldText({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? <strong key={i}>{part}</strong> : part,
      )}
    </>
  );
}

export function LegalPage({
  title,
  intro,
  locale,
  children,
}: {
  title: string;
  intro: string;
  locale: Locale;
  children: ReactNode;
}) {
  const t = getMessages(locale);
  return (
    <>
      <PublicNav />
      <main className={`${PAGE_SHELL} py-10 sm:py-14`}>
        <article className="mx-auto max-w-2xl">
          <p className="eyebrow">{t.ui.legalEyebrow}</p>
          <h1 className="mt-2 font-display text-4xl font-medium leading-[1.05] tracking-[-0.025em] text-slate-950 sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 text-sm text-slate-500">
            {fill(t.ui.lastUpdated, { date: LEGAL_UPDATED })}
          </p>
          <p className="mt-6 text-[17px] leading-relaxed text-slate-700">
            {intro}
          </p>
          <div className="mt-8 space-y-8">{children}</div>

          <p className="mt-12 border-t border-slate-200 pt-6 text-sm text-slate-600">
            {t.ui.questionsWrite}{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="font-semibold text-accent hover:underline"
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
          <nav className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
            <Link href="/terms" className="hover:text-slate-950">{t.landing.terms}</Link>
            <Link href="/privacy" className="hover:text-slate-950">{t.landing.privacy}</Link>
            <Link href="/refunds" className="hover:text-slate-950">{t.landing.refunds}</Link>
            <CookieSettingsLink className="hover:text-slate-950" />
          </nav>
        </article>
      </main>
    </>
  );
}

export function LegalDocument({
  doc,
  locale,
}: {
  doc: LegalDoc;
  locale: Locale;
}) {
  return (
    <LegalPage title={doc.title} intro={doc.intro} locale={locale}>
      {doc.sections.map((section) => (
        <Section key={section.title} title={section.title}>
          {section.paragraphs?.map((p) => (
            <p key={p}>
              <BoldText text={p} />
            </p>
          ))}
          {section.lead ? <p>{section.lead}</p> : null}
          {section.list ? (
            <List items={section.list.map((item) => <BoldText key={item} text={item} />)} />
          ) : null}
          {section.after?.map((p) => (
            <p key={p}>
              <BoldText text={p} />
            </p>
          ))}
        </Section>
      ))}
    </LegalPage>
  );
}

export function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="font-display text-2xl font-medium tracking-tight text-slate-950">
        {title}
      </h2>
      <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-slate-700">
        {children}
      </div>
    </section>
  );
}

export function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5 marker:text-slate-400">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

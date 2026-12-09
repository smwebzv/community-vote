import Link from "next/link";
import { PublicNav } from "@/components/nav";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { PAGE_SHELL } from "@/lib/layout";
import { List, Section } from "@/components/legal/legal-page";
import type { GuideDoc } from "@/lib/i18n/guides";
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

export function GuidePage({
  doc,
  locale,
  signedIn = false,
}: {
  doc: GuideDoc;
  locale: Locale;
  signedIn?: boolean;
}) {
  const t = getMessages(locale);
  const L = t.landing;
  return (
    <>
      <PublicNav signedIn={signedIn} />
      <main className={`${PAGE_SHELL} py-10 sm:py-14`}>
        <article className="mx-auto max-w-2xl">
          <p className="eyebrow">{doc.eyebrow}</p>
          <h1 className="mt-2 font-display text-4xl font-medium leading-[1.05] tracking-[-0.025em] text-slate-950 sm:text-5xl">
            {doc.title}
          </h1>
          <p className="mt-6 text-[17px] leading-relaxed text-slate-700">
            {doc.intro}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <TrackedLink
              href={signedIn ? "/my-communities" : "/register"}
              event="cta_click"
              eventParams={{ location: "guide" }}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-accent px-5 text-sm font-semibold text-cream hover:bg-wine-deep"
            >
              {signedIn ? L.openCommunities : L.createCommunity}
            </TrackedLink>
            <Link
              href="/sample-record"
              className="inline-flex h-11 items-center justify-center px-2 text-sm font-semibold text-accent hover:underline"
            >
              {L.sampleRecord}
            </Link>
          </div>
          <div className="mt-10 space-y-8">
            {doc.sections.map((section) => (
              <Section key={section.title} title={section.title}>
                {section.paragraphs?.map((p) => (
                  <p key={p}>
                    <BoldText text={p} />
                  </p>
                ))}
                {section.lead ? <p>{section.lead}</p> : null}
                {section.list ? (
                  <List
                    items={section.list.map((item) => (
                      <BoldText key={item} text={item} />
                    ))}
                  />
                ) : null}
                {section.after?.map((p) => (
                  <p key={p}>
                    <BoldText text={p} />
                  </p>
                ))}
              </Section>
            ))}
          </div>
          <nav className="mt-12 flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-200 pt-6 text-sm text-slate-500">
            <Link href="/compare" className="hover:text-slate-950">
              {L.compare}
            </Link>
            <Link href="/how-anonymity-works" className="hover:text-slate-950">
              {L.anonymity}
            </Link>
            <Link href="/security" className="hover:text-slate-950">
              {L.security}
            </Link>
            <Link href="/privacy" className="hover:text-slate-950">
              {L.privacy}
            </Link>
          </nav>
        </article>
      </main>
    </>
  );
}

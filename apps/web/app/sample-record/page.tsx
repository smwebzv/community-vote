import type { Metadata } from "next";
import { cookies } from "next/headers";
import { PublicNav } from "@/components/nav";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { ElectionRecordDocument } from "@/components/results/election-record";
import { PrintButton } from "@/components/results/print-button";
import { getRequestLocale } from "@/lib/i18n/locale";
import { getMessages } from "@/lib/i18n/messages";
import { recordCopy } from "@/lib/i18n/record";
import { PAGE_SHELL } from "@/lib/layout";
import { sampleRecord } from "@/lib/sample-record";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const copy = recordCopy(await getRequestLocale());
  return pageMetadata({
    title: copy.sampleTitle,
    description: copy.sampleDesc,
    path: "/sample-record",
  });
}

export default async function SampleRecordPage() {
  const locale = await getRequestLocale();
  const copy = recordCopy(locale);
  const L = getMessages(locale).landing;
  const signedIn = Boolean((await cookies()).get("access_token")?.value);

  return (
    <>
      <div className="no-print">
        <PublicNav signedIn={signedIn} />
      </div>
      <main className={`${PAGE_SHELL} py-10 sm:py-14 print:max-w-none print:p-0`}>
        <div className="no-print mx-auto mb-8 max-w-3xl">
          <h1 className="font-display text-3xl font-medium tracking-tight text-slate-950 sm:text-4xl">
            {copy.sampleTitle}
          </h1>
          <p className="mt-3 text-[17px] leading-relaxed text-slate-700">
            {copy.sampleLead}
          </p>
          <p className="mt-2 text-sm text-slate-500">{copy.sampleNote}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <TrackedLink
              href={signedIn ? "/my-communities" : "/register"}
              event="cta_click"
              eventParams={{ location: "sample_record" }}
              className="inline-flex h-10 items-center justify-center rounded-xl bg-accent px-5 text-sm font-semibold text-white hover:brightness-110"
            >
              {signedIn ? L.openCommunities : L.createCommunity}
            </TrackedLink>
            <PrintButton label={copy.print} />
          </div>
        </div>
        <ElectionRecordDocument
          record={sampleRecord(locale)}
          copy={copy}
          locale={locale}
          siteUrl={SITE_URL}
          sample
        />
      </main>
    </>
  );
}

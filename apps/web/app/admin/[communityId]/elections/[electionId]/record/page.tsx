import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ElectionRecordDocument } from "@/components/results/election-record";
import { PrintButton } from "@/components/results/print-button";
import { apiFetch } from "@/lib/api";
import { apiPath, isSafeId } from "@/lib/api-path";
import { getRequestLocale } from "@/lib/i18n/locale";
import { recordCopy } from "@/lib/i18n/record";
import { PAGE_SHELL } from "@/lib/layout";
import { SITE_URL } from "@/lib/site";
import type { ElectionRecord } from "@/lib/types";

export default async function ElectionRecordPage({
  params,
}: {
  params: Promise<{ electionId: string; communityId: string }>;
}) {
  const { electionId, communityId } = await params;
  if (!isSafeId(electionId)) notFound();
  const locale = await getRequestLocale();
  const copy = recordCopy(locale);

  const res = await apiFetch(
    apiPath`/admin/communities/${communityId}/elections/${electionId}/record`,
  );
  if (res.status === 404) notFound();
  const record: ElectionRecord | null = res.ok
    ? await res.json().catch(() => null)
    : null;
  const notice =
    res.status === 409 ? copy.notClosed : record ? null : copy.loadFailed;

  return (
    <main className={`${PAGE_SHELL} py-8 print:max-w-none print:p-0`}>
      <div className="no-print mx-auto mb-6 flex max-w-3xl flex-wrap items-center justify-between gap-3">
        <Link
          href={`/admin/${communityId}/elections/${electionId}/results`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-950"
        >
          <ArrowLeft aria-hidden className="h-4 w-4" />
          {copy.back}
        </Link>
        {record ? <PrintButton label={copy.print} /> : null}
      </div>

      {notice || !record ? (
        <p
          role="alert"
          className="mx-auto max-w-3xl rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          {notice}
        </p>
      ) : (
        <ElectionRecordDocument
          record={record}
          copy={copy}
          locale={locale}
          siteUrl={SITE_URL}
        />
      )}
    </main>
  );
}

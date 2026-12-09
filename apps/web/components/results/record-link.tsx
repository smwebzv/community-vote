"use client";

import Link from "next/link";
import { FileText } from "lucide-react";
import { useI18n } from "@/components/i18n/language-provider";
import { recordCopy } from "@/lib/i18n/record";

/** Opens the printable record of a closed vote. */
export function RecordLink({
  communityId,
  electionId,
}: {
  communityId: string;
  electionId: string;
}) {
  const { locale } = useI18n();
  return (
    <Link
      href={`/admin/${communityId}/elections/${electionId}/record`}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition hover:border-slate-950 sm:w-auto"
    >
      <FileText aria-hidden className="h-4 w-4" />
      {recordCopy(locale).open}
    </Link>
  );
}

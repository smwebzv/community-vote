import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal/legal-page";
import { pageMetadata } from "@/lib/seo";
import { legalDoc } from "@/lib/i18n/legal";
import { getRequestLocale } from "@/lib/i18n/locale";

export async function generateMetadata(): Promise<Metadata> {
  const doc = legalDoc("refunds", await getRequestLocale());
  return pageMetadata({
    title: doc.metaTitle,
    description: doc.metaDesc,
    path: "/refunds",
  });
}

export default async function RefundsPage() {
  const locale = await getRequestLocale();
  return <LegalDocument doc={legalDoc("refunds", locale)} locale={locale} />;
}

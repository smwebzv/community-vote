import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal/legal-page";
import { pageMetadata } from "@/lib/seo";
import { legalDoc } from "@/lib/i18n/legal";
import { getRequestLocale } from "@/lib/i18n/locale";

export async function generateMetadata(): Promise<Metadata> {
  const doc = legalDoc("terms", await getRequestLocale());
  return pageMetadata({
    title: doc.metaTitle,
    description: doc.metaDesc,
    path: "/terms",
  });
}

export default async function TermsPage() {
  const locale = await getRequestLocale();
  return <LegalDocument doc={legalDoc("terms", locale)} locale={locale} />;
}

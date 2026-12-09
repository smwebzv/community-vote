import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal/legal-page";
import { pageMetadata } from "@/lib/seo";
import { legalDoc } from "@/lib/i18n/legal";
import { getRequestLocale } from "@/lib/i18n/locale";

export async function generateMetadata(): Promise<Metadata> {
  const doc = legalDoc("privacy", await getRequestLocale());
  return pageMetadata({
    title: doc.metaTitle,
    description: doc.metaDesc,
    path: "/privacy",
  });
}

export default async function PrivacyPage() {
  const locale = await getRequestLocale();
  return <LegalDocument doc={legalDoc("privacy", locale)} locale={locale} />;
}

import type { Metadata } from "next";
import { cookies } from "next/headers";
import { GuidePage } from "@/components/content/guide-page";
import { guideDoc } from "@/lib/i18n/guides";
import { getRequestLocale } from "@/lib/i18n/locale";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const doc = guideDoc("anonymity", await getRequestLocale());
  return pageMetadata({
    title: doc.metaTitle,
    description: doc.metaDesc,
    path: "/how-anonymity-works",
  });
}

export default async function AnonymityPage() {
  const locale = await getRequestLocale();
  const signedIn = Boolean((await cookies()).get("access_token")?.value);
  return (
    <GuidePage
      doc={guideDoc("anonymity", locale)}
      locale={locale}
      signedIn={signedIn}
    />
  );
}

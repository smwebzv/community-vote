import type { Metadata } from "next";
import { cookies } from "next/headers";
import { GuidePage } from "@/components/content/guide-page";
import { guideDoc } from "@/lib/i18n/guides";
import { getRequestLocale } from "@/lib/i18n/locale";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const doc = guideDoc("security", await getRequestLocale());
  return pageMetadata({
    title: doc.metaTitle,
    description: doc.metaDesc,
    path: "/security",
  });
}

export default async function SecurityPage() {
  const locale = await getRequestLocale();
  const signedIn = Boolean((await cookies()).get("access_token")?.value);
  return (
    <GuidePage
      doc={guideDoc("security", locale)}
      locale={locale}
      signedIn={signedIn}
    />
  );
}

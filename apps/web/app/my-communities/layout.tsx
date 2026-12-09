import type { Metadata } from "next";
import { getRequestLocale } from "@/lib/i18n/locale";
import { getMessages } from "@/lib/i18n/messages";
import { noIndex } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = getMessages(await getRequestLocale()).my;
  return {
    ...noIndex,
    title: t.title,
  };
}

export default function MyCommunitiesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

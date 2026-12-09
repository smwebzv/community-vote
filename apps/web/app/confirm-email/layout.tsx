import type { Metadata } from "next";
import { noIndex } from "@/lib/seo";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";

// The token in the URL is a credential: keep it out of search engines and
// never leak it through the Referer header.
export async function generateMetadata(): Promise<Metadata> {
  const ui = getMessages(await getRequestLocale()).ui;
  return { ...noIndex, title: ui.confirmEyebrow, referrer: "no-referrer" };
}

export default function ConfirmEmailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

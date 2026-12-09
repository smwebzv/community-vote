import type { Metadata } from "next";
import { noIndex } from "@/lib/seo";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";

export async function generateMetadata(): Promise<Metadata> {
  const ui = getMessages(await getRequestLocale()).ui;
  return { ...noIndex, title: ui.forgotEyebrow };
}

export default function ForgotPasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

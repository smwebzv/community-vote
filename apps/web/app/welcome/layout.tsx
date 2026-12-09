import type { Metadata } from "next";
import { AppNav } from "@/components/nav";
import { noIndex } from "@/lib/seo";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";

export async function generateMetadata(): Promise<Metadata> {
  const ui = getMessages(await getRequestLocale()).ui;
  return { ...noIndex, title: ui.welcomePageTitle };
}

export default function WelcomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-100">
      <AppNav />
      {children}
    </div>
  );
}

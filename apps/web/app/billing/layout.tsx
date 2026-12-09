import type { Metadata } from "next";
import { AppNav } from "@/components/nav";
import { getRequestLocale } from "@/lib/i18n/locale";
import { getMessages } from "@/lib/i18n/messages";
import { noIndex } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = getMessages(await getRequestLocale()).billing;
  return {
    ...noIndex,
    title: t.title,
  };
}

export default function BillingLayout({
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

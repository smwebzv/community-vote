import type { Metadata } from "next";
import { AppNav } from "@/components/nav";
import { accountCopy } from "@/lib/i18n/account";
import { getRequestLocale } from "@/lib/i18n/locale";
import { noIndex } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return { ...noIndex, title: accountCopy(await getRequestLocale()).title };
}

export default function AccountLayout({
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

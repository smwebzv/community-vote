import type { Metadata } from "next";
import Link from "next/link";
import { PublicNav } from "@/components/nav";
import { accountCopy } from "@/lib/i18n/account";
import { getRequestLocale } from "@/lib/i18n/locale";
import { PAGE_SHELL } from "@/lib/layout";
import { noIndex } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return {
    ...noIndex,
    title: accountCopy(await getRequestLocale()).deletedTitle,
  };
}

export default async function AccountDeletedPage() {
  const copy = accountCopy(await getRequestLocale());
  return (
    <>
      <PublicNav />
      <main className={`${PAGE_SHELL} py-16 sm:py-24`}>
        <div className="mx-auto max-w-lg text-center">
          <h1 className="font-display text-3xl font-medium tracking-tight text-slate-950 sm:text-4xl">
            {copy.deletedTitle}
          </h1>
          <p className="mt-4 text-[17px] leading-relaxed text-slate-600">
            {copy.deletedBody}
          </p>
          <Link
            href="/"
            className="mt-8 inline-flex h-11 items-center justify-center rounded-xl bg-accent px-5 text-sm font-semibold text-cream hover:bg-wine-deep"
          >
            {copy.home}
          </Link>
        </div>
      </main>
    </>
  );
}

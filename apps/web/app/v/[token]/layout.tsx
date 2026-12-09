import type { Metadata } from "next";
import { BrandLogo } from "@/components/brand-logo";
import { PAGE_SHELL } from "@/lib/layout";
import { noIndex } from "@/lib/seo";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";

// The token in the URL is a credential: keep it out of search engines and
// never leak it through the Referer header.
export async function generateMetadata(): Promise<Metadata> {
  const ui = getMessages(await getRequestLocale()).ui;
  return { ...noIndex, title: ui.yourBallot, referrer: "no-referrer" };
}

export default async function VoteLinkLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ui = getMessages(await getRequestLocale()).ui;
  return (
    <>
      <header className="border-b border-slate-200 bg-paper/85 backdrop-blur-md">
        <div className={`${PAGE_SHELL} flex h-16 items-center gap-2.5`}>
          <BrandLogo size={34} alt="" />
          <span className="font-display text-lg font-semibold tracking-tight">
            Community Vote
          </span>
        </div>
      </header>
      <main className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-12">
        {children}
      </main>
      <footer className="mx-auto w-full max-w-2xl px-4 pb-10 text-center text-xs text-slate-500">
        {ui.poweredBy}{" "}
        <a
          href="https://communityvote.app/?utm_source=ballot&utm_medium=product&utm_campaign=powered_by"
          target="_blank"
          rel="noopener"
          className="font-semibold text-slate-700 underline-offset-2 hover:text-slate-950 hover:underline"
        >
          Community Vote
        </a>
      </footer>
    </>
  );
}

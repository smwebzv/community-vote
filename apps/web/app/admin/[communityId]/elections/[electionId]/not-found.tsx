import Link from "next/link";
import { Card } from "@/components/ui";
import { PAGE_SHELL } from "@/lib/layout";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";

export default async function ElectionNotFound() {
  const t = getMessages(await getRequestLocale());
  const ui = t.ui;
  return (
    <>
      <main className={`${PAGE_SHELL} py-16`}>
        <div className="max-w-xl">
        <Card className="text-center">
          <h1 className="font-display text-2xl font-medium tracking-tight">{ui.electionNotFound}</h1>
          <p className="mt-2 text-slate-600">
            {ui.electionNotFoundBody}
          </p>
          <Link
            href="/my-communities"
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-cream transition-colors hover:bg-wine-deep"
          >
            {t.my.title}
          </Link>
        </Card>
        </div>
      </main>
    </>
  );
}

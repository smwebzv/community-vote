import Link from "next/link";
import { DeleteAccountForm } from "@/components/account/delete-account-form";
import { DownloadDataButton } from "@/components/account/download-data-button";
import { Card } from "@/components/ui";
import { accountCopy } from "@/lib/i18n/account";
import { getRequestLocale } from "@/lib/i18n/locale";
import { getMessages } from "@/lib/i18n/messages";
import { PAGE_SHELL } from "@/lib/layout";
import { getSession } from "@/lib/server/admin-data";

export default async function AccountPage() {
  const locale = await getRequestLocale();
  const copy = accountCopy(locale);
  const t = getMessages(locale);
  const { user } = await getSession();

  return (
    <main className={`${PAGE_SHELL} py-8`}>
      <nav className="text-sm text-slate-400">
        <Link href="/my-communities" className="hover:text-slate-700">
          {t.my.title}
        </Link>
        <span className="mx-1.5">/</span>
        <span>{copy.eyebrow}</span>
      </nav>
      <h1 className="mt-3 font-display text-3xl font-medium tracking-tight text-slate-950 sm:text-4xl">
        {copy.title}
      </h1>
      <p className="mt-2 text-slate-500">{copy.lead}</p>

      <div className="mt-8 grid max-w-3xl gap-6">
        <Card>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="eyebrow">{copy.name}</dt>
              <dd className="mt-1 font-semibold text-slate-950">
                {user?.name || "—"}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="eyebrow">{copy.email}</dt>
              <dd className="mt-1 truncate font-semibold text-slate-950">
                {user?.email || "—"}
              </dd>
            </div>
          </dl>
        </Card>

        <Card>
          <h2 className="font-display text-xl font-medium tracking-tight">
            {copy.dataTitle}
          </h2>
          <p className="mt-2 mb-5 text-sm leading-relaxed text-slate-600">
            {copy.dataBody}
          </p>
          <DownloadDataButton copy={copy} />
        </Card>

        <Card className="border-red-200">
          <h2 className="font-display text-xl font-medium tracking-tight text-red-700">
            {copy.deleteTitle}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {copy.deleteBody}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {copy.deleteKeeps}
          </p>
          <DeleteAccountForm copy={copy} />
        </Card>
      </div>
    </main>
  );
}

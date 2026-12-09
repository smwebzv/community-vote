import { PublicNav } from "@/components/nav";
import { PAGE_SHELL } from "@/lib/layout";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";

export default async function PendingUserPage() {
  const t = getMessages(await getRequestLocale()).ui;
  return (
    <>
    <PublicNav />
    <div className={`${PAGE_SHELL} py-16`}>
      <div className="max-w-md rounded-xl bg-white p-8 shadow-lg text-center">
        <h2 className="text-xl font-semibold text-slate-800 mb-2">
          {t.pendingTitle}
        </h2>
        
        <p className="text-slate-600">
          {t.pendingBody}
        </p>
      </div>
    </div>
    </>
  );
}

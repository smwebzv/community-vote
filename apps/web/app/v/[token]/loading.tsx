import { Skeleton } from "@/components/skeletons";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";

export default async function Loading() {
  const ui = getMessages(await getRequestLocale()).ui;
  return (
    <div
      role="status"
      aria-busy="true"
      className="overflow-hidden rounded-3xl border border-slate-200 bg-white"
    >
      <span className="sr-only">{ui.loading}</span>
      <div className="border-b-2 border-dashed border-slate-200 px-6 py-4">
        <Skeleton className="h-3 w-28" />
      </div>
      <div className="space-y-5 p-6 sm:p-8">
        <Skeleton className="h-9 w-4/5" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-12 w-full rounded-full" />
      </div>
    </div>
  );
}

import { cookies } from "next/headers";
import { ADMIN_PAGE, PageHeader } from "@/components/admin/page-header";
import { AdminPanel, Initials, PanelEmpty, ROW, ROWS } from "@/components/admin/panel";
import { PAGE_SHELL } from "@/lib/layout";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";
import { localeTag } from "@/lib/i18n/config";
import { fill } from "@/lib/i18n/ui";
import { apiPath } from "@/lib/api-path";

type Vote = {
  title: string;
  electionId: string;
  voterId: string;
  voterName: string;
  votedAt: string;
};

export default async function AdminUserVotesPage({
  params,
}: {
  params: Promise<{ communityId: string }>;
}) {
  const { communityId } = await params;
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;
  // API down or an error page: an empty log and a notice, not a crash.
  let data: unknown = null;
  try {
    const response = await fetch(
      process.env.NEXT_PUBLIC_API_URL + apiPath`/admin/communities/${communityId}/elections/voters`,
      {
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );
    if (response.ok) data = await response.json();
  } catch {
    data = null;
  }
  const loadFailed = !Array.isArray(data);
  const votes: Vote[] = Array.isArray(data) ? data : [];
  const locale = await getRequestLocale();
  const messages = getMessages(locale);
  const ui = messages.ui;
  const tag = localeTag(locale);

  const when = (iso: string) =>
    new Date(iso).toLocaleString(tag, { dateStyle: "medium", timeStyle: "short" });

  return (
    <div className={`${PAGE_SHELL} ${ADMIN_PAGE}`}>
      <PageHeader title={ui.voteLogTitle} description={ui.voteLogLead} />

      <AdminPanel
        className="mt-8"
        title={ui.recentVotes}
        description={loadFailed ? undefined : fill(ui.electionsTotal, { n: votes.length })}
      >
        {loadFailed ? (
          <p role="alert" className="px-6 py-5 text-sm text-red-700">
            {messages.billing.genericError}
          </p>
        ) : votes.length === 0 ? (
          <PanelEmpty title={ui.noVotesYet} body={ui.noVotesBody} />
        ) : (
          <>
            {/* Phones: one row per ballot. */}
            <ul className={`md:hidden ${ROWS}`}>
              {votes.map((vote) => (
                <li key={`${vote.voterId}-${vote.votedAt}`} className={`flex gap-3 ${ROW}`}>
                  <Initials name={vote.voterName} />
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-semibold text-ink">{vote.voterName}</p>
                    <p className="truncate text-sm text-slate-600">{vote.title}</p>
                    <p className="mt-0.5 text-[13px] tabular-nums text-slate-500">{when(vote.votedAt)}</p>
                  </div>
                </li>
              ))}
            </ul>

            {/* Wider screens: a table. */}
            <table className="hidden w-full text-left text-sm md:table">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[13px] text-slate-500">
                  <th scope="col" className="px-6 py-2.5 font-medium">{ui.voter}</th>
                  <th scope="col" className="px-6 py-2.5 font-medium">{ui.electionCol}</th>
                  <th scope="col" className="px-6 py-2.5 text-right font-medium">{ui.timeCol}</th>
                </tr>
              </thead>
              <tbody className={ROWS}>
                {votes.map((vote) => (
                  <tr key={`${vote.voterId}-${vote.votedAt}-desktop`} className="hover:bg-slate-50">
                    <td className="px-6 py-3">
                      <span className="flex items-center gap-3">
                        <Initials name={vote.voterName} />
                        <span className="font-semibold text-ink">{vote.voterName}</span>
                      </span>
                    </td>
                    <td className="px-6 py-3 text-slate-600">{vote.title}</td>
                    <td className="whitespace-nowrap px-6 py-3 text-right tabular-nums text-slate-500">
                      {when(vote.votedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </AdminPanel>
    </div>
  );
}

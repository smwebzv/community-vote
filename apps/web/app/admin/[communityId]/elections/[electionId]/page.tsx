import { LocalRange } from "@/components/local-time";
import { notFound } from "next/navigation";
import { resultSections } from "@/lib/election-utils";
import { getElectionById } from "@/app/actions/election/getbyid/actions";
import Link from "next/link";
import { Pencil } from "lucide-react";
import { Badge } from "@/components/ui";
import { ADMIN_PAGE, PageHeader } from "@/components/admin/page-header";
import { AdminPanel, ROW, ROWS } from "@/components/admin/panel";
import { ElectionAdminToolbar } from "@/components/admin/election-admin-toolbar";
import { ElectionPreviewPane } from "@/components/admin/election-preview-pane";
import { ElectionResultsList } from "@/components/admin/election-results-list";
import { cookies } from "next/headers";
import { PAGE_SHELL } from "@/lib/layout";
import type { BallotQuestion, Candidate } from "@/lib/types";
import { TurnoutMeter } from "@/components/results/turnout-meter";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";
import { electionStatusLabel } from "@/lib/i18n/ui";

export default async function AdminElectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ electionId: string; communityId: string }>;
  searchParams: Promise<{ candidate: string }>;
}) {
  const { electionId, communityId } = await params;
  const { candidate: candidate_id } = await searchParams;
  const election = await getElectionById(electionId, communityId ?? "");
  if (!election || "error" in election) {
    notFound();
  }

  const isClosed = election.status === "CLOSED";

  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;
  const userCookie = cookieStore.get("user")?.value;
  const userId = userCookie ? JSON.parse(userCookie).id : null;

  const ui = getMessages(await getRequestLocale()).ui;
  let communityName = ui.community;
  try {
    const communityRes = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/community/${userId}`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      },
    );
    if (communityRes.ok) {
      const communities = await communityRes.json();
      const all = [
        ...(communities.admins ?? []),
        ...(communities.members ?? []),
      ];
      const match = all.find((c: { id: string }) => c.id === communityId);
      if (match?.title) communityName = match.title;
    }
  } catch {
    // keep fallback name
  }

  const sections = resultSections(election);
  const ballot = election.questions?.length
    ? election.questions
    : [
        {
          id: election.id,
          title: election.title,
          candidates: election.candidates,
        },
      ];
  const many = ballot.length > 1;

  const hasTurnout = Boolean(election.turnout && election.turnout.eligible > 0);

  return (
    <main className={`${PAGE_SHELL} ${ADMIN_PAGE}`}>
      <PageHeader
        crumbs={[{ href: `/admin/${communityId}/elections`, label: ui.electionsTitle }]}
        meta={
          <>
            <Badge tone={isClosed ? "accent" : election.status === "LIVE" ? "green" : "default"}>
              {isClosed ? ui.completed : electionStatusLabel(ui, election.status)}
            </Badge>
            <span className="text-[13px] tabular-nums text-slate-500">
              <LocalRange start={election.startDate} end={election.endDate} variant="short" />
            </span>
          </>
        }
        title={election.title}
        description={election.description || undefined}
        action={
          <>
            {election.status === "DRAFT" ? (
              <Link
                href={`${electionId}/edit`}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-950"
              >
                <Pencil aria-hidden className="h-4 w-4" />
                {ui.editElection}
              </Link>
            ) : null}
            <ElectionAdminToolbar
              communityId={communityId}
              electionId={election.id}
              electionTitle={election.title}
              status={election.status}
              resultsToken={election.resultsToken}
            />
          </>
        }
      />

      <div className="mt-8">
        <ElectionPreviewPane
          ballot={ballot}
          selectedId={
            ballot
              .flatMap((question: BallotQuestion) => question.candidates)
              .find((option: Candidate) => option.id === candidate_id)?.id ??
            ballot[0]?.candidates[0]?.id ??
            ""
          }
          isClosed={isClosed}
          many={many}
          notice={
            election.status === "LIVE" ? (
              <p className="border-b border-slate-100 bg-slate-50 px-5 py-3 text-[13px] leading-relaxed text-slate-600 sm:px-6">
                {ui.resultsHidden}
              </p>
            ) : null
          }
          footer={
            election.status === "DRAFT" ? (
              <p className="border-t border-slate-100 px-5 py-3.5 text-[13px] leading-relaxed text-slate-500 sm:px-6">
                {ui.draftNotice}
              </p>
            ) : null
          }
          details={
            <AdminPanel title={ui.electionDetails}>
              <dl className={ROWS}>
                <div className={`flex justify-between gap-4 text-sm ${ROW}`}>
                  <dt className="text-slate-500">{ui.community}</dt>
                  <dd className="text-right font-medium text-ink">{communityName}</dd>
                </div>
                <div className={`flex justify-between gap-4 text-sm ${ROW}`}>
                  <dt className="text-slate-500">{ui.votingType}</dt>
                  <dd className="text-right font-medium text-ink">
                    {many ? ui.oneChoicePer : ui.singleChoice}
                  </dd>
                </div>
              </dl>
              {hasTurnout ? (
                <div className="border-t border-slate-100 px-5 py-5 sm:px-6">
                  <TurnoutMeter turnout={election.turnout} bare />
                </div>
              ) : null}
              <p className="border-t border-slate-100 bg-slate-50 px-5 py-3.5 text-[13px] leading-relaxed text-slate-600 sm:px-6">
                {ui.votesAnonymous}
              </p>
            </AdminPanel>
          }
        />
      </div>

      {isClosed
        ? sections.map((section) => (
            <AdminPanel
              key={section.id}
              className="mt-6"
              title={sections.length > 1 ? section.title : ui.results}
              description={`${section.candidates.length} ${
                section.candidates.length === 1 ? ui.option : ui.options
              } · ${section.totalVotes} ${
                section.totalVotes === 1 ? ui.vote : ui.votes
              }`}
            >
              <div className="px-5 py-5 sm:px-6">
                <ElectionResultsList
                  candidates={section.candidates}
                  totalVotes={section.totalVotes}
                  embedded
                />
              </div>
            </AdminPanel>
          ))
        : null}
    </main>
  );
}

import Link from "next/link";
import { CreateElectionModal } from "@/components/admin/create-election-modal";
import { ElectionsList } from "@/components/admin/elections-list";
import { ElectionResultsList } from "@/components/admin/election-results-list";
import { PendingUsersList } from "@/components/admin/pending-list";
import { ADMIN_PAGE, PageHeader } from "@/components/admin/page-header";
import { AdminPanel, PanelLink, StatRow } from "@/components/admin/panel";
import { RecordLink } from "@/components/results/record-link";
import { ShareResultsButton } from "@/components/results/share-results-button";
import { TurnoutMeter } from "@/components/results/turnout-meter";
import { sortElections } from "@/lib/election-utils";
import { fill, type UiMessages } from "@/lib/i18n/ui";
import { PAGE_SHELL } from "@/lib/layout";
import type { ElectionsResult, Turnout } from "@/lib/types";

/*
  Admin screens as plain components: the data comes in as props. The real
  pages load it from the API; app/dev/screens fills them with the demo data
  that the landing page's screenshots are taken from, so those always show
  the same screens the admins get.
*/

export type ScreenMember = {
  id: string;
  name: string;
  email: string;
  memberStatus: string;
};

/** The overview: figures, recent elections, people waiting for approval. */
export function OverviewScreen({
  ui,
  communityId,
  communityName,
  elections,
  members,
  pendingCount,
}: {
  ui: UiMessages;
  communityId: string;
  communityName: string;
  elections: ElectionsResult;
  members: ScreenMember[];
  pendingCount: number;
}) {
  const all = elections.ok ? elections.elections : [];
  const liveCount = all.filter((e) => e.status === "LIVE").length;
  const closedCount = all.filter((e) => e.status === "CLOSED").length;
  const recent = sortElections(all).slice(0, 4);
  const pending = members.filter((m) => m.memberStatus === "PENDING");

  return (
    <div className={`${PAGE_SHELL} ${ADMIN_PAGE}`}>
      <PageHeader
        title={communityName}
        description={ui.overviewLead}
        action={<CreateElectionModal communityId={communityId} />}
      />

      <div className="mt-8">
        <StatRow
          stats={[
            { label: ui.activeVotes, value: liveCount, href: `/admin/${communityId}/elections` },
            { label: ui.pastVotes, value: closedCount, href: `/admin/${communityId}/elections` },
            { label: ui.pendingMembers, value: pendingCount, href: `/admin/${communityId}/users` },
          ]}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <AdminPanel
          title={ui.recentElections}
          action={<PanelLink href={`/admin/${communityId}/elections`}>{ui.allElections}</PanelLink>}
        >
          <ElectionsList
            elections={elections.ok ? { ok: true, elections: recent } : elections}
            communityId={communityId}
          />
        </AdminPanel>

        <AdminPanel
          title={ui.waitingApproval}
          action={<PanelLink href={`/admin/${communityId}/users`}>{ui.allMembers}</PanelLink>}
        >
          <PendingUsersList
            users={pending.slice(0, 5)}
            status="PENDING"
            communityId={communityId}
            emptyLabel={ui.nobodyWaiting}
          />
          {pending.length > 5 ? (
            <Link
              href={`/admin/${communityId}/users`}
              className="block border-t border-slate-100 px-6 py-3 text-sm font-semibold text-accent hover:bg-slate-50"
            >
              {fill(ui.moreN, { n: pending.length - 5 })}
            </Link>
          ) : null}
        </AdminPanel>
      </div>
    </div>
  );
}

export type ResultSection = {
  id?: string;
  title?: string;
  totalVotes: number;
  candidates: { id: string; name: string; voteCount: number; percentage: number }[];
};

/** A closed election's results: turnout, figures, then every question. */
export function ResultsScreen({
  ui,
  communityId,
  electionId,
  title,
  sections,
  turnout,
  resultsToken,
  closed,
}: {
  ui: UiMessages;
  communityId: string;
  electionId: string;
  title: string;
  sections: ResultSection[];
  turnout?: Turnout;
  resultsToken: string | null;
  closed: boolean;
}) {
  const totalVotes = sections[0]?.totalVotes ?? 0;
  const many = sections.length > 1;
  const firstSorted = [...(sections[0]?.candidates ?? [])].sort(
    (a, b) => b.voteCount - a.voteCount,
  );
  const winner = firstSorted[0];
  const winnerShare = many
    ? `${sections.length}`
    : winner && winner.voteCount > 0
      ? `${winner.percentage}%`
      : "—";
  const optionCount = sections.reduce((sum, section) => sum + section.candidates.length, 0);

  return (
    <main className={`${PAGE_SHELL} ${ADMIN_PAGE}`}>
      <PageHeader
        crumbs={[
          { href: `/admin/${communityId}/elections`, label: ui.electionsTitle },
          { href: `/admin/${communityId}/elections/${electionId}`, label: title },
        ]}
        title={ui.results}
        description={ui.finalResults}
        action={
          <>
            {closed ? <RecordLink communityId={communityId} electionId={electionId} /> : null}
            {resultsToken ? (
              <ShareResultsButton path={`/r/${resultsToken}`} label={ui.copyResultsLink} />
            ) : null}
          </>
        }
      />

      {turnout && turnout.eligible > 0 ? (
        <AdminPanel className="mt-8">
          <div className="px-5 py-5 sm:px-6">
            <TurnoutMeter turnout={turnout} bare />
          </div>
        </AdminPanel>
      ) : null}

      <div className="mt-6">
        <StatRow
          stats={[
            { label: ui.totalVotes, value: totalVotes },
            { label: many ? ui.questionsWord : ui.winnerShare, value: winnerShare },
            { label: ui.optionsWord, value: optionCount },
          ]}
        />
      </div>

      {sections.map((section, index) => (
        <AdminPanel
          key={section.id ?? index}
          className="mt-6"
          title={many ? section.title || fill(ui.questionN, { n: index + 1 }) : ui.results}
          description={`${section.candidates.length} ${
            section.candidates.length === 1 ? ui.option : ui.options
          } · ${section.totalVotes} ${section.totalVotes === 1 ? ui.vote : ui.votes}`}
        >
          <div className="px-5 py-5 sm:px-6">
            <ElectionResultsList
              candidates={section.candidates}
              totalVotes={section.totalVotes}
              embedded
            />
          </div>
        </AdminPanel>
      ))}
    </main>
  );
}

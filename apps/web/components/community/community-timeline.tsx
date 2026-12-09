"use client";

import Link from "next/link";
import { Fragment } from "react";
import {
  CalendarClock,
  CalendarDays,
  Check,
  ChevronDown,
  Trophy,
  Vote,
} from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { ElectionResultsList } from "@/components/admin/election-results-list";
import { LocalRange, LocalTime } from "@/components/local-time";
import { electionPhase, resultSections } from "@/lib/election-utils";
import { TurnoutMeter } from "@/components/results/turnout-meter";
import type { Election } from "@/lib/types";
import { useI18n } from "@/components/i18n/language-provider";
import { fill } from "@/lib/i18n/ui";
import { localeTag } from "@/lib/i18n/config";

const parse = (value: string) => {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

const monthOf = (value: string, tag: string, earlier: string) => {
  const d = parse(value);
  return d
    ? d.toLocaleDateString(tag, {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      })
    : earlier;
};

function outcome(e: Election) {
  const sections = resultSections(e);
  const first = sections[0] ?? { totalVotes: 0, candidates: [] };
  const sorted = [...first.candidates].sort((a, b) => b.voteCount - a.voteCount);
  const top = sorted[0];
  const tied = Boolean(top && sorted[1] && sorted[1].voteCount === top.voteCount);
  return { totalVotes: first.totalVotes, sorted, top, tied, sections };
}

function Marker({
  children,
  className,
}: {
  children: React.ReactNode;
  className: string;
}) {
  return (
    <span
      aria-hidden
      className={`absolute -left-12 top-0 flex h-8 w-8 items-center justify-center rounded-full ${className}`}
    >
      {children}
    </span>
  );
}

function LiveNode({
  election,
  communityId,
}: {
  election: Election;
  communityId: string;
}) {
  const { t } = useI18n();
  const ui = t.ui;
  const { totalVotes } = outcome(election);
  return (
    <li className="relative pb-8">
      {/* Live is said by the label and the card; the marker stays still. */}
      <Marker className="bg-accent text-white shadow-[0_0_0_4px_var(--color-paper)]">
        <Vote className="relative h-4 w-4" />
      </Marker>

      <div className="relative overflow-hidden rounded-3xl bg-slate-950 p-6 text-white shadow-[0_24px_40px_-24px_rgb(48_36_32/0.8)] sm:p-7">
        <div className="relative">
          <div className="flex items-center justify-between gap-3">
            <Badge tone="green">{ui.votingOpenNow}</Badge>
            <span className="eyebrow !text-slate-400">
              {election.turnout
                ? fill(ui.votedOf, {
                    voted: election.turnout.voted,
                    eligible: election.turnout.eligible,
                  })
                : `${totalVotes} ${totalVotes === 1 ? ui.ballot : ui.ballots}`}
            </span>
          </div>
          <h2 className="mt-5 font-display text-3xl font-medium leading-[1.08] tracking-[-0.02em]">
            {election.title}
          </h2>
          {election.description ? (
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {election.description}
            </p>
          ) : null}
          <p className="eyebrow mt-5 !text-slate-400">
            {ui.openUntil} <LocalTime value={election.endDate} variant="short" />
          </p>
          {election.turnout ? (
            <div className="mt-5">
              <TurnoutMeter turnout={election.turnout} compact tone="dark" />
            </div>
          ) : null}
          <div className="mt-6 border-t-2 border-dashed border-white/15 pt-5">
            {election.hasVoted ? (
              <span className="stamp !text-[#f5a6a4] !mix-blend-normal">
                {ui.voteRecorded}
              </span>
            ) : (
              <Link href={`/vote/${election.id}?communityId=${communityId}`}>
                <Button
                  variant="accent"
                  className="w-full cursor-pointer py-3.5 sm:w-auto sm:px-6"
                >
                  {ui.openBallot}
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}

function ClosedNode({
  election,
  communityId,
  isAdmin,
}: {
  election: Election;
  communityId: string;
  isAdmin: boolean;
}) {
  const { totalVotes, sorted, top, tied, sections } = outcome(election);
  const many = sections.length > 1;
  const hasResult = Boolean(top && top.voteCount > 0);
  const { t } = useI18n();
  const ui = t.ui;

  return (
    <li className="relative pb-6">
      <Marker
        className={
          hasResult
            ? "bg-slate-950 text-white shadow-[0_0_0_4px_var(--color-paper)]"
            : "border-2 border-slate-300 bg-white text-slate-400 shadow-[0_0_0_4px_var(--color-paper)]"
        }
      >
        <Check className="h-4 w-4" />
      </Marker>

      <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_1px_0_rgb(48_36_32/0.04),0_8px_24px_-16px_rgb(48_36_32/0.14)] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="eyebrow">
            <LocalRange start={election.startDate} end={election.endDate} variant="short" />
          </p>
          <div className="flex items-center gap-2">
            {election.hasVoted ? (
              <Badge tone="green">{ui.youVoted}</Badge>
            ) : null}
            {election.resultsToken ? (
              <Link
                href={`/r/${election.resultsToken}`}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[13px] font-semibold text-slate-700 transition-colors hover:border-slate-950 hover:text-ink"
              >
                {ui.shareResults}
              </Link>
            ) : null}
            {isAdmin ? (
              <Link
                href={`/admin/${communityId}/elections/${election.id}/results`}
                className="rounded-lg bg-accent px-3 py-1.5 text-[13px] font-semibold text-cream transition-colors hover:bg-wine-deep"
              >
                {ui.adminResults}
              </Link>
            ) : null}
          </div>
        </div>

        <h3 className="mt-2 font-display text-xl font-medium leading-snug tracking-tight text-slate-950">
          {election.title}
        </h3>
        {election.description ? (
          <p className="mt-1 line-clamp-2 text-sm text-slate-500">
            {election.description}
          </p>
        ) : null}

        <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 px-3.5 py-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white ring-1 ring-slate-200 ${
              hasResult ? "text-ink" : "text-slate-400"
            }`}
          >
            <Trophy className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="eyebrow !text-xs">
              {many ? ui.ballotLabel : hasResult ? (tied ? ui.tie : ui.winner) : ui.outcome}
            </p>
            <p className="truncate text-sm font-bold text-slate-950">
              {many
                ? fill(ui.questionsN, { n: sections.length })
                : !hasResult
                  ? ui.noVotesCast
                  : tied
                    ? sorted
                        .filter((c) => c.voteCount === top.voteCount)
                        .map((c) => c.name)
                        .join(" · ")
                    : top.name}
            </p>
          </div>
          <div className="shrink-0 text-right">
            {hasResult && !tied ? (
              <p className="font-display text-2xl font-medium leading-none tracking-tight text-slate-950">
                {top.percentage}%
              </p>
            ) : null}
            <p className="mt-0.5 text-[13px] tabular-nums text-slate-500">
              {totalVotes} {totalVotes === 1 ? ui.ballot : ui.ballots}
            </p>
          </div>
        </div>
        {election.turnout ? (
          <div className="mt-3">
            <TurnoutMeter turnout={election.turnout} compact />
          </div>
        ) : null}

        {sorted.length > 0 && totalVotes > 0 ? (
          <details className="group mt-3">
            <summary className="flex cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-slate-950 [&::-webkit-details-marker]:hidden">
              {ui.fullResults}
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
            </summary>
            <div className="mt-2 space-y-4">
              {sections.map((section) => (
                <div key={section.id}>
                  {many ? (
                    <p className="mb-1 text-sm font-semibold text-slate-700">
                      {section.title}
                    </p>
                  ) : null}
                  <ElectionResultsList
                    candidates={section.candidates}
                    totalVotes={section.totalVotes}
                    embedded
                    compact
                  />
                </div>
              ))}
            </div>
          </details>
        ) : null}
      </article>
    </li>
  );
}

function UpcomingNode({
  election,
  communityId,
  isAdmin,
}: {
  election: Election;
  communityId: string;
  isAdmin: boolean;
}) {
  const { t } = useI18n();
  const ui = t.ui;
  return (
    <li className="relative pb-8">
      <Marker className="border-2 border-dashed border-accent/60 bg-paper text-accent shadow-[0_0_0_4px_var(--color-paper)]">
        <CalendarClock className="h-4 w-4" />
      </Marker>
      <article className="rounded-2xl border border-dashed border-accent/40 bg-white/60 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge tone="default">{ui.scheduled}</Badge>
          {isAdmin ? (
            <Link
              href={`/admin/${communityId}/elections/${election.id}/edit`}
              className="rounded-lg bg-accent px-3 py-1.5 text-[13px] font-semibold text-cream transition-colors hover:bg-wine-deep"
            >
              {ui.edit}
            </Link>
          ) : null}
        </div>
        <h3 className="mt-3 font-display text-xl font-medium leading-snug tracking-tight text-slate-950">
          {election.title}
        </h3>
        {election.description ? (
          <p className="mt-1 line-clamp-2 text-sm text-slate-500">
            {election.description}
          </p>
        ) : null}
        <p className="mt-4 text-sm text-slate-600">
          {ui.opens} <strong className="text-slate-950"><LocalTime value={election.startDate} /></strong>
          <span className="text-slate-400"> · </span>
          {ui.closes} <LocalTime value={election.endDate} />.
        </p>
      </article>
    </li>
  );
}

function MonthLabel({ label }: { label: string }) {
  return (
    <li className="relative pb-4 pt-1">
      <span aria-hidden className="absolute -left-12 top-0 flex h-8 w-8 items-center justify-center">
        <span className="h-2.5 w-2.5 rounded-full bg-slate-300 ring-4 ring-paper" />
      </span>
      <p className="eyebrow pt-1">{label}</p>
    </li>
  );
}

export function CommunityTimeline({
  name,
  elections,
  communityId,
  isAdmin,
}: {
  name: string;
  elections: Election[];
  communityId: string;
  isAdmin: boolean;
}) {
  const { t, locale } = useI18n();
  const ui = t.ui;
  // Decided by the dates, not only the stored status, so a vote that just
  // ended never shows up as open.
  const now = Date.now();
  const phased = elections.map((e) => ({ e, phase: electionPhase(e, now) }));
  const live = phased.filter((x) => x.phase === "open").map((x) => x.e);
  const upcoming = phased
    .filter((x) => x.phase === "upcoming")
    .map((x) => x.e)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const closed = phased
    .filter((x) => x.phase === "closed")
    .map((x) => x.e)
    .sort((a, b) => b.endDate.localeCompare(a.endDate));
  // Open votes have no tally yet (sealed), but their turnout counts.
  const ballots = elections.reduce(
    (sum, e) =>
      sum +
      (e.status === "CLOSED" ? outcome(e).totalVotes : (e.turnout?.voted ?? 0)),
    0,
  );

  // Group the history by month, newest first.
  const groups: { label: string; items: Election[] }[] = [];
  for (const e of closed) {
    const label = monthOf(e.endDate, localeTag(locale), ui.earlier);
    const last = groups[groups.length - 1];
    if (last?.label === label) last.items.push(e);
    else groups.push({ label, items: [e] });
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <header>
        <p className="eyebrow">{ui.timelineEyebrow}</p>
        <h1 className="font-display mt-1 text-3xl font-medium tracking-tight text-slate-950 sm:text-4xl">
          {name}
        </h1>
        <p className="mt-2 max-w-xl text-slate-500">
          {ui.timelineLead}
        </p>
        <dl className="mt-5 flex flex-wrap gap-2">
          {[
            [ui.openNow, live.length],
            [ui.upcoming, upcoming.length],
            [ui.completedStat, closed.length],
            [ui.ballotsCast, ballots],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex items-baseline gap-2 rounded-full border border-slate-200 bg-white px-4 py-2"
            >
              <dd className="font-display text-xl font-medium leading-none text-slate-950">
                {value}
              </dd>
              <dt className="eyebrow !text-xs">{label}</dt>
            </div>
          ))}
        </dl>
      </header>

      <div className="relative mt-10 pl-12">
        {/* the vertical line the whole timeline hangs on */}
        <div
          aria-hidden
          className="absolute bottom-0 left-4 top-4 w-px bg-gradient-to-b from-accent via-slate-300 to-slate-200"
        />

        <ol className="space-y-0">
          {upcoming.map((e) => (
            <UpcomingNode
              key={e.id}
              election={e}
              communityId={communityId}
              isAdmin={isAdmin}
            />
          ))}

          {live.length === 0 ? (
            <li className="relative pb-8">
              <Marker className="border-2 border-dashed border-slate-300 bg-paper text-slate-400">
                <Vote className="h-4 w-4" />
              </Marker>
              <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-5">
                <p className="font-semibold text-slate-800">
                  {ui.noActive}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {ui.noActiveBody}
                </p>
              </div>
            </li>
          ) : (
            live.map((e) => (
              <LiveNode key={e.id} election={e} communityId={communityId} />
            ))
          )}

          {groups.length === 0 ? (
            <li className="relative pb-2">
              <Marker className="border-2 border-slate-200 bg-paper text-slate-400">
                <CalendarDays className="h-4 w-4" />
              </Marker>
              <div className="rounded-2xl border border-dashed border-slate-200 px-5 py-8 text-center">
                <p className="font-semibold text-slate-700">{ui.noPast}</p>
                <p className="mx-auto mt-1 max-w-xs text-sm text-slate-500">
                  {ui.noPastBody}
                </p>
              </div>
            </li>
          ) : (
            groups.map((group) => (
              <Fragment key={group.label}>
                <MonthLabel label={group.label} />
                {group.items.map((e) => (
                  <ClosedNode
                    key={e.id}
                    election={e}
                    communityId={communityId}
                    isAdmin={isAdmin}
                  />
                ))}
              </Fragment>
            ))
          )}
        </ol>
      </div>
    </div>
  );
}

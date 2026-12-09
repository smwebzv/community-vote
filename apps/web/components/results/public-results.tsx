"use client";

import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui";
import { LocalTime } from "@/components/local-time";
import { ElectionResultsList } from "@/components/admin/election-results-list";
import { ShareResultsButton } from "@/components/results/share-results-button";
import { TurnoutMeter } from "@/components/results/turnout-meter";
import { useI18n } from "@/components/i18n/language-provider";
import { fill } from "@/lib/i18n/ui";
import type { PublicResults, ResultQuestion } from "@community-vote/shared";

export type { PublicResults };
export type PublicQuestion = ResultQuestion;

/**
 * The result of a closed vote, as members see it from the shared link: the
 * same ballot ticket they voted on, now stamped final. Each question opens
 * with its outcome in large type, then every answer with its share.
 */
export function PublicResultsDocument({ results }: { results: PublicResults }) {
  const { t } = useI18n();
  const ui = t.ui;
  const many = results.questions.length > 1;

  return (
    <div className="ballot-wrap rise-in">
      <article className="ballot">
        <div className="ballot-stub">
          <span className="ballot-caps !text-slate-700">{t.ballot.result}</span>
          <span className="ballot-caps truncate">{results.communityTitle}</span>
        </div>
        <div className="ballot-perforation" />

        <div className="px-5 pb-6 pt-7 sm:px-8 sm:pb-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Badge tone="accent">{ui.completed}</Badge>
            {results.endDate ? (
              <span className="text-[13px] tabular-nums text-slate-500">
                {ui.closed} <LocalTime value={results.endDate} />
              </span>
            ) : null}
          </div>
          <h1 className="mt-4 text-balance font-display text-[1.85rem] font-medium leading-[1.1] tracking-[-0.02em] text-ink sm:text-4xl">
            {results.title}
          </h1>
          {results.description ? (
            <p className="mt-3 max-w-prose leading-relaxed text-slate-600">
              {results.description}
            </p>
          ) : null}

          {results.turnout && results.turnout.eligible > 0 ? (
            <div className="mt-6 rounded-xl bg-slate-50 px-4 py-3.5">
              <TurnoutMeter turnout={results.turnout} compact />
            </div>
          ) : null}

          <div className="mt-6 divide-y divide-slate-200 border-t border-slate-200">
            {results.questions.map((question, index) => (
              <QuestionResult
                key={question.id}
                question={question}
                heading={
                  many ? question.title || fill(ui.questionN, { n: index + 1 }) : undefined
                }
              />
            ))}
          </div>

          <div className="flex flex-col gap-4 border-t-2 border-dashed border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex max-w-md gap-2.5 text-[13px] leading-relaxed text-slate-500">
              <ShieldCheck aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              {ui.resultsAnonymous}
            </p>
            <div className="shrink-0">
              <ShareResultsButton />
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

/** One question: the outcome first, in large type, then every answer. */
function QuestionResult({
  question,
  heading,
}: {
  question: PublicQuestion;
  heading?: string;
}) {
  const { t } = useI18n();
  const ui = t.ui;
  const sorted = [...question.candidates].sort((a, b) => b.voteCount - a.voteCount);
  const top = sorted[0]?.voteCount ?? 0;
  // As in the results list: a winner only when one answer leads alone.
  const leaders = top > 0 ? sorted.filter((candidate) => candidate.voteCount === top) : [];
  const tied = leaders.length > 1;

  return (
    <section className="py-6">
      {heading ? <h2 className="text-[15px] font-semibold text-ink">{heading}</h2> : null}
      <div className={`flex items-end justify-between gap-4 ${heading ? "mt-3" : ""}`}>
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-slate-500">
            {leaders.length === 0 ? ui.outcome : tied ? ui.tie : ui.winner}
          </p>
          <p className="mt-1 text-balance font-display text-[1.6rem] font-medium leading-tight tracking-[-0.015em] text-ink">
            {leaders.length === 0
              ? ui.noVotesCast
              : leaders.map((candidate) => candidate.name).join(" · ")}
          </p>
        </div>
        {leaders.length === 1 ? (
          <p className="shrink-0 font-display text-[2rem] font-medium leading-none tabular-nums text-ink">
            {leaders[0].percentage}%
          </p>
        ) : null}
      </div>
      {question.totalVotes > 0 ? (
        <div className="mt-5">
          <ElectionResultsList
            candidates={question.candidates}
            totalVotes={question.totalVotes}
            embedded
            compact
            hideMarks
          />
        </div>
      ) : null}
    </section>
  );
}

/** A results link that does not lead anywhere, on the same ticket. */
export function PublicResultsInvalid() {
  const { t } = useI18n();
  const ui = t.ui;
  return (
    <div className="ballot-wrap rise-in">
      <div className="ballot">
        <div className="ballot-stub">
          <span className="ballot-caps !text-slate-700">{ui.results}</span>
        </div>
        <div className="ballot-perforation" />
        <div className="px-5 pb-8 pt-8 sm:px-8 sm:pb-10">
          <h1 className="font-display text-[1.85rem] font-medium leading-[1.1] tracking-[-0.02em] text-ink sm:text-4xl">
            {ui.resultsInvalid}
          </h1>
          <p className="mt-3 max-w-prose leading-relaxed text-slate-600">
            {ui.resultsInvalidBody}
          </p>
        </div>
      </div>
    </div>
  );
}

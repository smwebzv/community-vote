"use client";

import type { ReactNode } from "react";
import { Badge, Card } from "@/components/ui";
import type { ResultCandidate } from "@/lib/election-utils";
import { useI18n } from "@/components/i18n/language-provider";

type Props = {
  candidates: ResultCandidate[];
  totalVotes: number;
  headerAction?: ReactNode;
  embedded?: boolean;
  compact?: boolean;
  /** No Winner / Tie mark on the rows, where the outcome is already shown above. */
  hideMarks?: boolean;
};

export function ElectionResultsList({
  candidates,
  totalVotes,
  headerAction,
  embedded = false,
  compact = false,
  hideMarks = false,
}: Props) {
  const { t } = useI18n();
  const ui = t.ui;
  const sorted = [...candidates].sort((a, b) => b.voteCount - a.voteCount);
  // A winner only when one option has more votes than every other; options
  // level at the top are a tie, and none of them is marked as the winner.
  const top = sorted[0]?.voteCount ?? 0;
  const leaders = sorted.filter((candidate) => candidate.voteCount === top).length;

  const list = (
    <>
      {embedded ? null : (
        <div className="mb-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-medium tracking-tight text-slate-950">{ui.results}</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {sorted.length} {sorted.length === 1 ? ui.option : ui.options} ·{" "}
              {totalVotes} {totalVotes === 1 ? ui.vote : ui.votes}
            </p>
          </div>
          {headerAction}
        </div>
      )}

      {sorted.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-12 text-center">
          <p className="font-semibold text-slate-700">{ui.noResults}</p>
          <p className="mt-1 text-sm text-slate-500">
            {ui.resultsAppear}
          </p>
        </div>
      ) : (
        <div className={compact ? "space-y-3 pt-2" : "space-y-5"}>
          {sorted.map((candidate, index) => {
            const leading = top > 0 && candidate.voteCount === top;
            const isWinner = leading && leaders === 1;
            return (
              <div key={candidate.id}>
                <div className="flex items-baseline justify-between gap-3">
                  <p
                    className={`truncate font-semibold text-slate-950 ${
                      compact ? "text-sm" : "text-base"
                    }`}
                  >
                    {candidate.name}
                    {leading && !hideMarks ? (
                      <span className="ml-2 align-middle">
                        {isWinner ? (
                          <Badge tone="green">{ui.winner}</Badge>
                        ) : (
                          <Badge tone="default">{ui.tie}</Badge>
                        )}
                      </span>
                    ) : null}
                  </p>
                  <p className="shrink-0 text-sm tabular-nums text-slate-500">
                    {candidate.voteCount}{" "}
                    {candidate.voteCount === 1 ? ui.vote : ui.votes}
                    <span className="ml-3 inline-block min-w-[3.25rem] text-right font-semibold text-slate-950">
                      {candidate.percentage}%
                    </span>
                  </p>
                </div>
                <div
                  className={`mt-2 overflow-hidden rounded-full bg-slate-100 ${
                    compact ? "h-2" : "h-2.5"
                  }`}
                >
                  <div
                    className={`bar-grow h-full rounded-full ${
                      leading ? "bg-accent" : "bg-slate-300"
                    }`}
                    style={{
                      width: `${candidate.percentage}%`,
                      animationDelay: `${index * 90}ms`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );

  if (embedded) return <div>{list}</div>;
  return <Card>{list}</Card>;
}

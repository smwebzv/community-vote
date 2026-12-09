"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ChevronRight, Loader2 } from "lucide-react";
import type { BallotQuestion, Candidate } from "@/lib/types";
import { useI18n } from "@/components/i18n/language-provider";
import { fill } from "@/lib/i18n/ui";
import { AdminPanel, ROW, ROWS } from "@/components/admin/panel";

type Props = {
  ballot: BallotQuestion[];
  selectedId: string;
  isClosed: boolean;
  many: boolean;
  /** A line under the panel header, such as "results stay sealed". */
  notice?: ReactNode;
  /** A line at the bottom of the ballot panel. */
  footer?: ReactNode;
  /** The panels of the right-hand column, above the option's details. */
  details: ReactNode;
};

/**
 * The ballot as rows (pick one to read about it on the right), next to the
 * election's details and the picked option.
 */
export function ElectionPreviewPane({
  ballot,
  selectedId,
  isClosed,
  many,
  notice,
  footer,
  details,
}: Props) {
  const { t } = useI18n();
  const ui = t.ui;
  const [activeId, setActiveId] = useState(selectedId);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setActiveId(selectedId);
  }, [selectedId]);

  useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => setLoading(false), 180);
    return () => window.clearTimeout(timer);
  }, [loading, activeId]);

  const all = ballot.flatMap((question) => question.candidates);
  const selected = all.find((option) => option.id === activeId) ?? all[0];

  const select = (id: string) => {
    if (id === activeId) return;
    setLoading(true);
    setActiveId(id);
    window.history.replaceState(null, "", `?candidate=${id}`);
  };

  return (
    <section className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <AdminPanel title={isClosed ? ui.finalBallot : many ? ui.ballotLabel : ui.candidates}>
        {notice}
        <div className="divide-y divide-slate-200">
          {ballot.map((question, questionIndex) => (
            <div key={question.id}>
              {many ? (
                <p className="border-b border-slate-100 bg-slate-50 px-5 py-2 text-[13px] font-semibold text-slate-600 sm:px-6">
                  {question.title || fill(ui.questionN, { n: questionIndex + 1 })}
                </p>
              ) : null}
              <ul className={ROWS}>
                {question.candidates.map((candidate: Candidate) => {
                  const on = activeId === candidate.id;
                  const votes = candidate.votes?.length ?? 0;
                  return (
                    <li key={candidate.id}>
                      <button
                        type="button"
                        onClick={() => select(candidate.id)}
                        aria-pressed={on}
                        className={`relative flex w-full items-center gap-4 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${ROW} ${
                          on ? "bg-slate-50" : "hover:bg-slate-50"
                        }`}
                      >
                        {/* The picked option: a blue mark on the edge, as on a ballot. */}
                        <span
                          aria-hidden
                          className={`absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-accent transition-opacity ${
                            on ? "opacity-100" : "opacity-0"
                          }`}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[15px] font-semibold text-ink">
                            {candidate.name}
                          </span>
                          <span className="mt-0.5 block truncate text-sm text-slate-500">
                            {candidate.shortBio || ui.noProfile}
                          </span>
                        </span>
                        {isClosed ? (
                          <span className="shrink-0 text-sm tabular-nums text-slate-500">
                            <span className="font-semibold text-ink">{votes}</span>{" "}
                            {votes === 1 ? ui.vote : ui.votes}
                          </span>
                        ) : null}
                        <ChevronRight
                          aria-hidden
                          className={`h-4 w-4 shrink-0 ${on ? "text-ink" : "text-slate-300"}`}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        {footer}
      </AdminPanel>

      <div className="space-y-6">
        {details}
        <CandidateInfo candidate={selected} loading={loading} />
      </div>
    </section>
  );
}

function CandidateInfo({
  candidate,
  loading,
}: {
  candidate?: Candidate;
  loading: boolean;
}) {
  const { t } = useI18n();
  const ui = t.ui;
  return (
    <AdminPanel title={ui.candidateInfo}>
      {loading || !candidate ? (
        <div
          role="status"
          aria-live="polite"
          className="flex min-h-[160px] items-center justify-center gap-2.5 text-sm text-slate-500"
        >
          <Loader2 aria-hidden className="h-4 w-4 animate-spin" />
          {ui.loadingOption}
        </div>
      ) : (
        <div className="px-5 py-5 sm:px-6">
          <h3 className="font-display text-[1.6rem] font-medium leading-tight tracking-[-0.015em] text-ink">
            {candidate.name}
          </h3>
          <dl className="mt-4 space-y-4">
            <div>
              <dt className="text-[13px] font-semibold text-slate-500">{ui.whyElected}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-slate-700">
                {candidate.whyElectMe || ui.whyPrepared}
              </dd>
            </div>
            {candidate.shortBio ? (
              <div>
                <dt className="text-[13px] font-semibold text-slate-500">{ui.candidateBio}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-slate-700">{candidate.shortBio}</dd>
              </div>
            ) : null}
          </dl>
        </div>
      )}
    </AdminPanel>
  );
}

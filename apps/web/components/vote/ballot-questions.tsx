"use client";

import { BallotBubble, Eyebrow } from "@/components/ui";
import { useI18n } from "@/components/i18n/language-provider";
import { fill } from "@/lib/i18n/ui";

export type BallotOption = {
  id: string;
  name: string;
  shortBio?: string | null;
  whyElectMe?: string | null;
};

export type BallotQuestionData = {
  id: string;
  title?: string | null;
  candidates: BallotOption[];
};

/**
 * The questions of a ballot and their options, shared by both voting pages
 * (signed in, and the personal link from the email). An option's reason to
 * choose it opens inside that option once it is marked, so it always sits
 * next to the answer it belongs to.
 */
export function BallotQuestions({
  questions,
  picks,
  onPick,
  disabled = false,
}: {
  questions: BallotQuestionData[];
  /** Question id -> picked option id. */
  picks: Record<string, string>;
  onPick: (questionId: string, optionId: string) => void;
  disabled?: boolean;
}) {
  const { t } = useI18n();
  const ui = t.ui;
  const many = questions.length > 1;

  return (
    <div className="mt-8 space-y-8">
      {questions.map((question, questionIndex) => {
        const heading =
          question.title && many
            ? question.title
            : many
              ? fill(ui.questionN, { n: questionIndex + 1 })
              : ui.markOne;
        return (
          <div key={question.id}>
            <div className="flex items-baseline justify-between gap-3 border-b border-slate-200 pb-2">
              <Eyebrow className="!text-[14px] !font-semibold !text-ink">{heading}</Eyebrow>
              <Eyebrow className="shrink-0">
                {question.candidates.length}{" "}
                {question.candidates.length === 1 ? ui.choice : ui.choices}
              </Eyebrow>
            </div>
            <div
              role="radiogroup"
              aria-label={question.title || heading || ui.ballotOptions}
              className="mt-3 space-y-2.5"
            >
              {question.candidates.map((candidate, i) => {
                const on = candidate.id === picks[question.id];
                return (
                  <button
                    key={candidate.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={disabled}
                    onClick={() => onPick(question.id, candidate.id)}
                    className={`group flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-colors enabled:cursor-pointer disabled:cursor-default ${
                      on
                        ? "border-accent bg-accent/[0.05] shadow-[0_0_0_3px_rgb(135_28_42/0.12)]"
                        : "border-slate-200 bg-white enabled:hover:border-slate-400"
                    }`}
                  >
                    <BallotBubble checked={on} className="mt-px" />
                    <span className="min-w-0 flex-1 pt-0.5">
                      <span className="block font-semibold leading-snug text-ink">
                        {candidate.name}
                      </span>
                      {candidate.shortBio ? (
                        <span className="mt-0.5 block text-sm leading-relaxed text-slate-500">
                          {candidate.shortBio}
                        </span>
                      ) : null}
                      {on && candidate.whyElectMe ? (
                        <span className="rise-in mt-3 block border-l-2 border-accent pl-3">
                          <span className="block text-[13px] font-semibold text-ink">
                            {ui.whyChoose}
                          </span>
                          <span className="mt-0.5 block text-sm leading-relaxed text-slate-700">
                            {candidate.whyElectMe}
                          </span>
                        </span>
                      ) : null}
                    </span>
                    {/* Lettered as on a printed ballot. */}
                    <span aria-hidden className="pt-1 font-mono text-xs text-slate-400">
                      {String.fromCharCode(65 + i)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

"use client";

import { useId } from "react";
import { TriangleAlert } from "lucide-react";
import { useI18n } from "@/components/i18n/language-provider";
import { fill } from "@/lib/i18n/ui";
import { FIELD, FIELD_HINT, FIELD_LABEL } from "@/components/admin/panel";
import type { BallotWarning, ParsedBallot } from "@/lib/ballot-text";

/**
 * The ballot as plain text on the left, and on the right what members will
 * see, updated while typing. Built for people who find a form with an input
 * per answer fiddly: they write it like a note and check the preview.
 */
export function BallotTextEditor({
  value,
  onChange,
  parsed,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  parsed: ParsedBallot;
  error?: string;
}) {
  const { t } = useI18n();
  const ui = t.ui;
  const textId = useId();
  const hintId = useId();
  const { questions, warnings } = parsed;
  const many = questions.length > 1;

  const warningText = (w: BallotWarning) =>
    w.kind === "oneAnswer"
      ? fill(ui.warnOneAnswer, { n: w.question })
      : fill(ui.warnDuplicate, { n: w.question, answer: w.answer });

  const example = (text: string) => {
    // Never wipe what someone already wrote with a single tap.
    if (value.trim() && !window.confirm(ui.exampleReplaceConfirm)) return;
    onChange(text);
  };

  return (
    <div className="grid min-w-0 gap-4 md:grid-cols-2">
      <div className="min-w-0">
        <label htmlFor={textId} className={FIELD_LABEL}>
          {ui.ballotTextLabel}
        </label>
        <p id={hintId} className={`${FIELD_HINT} mb-2`}>
          {ui.ballotTextHint}
        </p>
        <textarea
          id={textId}
          aria-describedby={hintId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={ui.ballotTextPlaceholder}
          rows={10}
          spellCheck
          className={`${FIELD} resize-y !px-4 !py-3 !text-base leading-relaxed`}
        />
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => example(ui.exampleYesNoText)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[13px] font-semibold text-slate-600 transition-colors hover:border-slate-950 hover:text-ink"
          >
            {ui.exampleYesNo}
          </button>
          <button
            type="button"
            onClick={() => example(ui.exampleManyText)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[13px] font-semibold text-slate-600 transition-colors hover:border-slate-950 hover:text-ink"
          >
            {ui.exampleMany}
          </button>
        </div>
        {error ? (
          <span className="mt-2 block text-sm text-red-500">{error}</span>
        ) : null}
      </div>

      <section
        aria-label={ui.previewHeading}
        aria-live="polite"
        className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-4"
      >
        <p className="eyebrow mb-3">{ui.previewHeading}</p>
        {questions.length === 0 ? (
          <p className="text-sm text-slate-500">{ui.previewEmpty}</p>
        ) : (
          <ol className="space-y-5">
            {questions.map((question, index) => (
              <li key={index} className="min-w-0">
                <p className="break-words text-base font-semibold leading-snug text-slate-950">
                  {many ? `${index + 1}. ` : ""}
                  {question.title}
                </p>
                <ul className="mt-2 space-y-1.5">
                  {question.options.map((option, i) => (
                    <li
                      key={i}
                      className="flex min-w-0 items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800"
                    >
                      <span
                        aria-hidden
                        className="h-4 w-4 shrink-0 rounded-full border-2 border-slate-300"
                      />
                      <span className="break-words">{option}</span>
                    </li>
                  ))}
                </ul>
                {question.autoYesNo ? (
                  <p className="mt-1.5 text-xs text-slate-500">
                    {ui.autoYesNoNote}
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
        )}

        {warnings.length ? (
          <ul className="mt-4 space-y-1.5">
            {warnings.map((w, i) => (
              <li
                key={i}
                className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900"
              >
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                {warningText(w)}
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </div>
  );
}

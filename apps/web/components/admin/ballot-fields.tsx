"use client";

import type { ReactNode } from "react";
import { ChevronDown, X } from "lucide-react";
import { useI18n } from "@/components/i18n/language-provider";
import { fill } from "@/lib/i18n/ui";
import { FIELD } from "@/components/admin/panel";
import type { OptionRow } from "@/components/admin/ballot-mode";

/*
  The ballot's building blocks, shared by the create and edit forms: one
  card per question, and one row per answer (just a field, or a row that
  opens to the answer's description and reason).
*/

/** Remove an answer: a quiet cross that turns red on hover. */
const REMOVE =
  "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent";

export function OptionEditor({
  row,
  index,
  open,
  onToggle,
  onChange,
  onRemove,
  canRemove,
  hideExtra,
}: {
  row: OptionRow;
  index: number;
  open: boolean;
  onToggle: () => void;
  onChange: (field: keyof Omit<OptionRow, "id">, value: string) => void;
  onRemove: () => void;
  canRemove: boolean;
  hideExtra: boolean;
}) {
  const { t } = useI18n();
  const ui = t.ui;
  const label = row.name.trim() || fill(ui.optionN, { n: index + 1 });
  const remove = (
    <button
      type="button"
      onClick={onRemove}
      disabled={!canRemove}
      className={REMOVE}
      aria-label={fill(ui.removeOptionN, { n: index + 1 })}
    >
      <X aria-hidden className="h-4 w-4" />
    </button>
  );

  // Just the name: one field per answer, nothing around it.
  if (hideExtra) {
    return (
      <div className="flex items-center gap-1.5">
        <input
          className={FIELD}
          placeholder={fill(ui.optionN, { n: index + 1 })}
          value={row.name}
          onChange={(e) => onChange("name", e.target.value)}
          aria-label={fill(ui.optionName, { n: index + 1 })}
        />
        {remove}
      </div>
    );
  }

  // With details: a row that opens to the name, description and reason.
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center gap-1 pr-1.5">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-slate-50"
        >
          <ChevronDown
            aria-hidden
            className={`h-4 w-4 shrink-0 text-slate-400 transition ${open ? "" : "-rotate-90"}`}
          />
          <span className="truncate text-[15px] font-semibold text-ink">{label}</span>
          {!row.name.trim() ? (
            <span className="shrink-0 text-[13px] text-slate-400">{ui.empty}</span>
          ) : null}
        </button>
        {remove}
      </div>

      {open ? (
        <div className="grid gap-3 border-t border-slate-100 bg-slate-50 p-3.5">
          {(
            [
              ["name", ui.name, ui.namePh],
              ["shortBio", ui.descOptional, ui.descOptionPh],
              ["whyElectMe", ui.whyVoteOptional, ui.whyVotePh],
            ] as const
          ).map(([field, fieldLabel, placeholder]) => (
            <label key={field} className="block">
              <span className="mb-1 block text-[13px] font-semibold text-slate-600">
                {fieldLabel}
              </span>
              <input
                className={FIELD}
                placeholder={placeholder}
                value={row[field]}
                onChange={(e) => onChange(field, e.target.value)}
              />
            </label>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** One question of the ballot: its number on a header strip, then the fields. */
export function QuestionCard({
  heading,
  action,
  children,
}: {
  heading: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex min-h-11 items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-4 py-2">
        <p className="text-sm font-semibold text-ink">{heading}</p>
        {action}
      </div>
      <div className="space-y-4 p-4">{children}</div>
    </div>
  );
}

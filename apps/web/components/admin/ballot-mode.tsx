"use client";

import { ListChecks, PenLine } from "lucide-react";
import { useI18n } from "@/components/i18n/language-provider";
import { SEGMENTS, segment } from "@/components/admin/panel";

/**
 * Shared by the create and edit forms: switching between the ballot as plain
 * text and the field-by-field form. Text has no place for an answer's
 * description or reason, so those are kept aside by answer name and put back
 * when the form, or the saved ballot, needs them.
 */

export type BallotMode = "text" | "fields";

export type OptionRow = {
  id: string;
  name: string;
  shortBio: string;
  whyElectMe: string;
};

type OptionDetails = Pick<OptionRow, "shortBio" | "whyElectMe">;
export type DetailsByName = Map<string, OptionDetails>;

const detailsKey = (name: string) => name.trim().toLocaleLowerCase();

export function emptyOptionRow(name = ""): OptionRow {
  return { id: crypto.randomUUID(), name, shortBio: "", whyElectMe: "" };
}

/** Description and reason of every named answer that has one. */
export function collectDetails(rows: OptionRow[]): DetailsByName {
  const details: DetailsByName = new Map();
  for (const row of rows) {
    if (row.name.trim() && (row.shortBio.trim() || row.whyElectMe.trim())) {
      details.set(detailsKey(row.name), {
        shortBio: row.shortBio,
        whyElectMe: row.whyElectMe,
      });
    }
  }
  return details;
}

/** Answers typed as text, as the API wants them, with kept details. */
export function optionsWithDetails(
  options: string[],
  details: DetailsByName,
) {
  return options.map((name) => {
    const kept = details.get(detailsKey(name));
    return {
      name,
      shortBio: kept?.shortBio.trim() ?? "",
      whyElectMe: kept?.whyElectMe.trim() ?? "",
    };
  });
}

/** Form rows for answers typed as text; never fewer than two. */
export function rowsFromOptions(
  options: string[],
  details: DetailsByName,
): OptionRow[] {
  const rows = options.map((name) => ({
    ...emptyOptionRow(name),
    ...details.get(detailsKey(name)),
  }));
  while (rows.length < 2) rows.push(emptyOptionRow());
  return rows;
}

export function BallotModeSwitch({
  mode,
  disabled,
  onText,
  onFields,
}: {
  mode: BallotMode;
  disabled?: boolean;
  onText: () => void;
  onFields: () => void;
}) {
  const { t } = useI18n();
  const ui = t.ui;
  const tabs = [
    { key: "text", label: ui.writeModeTab, Icon: PenLine, go: onText },
    { key: "fields", label: ui.fieldsModeTab, Icon: ListChecks, go: onFields },
  ] as const;

  return (
    <div role="group" aria-label={ui.ballotTextLabel} className={SEGMENTS}>
      {tabs.map(({ key, label, Icon, go }) => (
        <button
          key={key}
          type="button"
          disabled={disabled}
          aria-pressed={mode === key}
          onClick={() => {
            if (mode !== key) go();
          }}
          className={segment(mode === key)}
        >
          <Icon aria-hidden className="h-4 w-4" />
          {label}
        </button>
      ))}
    </div>
  );
}

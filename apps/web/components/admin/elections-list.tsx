"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui";
import { Candidate, Election, ElectionsResult } from "@/lib/types";
import { statusTone } from "@/lib/election-utils";
import { LocalTime } from "@/components/local-time";
import { useI18n } from "@/components/i18n/language-provider";
import { electionStatusLabel } from "@/lib/i18n/ui";
import { PanelEmpty, ROW, ROWS } from "@/components/admin/panel";

function ballotSize(
  election: Election,
  labels: { questions: string; option: string; options: string },
) {
  const groups = election.questions?.length
    ? election.questions
    : [{ candidates: election.candidates }];
  // Open votes come without their tally (sealed until closing), so they
  // show how many members voted instead.
  const votes =
    election.status === "CLOSED"
      ? (groups[0]?.candidates ?? []).reduce(
          (acc: number, candidate: Candidate) =>
            acc + (candidate.votes?.length || 0),
          0,
        )
      : (election.turnout?.voted ?? 0);
  if (groups.length > 1) {
    return { count: groups.length, label: labels.questions, votes };
  }
  const options = groups[0]?.candidates?.length ?? 0;
  return {
    count: options,
    label: options === 1 ? labels.option : labels.options,
    votes,
  };
}

/** The elections of a community as rows of an AdminPanel. */
export function ElectionsList({
  elections,
  communityId,
}: {
  elections: ElectionsResult;
  communityId: string;
}) {
  const { t } = useI18n();
  const ui = t.ui;
  if (!elections.ok) {
    return (
      <p role="alert" className="px-6 py-5 text-sm text-red-600">
        {ui.errorPrefix} {elections.error}
      </p>
    );
  }

  if (elections.elections.length === 0) {
    return <PanelEmpty title={ui.noElections} body={ui.noElectionsBody} />;
  }

  return (
    <ul className={ROWS}>
      {elections.elections.map((election: Election) => {
        const size = ballotSize(election, {
          questions: ui.questionsN.replace("{n}", "").trim(),
          option: ui.option,
          options: ui.options,
        });
        return (
          <li key={election.id}>
            <Link
              href={`/admin/${communityId}/elections/${election.id}`}
              className={`group flex items-center gap-4 transition-colors hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${ROW}`}
            >
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold text-ink sm:truncate">{election.title}</p>
                <p className="mt-0.5 text-sm tabular-nums text-slate-500 sm:truncate">
                  {/* Each part stays whole when the line wraps on a phone. */}
                  <span className="whitespace-nowrap">
                    <LocalTime value={election.startDate} variant="date" />
                  </span>{" "}
                  · <span className="whitespace-nowrap">{size.count} {size.label}</span>{" "}
                  · <span className="whitespace-nowrap">{size.votes} {size.votes === 1 ? ui.vote : ui.votes}</span>
                </p>
              </div>
              <Badge tone={statusTone(election.status)}>
                {electionStatusLabel(ui, election.status)}
              </Badge>
              <ChevronRight
                aria-hidden
                className="hidden h-4 w-4 shrink-0 text-slate-300 transition-colors group-hover:text-ink sm:block"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

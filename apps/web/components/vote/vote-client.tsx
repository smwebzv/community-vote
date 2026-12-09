"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarClock, Lock, ShieldCheck } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { BallotQuestions } from "@/components/vote/ballot-questions";
import type { Election } from "@/lib/types";
import {
  submitVote,
  type submitVoteInitialState,
} from "@/app/actions/vote/actions";
import { LocalTime } from "@/components/local-time";
import type { ElectionPhase } from "@/lib/election-utils";
import { useI18n } from "@/components/i18n/language-provider";
import { fill } from "@/lib/i18n/ui";

function serial(id: string) {
  const digits = id.replace(/\D/g, "");
  const tail = (digits || id).slice(-4).toUpperCase();
  return tail.padStart(4, "0");
}

export function VoteClient({
  election,
  communityId,
  phase,
}: {
  election: Election;
  communityId: string;
  /** Computed on the server from the dates, not just the stored status. */
  phase: ElectionPhase;
}) {
  const questions =
    election.questions?.length
      ? election.questions
      : [
          {
            id: election.id,
            title: "",
            candidates: election.candidates ?? [],
          },
        ];
  // A ballot is secret: after voting the app cannot show the choice back, so
  // the picks always start empty.
  const [picks, setPicks] = useState<Record<string, string>>({});
  const answers = questions.map((question) => ({
    questionId: question.id,
    candidateId: picks[question.id] ?? "",
  }));
  // On a one-question ballot the button names the pick.
  const selected =
    questions.length === 1
      ? (questions[0].candidates.find((c) => c.id === picks[questions[0].id]) ?? null)
      : null;
  const ready = questions.every((question) => picks[question.id]);
  const open = phase === "open";

  const initialState: submitVoteInitialState = {
    success: false,
    message: "",
  };
  const [state, formAction, isPending] = useActionState(
    submitVote,
    initialState,
  );
  const sealed = election.hasVoted || state.success;
  const { t } = useI18n();
  const ui = t.ui;

  return (
    // One ballot in the middle, as on the voting link from the email.
    <main className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-12">
      <Link
        href={communityId ? `/community/${communityId}` : "/my-communities"}
        className="mb-6 flex w-fit items-center gap-2 text-sm font-semibold text-slate-600 transition-colors hover:text-ink"
      >
        <ArrowLeft aria-hidden className="h-4 w-4" />
        {ui.backCommunity}
      </Link>

      <div className="ballot-wrap rise-in">
          <form action={formAction} className="ballot">
            <input type="hidden" name="communityId" value={communityId} />
            <input type="hidden" name="electionId" value={election.id} />
            <input
              type="hidden"
              name="candidateId"
              value={questions.length === 1 ? (picks[questions[0].id] ?? "") : ""}
            />
            {questions.length > 1 ? (
              <input
                type="hidden"
                name="answers"
                value={JSON.stringify(answers)}
              />
            ) : null}

            <div className="ballot-stub">
              <span className="ballot-caps !text-slate-700">{ui.officialBallot}</span>
              <span className="ballot-caps">Nº {serial(election.id)}</span>
            </div>
            <div className="ballot-perforation" />

            <div className="px-5 pb-6 pt-7 sm:px-8 sm:pb-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  tone={open ? "green" : phase === "upcoming" ? "default" : "accent"}
                >
                  {open
                    ? ui.votingOpen
                    : phase === "upcoming"
                      ? ui.opensSoon
                      : ui.votingClosed}
                </Badge>
                {phase === "upcoming" && election.startDate ? (
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <CalendarClock className="h-3.5 w-3.5" />
                    {ui.opens} <LocalTime value={election.startDate} />
                  </span>
                ) : election.endDate ? (
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <CalendarClock className="h-3.5 w-3.5" />
                    {open ? ui.closes : ui.closed}{" "}
                    <LocalTime value={election.endDate} />
                  </span>
                ) : null}
              </div>

              <h1 className="mt-4 font-display text-[1.85rem] font-medium leading-[1.1] tracking-[-0.02em] sm:text-4xl">
                {election.title}
              </h1>
              {election.description ? (
                <p className="mt-3 max-w-prose leading-relaxed text-slate-600">
                  {election.description}
                </p>
              ) : null}

              <BallotQuestions
                questions={questions}
                picks={picks}
                onPick={(questionId, optionId) =>
                  setPicks((current) => ({ ...current, [questionId]: optionId }))
                }
                disabled={sealed || !open}
              />

              <div className="mt-7 border-t-2 border-dashed border-slate-200 pt-6">
                {sealed ? (
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="stamp stamp-in">
                      <ShieldCheck className="h-4 w-4" />
                      {ui.voteRecorded}
                    </span>
                    <p className="text-sm text-slate-500">
                      {ui.ballotCounted}
                    </p>
                  </div>
                ) : !open ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="font-semibold text-slate-900">
                      {phase === "upcoming"
                        ? ui.notOpenYet
                        : ui.electionClosed}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {phase === "upcoming" ? (
                        <>
                          {ui.voteFrom}{" "}
                          <LocalTime value={election.startDate} />.
                        </>
                      ) : (
                        <>
                          {ui.closed} <LocalTime value={election.endDate} />.
                        </>
                      )}
                    </p>
                  </div>
                ) : (
                  <>
                    <Button
                      variant="accent"
                      className="flex w-full items-center justify-center gap-2 py-3.5 text-base"
                      type="submit"
                      disabled={isPending || !ready}
                    >
                      <Lock className="h-4 w-4" />
                      {isPending
                        ? ui.casting
                        : ready && questions.length === 1 && selected
                          ? fill(ui.castFor, { name: selected.name })
                          : ready
                            ? ui.castBallot
                            : ui.answerEvery}
                    </Button>
                    <p className="mt-3 text-center text-xs leading-relaxed text-slate-500">
                      {ui.oneBallot}
                    </p>
                  </>
                )}

                {state.message ? (
                  <div
                    role="alert"
                    className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4"
                  >
                    <p className="text-sm font-semibold text-red-600">
                      {state.message}
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          </form>
        </div>

    </main>
  );
}

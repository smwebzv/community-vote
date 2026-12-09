"use client";

import { useState, useTransition } from "react";
import { CalendarClock, Lock, ShieldCheck } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { BallotQuestions } from "@/components/vote/ballot-questions";
import { LocalDate } from "@/components/vote/local-date";
import { castInviteVote } from "@/app/actions/vote/invite/actions";
import { useI18n } from "@/components/i18n/language-provider";
import { fill } from "@/lib/i18n/ui";
import type {
  InviteCandidate,
  InviteQuestion,
} from "@community-vote/shared";

export type { InviteCandidate, InviteQuestion };

type Props = {
  token: string;
  voterName: string;
  communityTitle: string;
  election: {
    title: string;
    description: string | null;
    endDate: string | null;
  };
  candidates: InviteCandidate[];
  questions?: InviteQuestion[];
};

export function InviteBallot({
  token,
  voterName,
  communityTitle,
  election,
  candidates,
  questions,
}: Props) {
  const ballotQuestions = questions?.length
    ? questions
    : [{ id: "only", title: "", candidates }];
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const { t } = useI18n();
  const ui = t.ui;
  const ready = ballotQuestions.every((question) => picks[question.id]);
  // On a one-question ballot the button names the pick.
  const selected =
    ballotQuestions.length === 1
      ? (ballotQuestions[0].candidates.find((c) => c.id === picks[ballotQuestions[0].id]) ?? null)
      : null;

  const cast = () => {
    if (!ready) return;
    setError(null);
    startTransition(async () => {
      const res = await castInviteVote(
        token,
        ballotQuestions.length === 1
          ? picks[ballotQuestions[0].id]
          : ballotQuestions.map((question) => ({
              questionId: question.id,
              candidateId: picks[question.id],
            })),
      );
      if (res.ok) setDone(true);
      else setError(res.error ?? ui.voteFail);
    });
  };

  if (done) {
    return (
      <InviteStatus
        tone="success"
        title={ui.thanksVoted}
        message={fill(ui.ballotRecorded, { title: election.title })}
        voterName={voterName}
        communityTitle={communityTitle}
      />
    );
  }

  return (
    <div className="ballot-wrap rise-in">
      <div className="ballot">
        <div className="ballot-stub">
          <span className="ballot-caps !text-slate-700">{ui.officialBallot}</span>
          <span className="ballot-caps truncate">{communityTitle}</span>
        </div>
        <div className="ballot-perforation" />

        <div className="px-5 pb-6 pt-7 sm:px-8 sm:pb-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="green">{ui.votingOpen}</Badge>
            {election.endDate ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <CalendarClock className="h-3.5 w-3.5" />
                {ui.closes} <LocalDate value={election.endDate} />
              </span>
            ) : null}
          </div>

          <p className="mt-5 text-sm text-slate-500">
            {fill(ui.hiBallot, { name: voterName.split(" ")[0] || voterName })}
          </p>
          <h1 className="mt-1 font-display text-[1.85rem] font-medium leading-[1.1] tracking-[-0.02em] sm:text-4xl">
            {election.title}
          </h1>
          {election.description ? (
            <p className="mt-3 max-w-prose leading-relaxed text-slate-600">
              {election.description}
            </p>
          ) : null}

          <BallotQuestions
            questions={ballotQuestions}
            picks={picks}
            onPick={(questionId, optionId) =>
              setPicks((current) => ({ ...current, [questionId]: optionId }))
            }
            disabled={pending}
          />

          <div className="mt-7 border-t-2 border-dashed border-slate-200 pt-6">
            <Button
              variant="accent"
              className="flex w-full items-center justify-center gap-2 py-3.5 text-base"
              type="button"
              onClick={cast}
              disabled={pending || !ready}
            >
              <Lock className="h-4 w-4" />
              {pending
                ? ui.casting
                : ready && ballotQuestions.length === 1 && selected
                  ? fill(ui.castFor, { name: selected.name })
                  : ready
                    ? ui.castBallot
                    : ui.answerEvery}
            </Button>
            <p className="mt-3 text-center text-xs leading-relaxed text-slate-500">
              {ui.oneBallot}
            </p>

            {error ? (
              <p
                role="alert"
                className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-600"
              >
                {error}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Result card: already voted, expired, invalid link, not open yet. */
export function InviteStatus({
  tone,
  title,
  message,
  voterName,
  communityTitle,
}: {
  tone: "success" | "neutral";
  title: string;
  message: string;
  voterName?: string;
  communityTitle?: string;
}) {
  const { t } = useI18n();
  const ui = t.ui;
  return (
    <div className="ballot-wrap rise-in">
      <div className="ballot">
        <div className="ballot-stub">
          <span className="ballot-caps !text-slate-700">{ui.officialBallot}</span>
          <span className="ballot-caps truncate">{communityTitle ?? ""}</span>
        </div>
        <div className="ballot-perforation" />
        <div className="px-5 pb-8 pt-8 sm:px-8 sm:pb-10">
          {tone === "success" ? (
            <span className="stamp stamp-in">
              <ShieldCheck className="h-4 w-4" />
              {ui.voteRecorded}
            </span>
          ) : null}
          <h1 className="mt-5 font-display text-[1.85rem] font-medium leading-[1.1] tracking-[-0.02em] sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 max-w-prose leading-relaxed text-slate-600">
            {message}
          </p>
        </div>
      </div>
    </div>
  );
}

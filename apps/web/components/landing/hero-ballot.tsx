"use client";

import { useState } from "react";
import { Lock, RotateCcw } from "lucide-react";
import { BallotBubble } from "@/components/ui";
import { track } from "@/lib/analytics";
import { useI18n } from "@/components/i18n/language-provider";

type Phase = "vote" | "sealed" | "results";

export function HeroBallot() {
  const [phase, setPhase] = useState<Phase>("vote");
  const [picked, setPicked] = useState<string | null>(null);
  const { t } = useI18n();
  const OPTIONS = [
    { id: "now", label: t.ballot.optNow, caption: t.ballot.optNowCap, pct: 58 },
    { id: "later", label: t.ballot.optLater, caption: t.ballot.optLaterCap, pct: 25 },
    { id: "no", label: t.ballot.optNo, caption: t.ballot.optNoCap, pct: 17 },
  ] as const;

  const pick = (id: string) => {
    if (phase !== "vote") return;
    setPicked(id);
  };

  const cast = () => {
    if (!picked) return;
    track("demo_ballot_cast");
    setPhase("sealed");
  };

  const reset = () => {
    setPicked(null);
    setPhase("vote");
  };

  return (
    <div className="ballot-wrap relative min-w-0 text-slate-950">
      <div className="ballot">
        <div className="ballot-stub">
          <span className="ballot-caps !text-slate-700">
            {phase === "results" ? t.ballot.result : t.ballot.official}
          </span>
          <span className="ballot-caps">{t.ballot.demo}</span>
        </div>
        <div className="ballot-perforation" />

        <div className="flex flex-col gap-4 px-5 pb-6 pt-7 sm:px-7 sm:pb-7">
          <div>
            <p className="ballot-caps">
              {t.ballot.community} ·{" "}
              {phase === "results" ? t.ballot.closed : t.ballot.ends}
            </p>
            <p className="mt-2 font-display text-[1.45rem] font-semibold leading-[1.15] tracking-[-0.015em] sm:text-[1.65rem]">
              {t.ballot.question}
            </p>
          </div>

          {/* All phases share one grid cell. The vote panel is always
              rendered (hidden once cast) so it reserves the tallest height
              and the card never changes size between phases. */}
          <div className="grid">
            <div
              className={`col-start-1 row-start-1 flex flex-col gap-3 ${
                phase === "vote" ? "" : "invisible"
              }`}
              aria-hidden={phase !== "vote"}
              inert={phase !== "vote"}
            >
              <p className="border-b border-slate-200 pb-2 ballot-caps !text-slate-950">
                {t.ballot.mark}
              </p>
              <div role="radiogroup" className="flex flex-col gap-2">
                {OPTIONS.map((option) => {
                  const on = picked === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => pick(option.id)}
                      className={`group flex w-full cursor-pointer items-center gap-3.5 rounded-2xl border p-3 text-left transition-colors ${
                        on
                          ? "border-accent bg-accent/[0.06] shadow-[0_0_0_3px_rgb(135_28_42/0.12)]"
                          : "border-slate-200 bg-white hover:border-slate-950"
                      }`}
                    >
                      <BallotBubble checked={on} />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">{option.label}</p>
                        <p className="text-[12.5px] leading-snug text-slate-500">
                          {option.caption}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={cast}
                disabled={!picked}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors enabled:cursor-pointer enabled:hover:bg-accent/90 disabled:bg-slate-200 disabled:text-slate-500"
              >
                <Lock className="h-4 w-4" />
                {picked ? t.ballot.cast : t.ballot.pick}
              </button>
              <p className="text-center text-xs text-slate-500">
                {t.ballot.liveDemo}
              </p>
            </div>

            {phase === "sealed" ? (
              <div className="col-start-1 row-start-1 flex flex-col items-start justify-center gap-5 border-t-2 border-dashed border-slate-200 pt-5">
                <span className="stamp stamp-in">{t.ballot.sealed}</span>
                <p className="text-[13.5px] leading-relaxed text-slate-600">
                  {t.ballot.sealedBody}
                </p>
                <dl className="grid w-full grid-cols-3 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 text-left">
                  {[
                    [t.ballot.receipt, "A7F3-9C21"],
                    [t.ballot.counted, "1 of 12"],
                    [t.ballot.tallyOpens, "Aug 22"],
                  ].map(([k, v]) => (
                    <div key={k} className="bg-white px-3 py-2.5">
                      <dt className="ballot-caps">{k}</dt>
                      <dd className="mt-1 font-mono text-[13px] font-semibold tabular-nums">
                        {v}
                      </dd>
                    </div>
                  ))}
                </dl>
                <button
                  type="button"
                  onClick={() => setPhase("results")}
                  className="inline-flex cursor-pointer items-center rounded-2xl bg-accent px-4 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-wine-deep"
                >
                  {t.ballot.fastForward}
                </button>
              </div>
            ) : null}

            {phase === "results" ? (
              <div className="col-start-1 row-start-1 flex flex-col justify-between gap-3.5">
                {OPTIONS.map((option, i) => {
                  const won = option.id === "now";
                  const yours = option.id === picked;
                  return (
                    <div key={option.id} className="min-w-0">
                      <div className="mb-1.5 flex items-center justify-between gap-2 text-[13px] font-semibold">
                        <span className="truncate">
                          {option.label}
                          {yours ? (
                            <span className="ml-2 font-mono text-[10px] font-medium uppercase tracking-widest text-accent">
                              {t.ballot.yourVote}
                            </span>
                          ) : null}
                        </span>
                        <span className="font-mono tabular-nums">
                          {option.pct}%
                        </span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`bar-grow h-full rounded-full ${won ? "bg-accent" : "bg-slate-300"}`}
                          style={{
                            width: `${option.pct}%`,
                            animationDelay: `${i * 120}ms`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
                <div className="mt-1 flex items-center justify-between gap-3 border-t-2 border-dashed border-slate-200 pt-4">
                  <span className="stamp stamp-in !text-[0.7rem]">{t.ballot.carried}</span>
                  <button
                    type="button"
                    onClick={reset}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-slate-950"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {t.ballot.tryAgain}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

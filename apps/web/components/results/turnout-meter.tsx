"use client";

import type { Turnout } from "@/lib/types";
import { useI18n } from "@/components/i18n/language-provider";
import { fill } from "@/lib/i18n/ui";

type Props = {
  turnout?: Turnout | null;
  compact?: boolean;
  tone?: "light" | "dark";
  /** No frame of its own, for use inside a panel that already has one. */
  bare?: boolean;
};

export function TurnoutMeter({
  turnout,
  compact = false,
  tone = "light",
  bare = false,
}: Props) {
  const { t } = useI18n();
  const ui = t.ui;
  if (!turnout || turnout.eligible <= 0) return null;

  const { eligible, voted, percent } = turnout;
  const left = Math.max(0, eligible - voted);
  const dark = tone === "dark";

  if (compact) {
    return (
      <div className={dark ? "text-white" : ""}>
        <div className="flex items-baseline justify-between gap-3">
          <p
            className={`text-sm font-semibold ${
              dark ? "text-white" : "text-slate-950"
            }`}
          >
            {fill(ui.votedOfShort, { voted, eligible })}
          </p>
          <p
            className={`font-display text-lg font-medium tabular-nums ${
              dark ? "text-white" : "text-slate-950"
            }`}
          >
            {percent}%
          </p>
        </div>
        <div
          className={`mt-2 h-1.5 overflow-hidden rounded-full ${
            dark ? "bg-white/15" : "bg-slate-100"
          }`}
        >
          <div
            className={`bar-grow h-full rounded-full ${
              dark ? "bg-white" : "bg-accent"
            }`}
            style={{ width: `${Math.min(100, percent)}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={
        bare
          ? ""
          : `rounded-2xl border p-5 ${
              dark
                ? "border-white/10 bg-white/5"
                : "border-slate-200 bg-white shadow-[0_1px_2px_rgb(48_36_32/0.04)]"
            }`
      }
    >
      <p className={`eyebrow ${dark ? "!text-slate-400" : ""}`}>{ui.turnoutLabel}</p>
      <div className="mt-2 flex items-end justify-between gap-4">
        <p className={dark ? "text-slate-300" : "text-slate-600"}>
          <span
            className={`font-display text-3xl font-medium tracking-tight ${
              dark ? "text-white" : "text-slate-950"
            }`}
          >
            {voted}
          </span>
          <span className={dark ? "text-slate-400" : "text-slate-400"}>
            {" "}
            {fill(ui.ofN, { n: eligible })}
          </span>
          <span className="mt-1 block text-sm">
            {voted === 1 ? ui.memberVoted : ui.membersVoted}
          </span>
        </p>
        <p
          className={`font-display text-4xl font-medium leading-none tracking-tight tabular-nums ${
            dark ? "text-white" : "text-slate-950"
          }`}
        >
          {percent}%
        </p>
      </div>
      <div
        className={`mt-4 h-2.5 overflow-hidden rounded-full ${
          dark ? "bg-white/15" : "bg-slate-100"
        }`}
      >
        <div
          className={`bar-grow h-full rounded-full ${
            dark ? "bg-white" : "bg-accent"
          }`}
          style={{ width: `${Math.min(100, percent)}%` }}
        />
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
        {[
          [ui.votedCol, voted],
          [ui.eligibleCol, eligible],
          [ui.leftCol, left],
        ].map(([label, value]) => (
          <div key={label}>
            <dt
              className={`eyebrow !text-xs ${dark ? "!text-slate-400" : ""}`}
            >
              {label}
            </dt>
            <dd
              className={`mt-0.5 font-display text-lg font-medium tabular-nums ${
                dark ? "text-white" : "text-slate-950"
              }`}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

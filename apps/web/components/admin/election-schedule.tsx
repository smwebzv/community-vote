"use client";

import { useState, useSyncExternalStore } from "react";
import { ArrowRight, CalendarClock, Info, Timer, Zap } from "lucide-react";
import {
  DateTimePicker,
  parseValue,
  toNaive,
} from "@/components/date-time-picker";
import { useI18n } from "@/components/i18n/language-provider";
import { fill } from "@/lib/i18n/ui";
import { localeTag } from "@/lib/i18n/config";
import { SEGMENTS, segment } from "@/components/admin/panel";

/*
 * The pickers work on "naive" wall-clock strings in the admin's own time zone
 * (what they see on screen). What leaves this component are real instants
 * (ISO strings), so the server never has to guess a time zone.
 */

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

const LENGTHS = [
  { key: "hours6" as const, ms: 6 * HOUR },
  { key: "day1" as const, ms: DAY },
  { key: "days3" as const, ms: 3 * DAY },
  { key: "week1" as const, ms: 7 * DAY },
  { key: "weeks2" as const, ms: 14 * DAY },
];

const pad = (n: number) => String(n).padStart(2, "0");

/** Local wall-clock digits of an instant, as a naive string. */
function toLocalNaive(ms: number) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Naive local string -> the real instant it means for this admin. */
const localToMs = (naive: string) => new Date(naive).getTime();
/** Naive string -> a ms value that is only good for adding/subtracting. */
const naiveMs = (naive: string) => parseValue(naive)!.getTime();
const fromNaiveMs = (ms: number) => toNaive(new Date(ms));

function tomorrowAt(hour: number) {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(hour, 0, 0, 0);
  return d.getTime();
}

function formatLength(ms: number, day: string, days: string) {
  const mins = Math.round(ms / 60_000);
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  return [d && `${d} ${d > 1 ? days : day}`, h && `${h} h`, m && `${m} min`]
    .filter(Boolean)
    .join(" ");
}

const when = (naive: string, tag: string) =>
  parseValue(naive)!.toLocaleString(tag, {
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });

const subscribe = () => () => {};

type Mode = "now" | "later";

type Props = {
  /** Existing election (ISO). Without it the form starts as "open now". */
  defaultStart?: string;
  defaultEnd?: string;
  startError?: string;
  endError?: string;
};

export function ElectionSchedule(props: Props) {
  // Time zones only exist in the browser, so nothing date-shaped is rendered
  // on the server. (The edit page is server-rendered.)
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  if (!mounted) {
    return (
      <div aria-hidden className="h-72 animate-pulse rounded-2xl bg-slate-50" />
    );
  }
  return <Schedule {...props} />;
}

function Schedule({ defaultStart, defaultEnd, startError, endError }: Props) {
  const { t, locale } = useI18n();
  const ui = t.ui;
  const tag = localeTag(locale);
  const editing = Boolean(defaultStart && defaultEnd);
  const [openedAt] = useState(() => Date.now());
  const [mode, setMode] = useState<Mode>(editing ? "later" : "now");

  const [start, setStart] = useState(() => {
    const given = defaultStart ? Date.parse(defaultStart) : NaN;
    return toLocalNaive(Number.isNaN(given) ? tomorrowAt(9) : given);
  });
  const [end, setEnd] = useState(() => {
    const given = defaultEnd ? Date.parse(defaultEnd) : NaN;
    if (!Number.isNaN(given)) return toLocalNaive(given);
    return toLocalNaive(openedAt + 3 * DAY);
  });

  const nowNaive = toLocalNaive(openedAt);
  const effectiveStart = mode === "now" ? nowNaive : start;
  const length = naiveMs(end) - naiveMs(effectiveStart);
  const valid = length > 0;
  const startInPast = mode === "later" && localToMs(start) < openedAt && valid;
  const alreadyOver = mode === "later" && valid && localToMs(end) <= openedAt;

  const chooseMode = (next: Mode) => {
    if (next === mode) return;
    if (next === "now") {
      // Keep the chosen end unless it has already passed.
      if (naiveMs(end) <= naiveMs(nowNaive)) {
        setEnd(fromNaiveMs(naiveMs(nowNaive) + 3 * DAY));
      }
    } else {
      // Scheduling: start tomorrow morning, same voting length as before.
      const keep = valid ? length : 3 * DAY;
      const nextStart = toLocalNaive(tomorrowAt(9));
      setStart(nextStart);
      setEnd(fromNaiveMs(naiveMs(nextStart) + keep));
    }
    setMode(next);
  };

  // Moving the start moves the end with it, so the length stays the same.
  const changeStart = (next: string) => {
    const keep = valid ? length : DAY;
    setStart(next);
    setEnd(fromNaiveMs(naiveMs(next) + keep));
  };

  const iso = (naive: string) => new Date(naive).toISOString();
  const endIso = Number.isNaN(localToMs(end)) ? "" : iso(end);

  return (
    <div className="min-w-0">
      {/* The server opens a "now" vote at the moment it receives it. */}
      <input type="hidden" name="startMode" value={mode} readOnly />
      <input
        type="hidden"
        name="startDate"
        value={mode === "now" ? new Date(openedAt).toISOString() : iso(start)}
        readOnly
      />
      <input type="hidden" name="endDate" value={endIso} readOnly />

      <div
        role="radiogroup"
        aria-label={ui.whenStart}
        className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1"
      >
        {(
          [
            ["now", ui.openNow, ui.openNowHint, Zap],
            ["later", ui.schedule, ui.scheduleHint, CalendarClock],
          ] as const
        ).map(([value, label, hint, Icon]) => {
          const on = mode === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => chooseMode(value)}
              className={`flex cursor-pointer items-center gap-3 rounded-lg px-3.5 py-2.5 text-left transition-colors ${
                on
                  ? "bg-white shadow-[0_1px_2px_rgb(48_36_32/0.12)]"
                  : "text-slate-600 hover:text-ink"
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${on ? "text-accent" : "text-slate-400"}`}
              />
              <span className="min-w-0">
                <span
                  className={`block text-sm font-semibold ${on ? "text-slate-950" : ""}`}
                >
                  {label}
                </span>
                <span className="hidden truncate text-xs text-slate-500 sm:block">
                  {hint}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid min-w-0 items-start gap-3 sm:grid-cols-[1fr_auto_1fr]">
        <div className="min-w-0">
          {mode === "now" ? (
            <div>
              <span className="mb-2 block text-sm font-semibold text-ink">
                {ui.starts}
              </span>
              {/* Same height as the end date's field next to it. */}
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-accent ring-1 ring-slate-200">
                  <Zap aria-hidden className="h-[18px] w-[18px]" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ink">
                    {ui.rightNow}
                  </span>
                  <span className="block text-[13px] text-slate-500">
                    {ui.whenYouSave}
                  </span>
                </span>
              </div>
            </div>
          ) : (
            <>
              <DateTimePicker
                label={ui.starts}
                value={start}
                onChange={changeStart}
                invalid={Boolean(startError)}
              />
              {startError ? (
                <span className="mt-1 block text-sm text-red-500">
                  {startError}
                </span>
              ) : null}
            </>
          )}
        </div>
        <ArrowRight
          aria-hidden
          className="mt-[2.6rem] hidden h-4 w-4 text-slate-300 sm:block"
        />
        <div className="min-w-0">
          <DateTimePicker
            label={ui.ends}
            value={end}
            onChange={setEnd}
            min={effectiveStart}
            invalid={Boolean(endError) || !valid}
          />
          {endError ? (
            <span className="mt-1 block text-sm text-red-500">{endError}</span>
          ) : null}
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-center gap-2 text-sm">
          <Timer
            className={`h-4 w-4 ${valid ? "text-slate-400" : "text-red-500"}`}
          />
          {valid ? (
            <span className="text-slate-600">
              {fill(ui.openFor, {
                length: formatLength(length, ui.dayWord, ui.daysWord),
              })}
            </span>
          ) : (
            <span className="font-semibold text-red-600">
              {ui.endAfterStart}
            </span>
          )}
        </div>
        <div className={`mt-2.5 ${SEGMENTS}`}>
          {LENGTHS.map((l) => {
            const active = valid && length === l.ms;
            return (
              <button
                key={l.key}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  setEnd(fromNaiveMs(naiveMs(effectiveStart) + l.ms))
                }
                className={segment(active)}
              >
                {ui[l.key]}
              </button>
            );
          })}
        </div>
      </div>

      {valid ? (
        <p
          className={`mt-3 flex gap-2 text-sm leading-relaxed ${
            startInPast || alreadyOver ? "text-amber-700" : "text-slate-500"
          }`}
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {alreadyOver
              ? ui.pastClosed
              : startInPast
                ? ui.startPast
                : mode === "now"
                  ? ui.opensOnSave
                  : fill(ui.nobodyBefore, { when: when(start, tag) })}{" "}
            {alreadyOver ? null : fill(ui.afterLinks, { when: when(end, tag) })}
          </span>
        </p>
      ) : null}
    </div>
  );
}

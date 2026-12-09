"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { CalendarDays, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { useI18n } from "@/components/i18n/language-provider";
import { localeTag } from "@/lib/i18n/config";

/*
 * Dates here are "naive" wall-clock strings (YYYY-MM-DDTHH:mm), exactly what
 * <input type="datetime-local"> used to submit. All arithmetic happens in UTC
 * space on purpose: no browser timezone or DST can shift what the admin sees.
 */

const pad = (n: number) => String(n).padStart(2, "0");
const DAY = 86_400_000;

export function toNaive(d: Date) {
  return d.toISOString().slice(0, 16);
}

/**
 * Accepts a naive string or an ISO string from the API. Zoned values are read
 * by their UTC digits, which is how the rest of the app displays them.
 */
export function parseValue(value?: string | null): Date | null {
  if (!value) return null;
  const zoned = /(?:[zZ]|[+-]\d{2}:?\d{2})$/.test(value);
  const d = zoned ? new Date(value) : new Date(`${value.slice(0, 16)}:00Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

const dayLabel = (d: Date, tag: string) =>
  d.toLocaleDateString(tag, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

const monthLabel = (year: number, month: number, tag: string) =>
  new Date(Date.UTC(year, month, 1)).toLocaleDateString(tag, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
const QUICK_TIMES = ["08:00", "12:00", "18:00", "20:00"];
const POPOVER_W = 320;

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Earliest selectable moment (naive string). */
  min?: string;
  invalid?: boolean;
};

export function DateTimePicker({
  label,
  value,
  onChange,
  min,
  invalid,
}: Props) {
  const { t, locale } = useI18n();
  const ui = t.ui;
  const tag = localeTag(locale);
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  const current = parseValue(value) ?? new Date();
  const minDate = parseValue(min);
  const [view, setView] = useState({
    year: current.getUTCFullYear(),
    month: current.getUTCMonth(),
  });

  const place = useCallback(() => {
    const trigger = triggerRef.current;
    const pop = popRef.current;
    if (!trigger || !pop) return;
    const r = trigger.getBoundingClientRect();
    const h = pop.offsetHeight;
    const w = Math.min(POPOVER_W, window.innerWidth - 16);
    const left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8));
    const below = r.bottom + 8;
    const top =
      below + h <= window.innerHeight - 8
        ? below
        : Math.max(8, r.top - h - 8);
    setPos({ top, left });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, place, view]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (popRef.current?.contains(t) || triggerRef.current?.contains(t)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const toggle = () => {
    if (open) return setOpen(false);
    const d = parseValue(value) ?? new Date();
    setView({ year: d.getUTCFullYear(), month: d.getUTCMonth() });
    setPos(null);
    setOpen(true);
  };

  const emit = (d: Date) => {
    if (minDate && d < minDate) d = minDate;
    onChange(toNaive(d));
  };

  const pickDay = (y: number, m: number, day: number) =>
    emit(
      new Date(
        Date.UTC(y, m, day, current.getUTCHours(), current.getUTCMinutes()),
      ),
    );

  const setTime = (h: number, min: number) =>
    emit(
      new Date(
        Date.UTC(
          current.getUTCFullYear(),
          current.getUTCMonth(),
          current.getUTCDate(),
          h,
          min,
        ),
      ),
    );

  const shiftMonth = (delta: number) =>
    setView((v) => {
      const d = new Date(Date.UTC(v.year, v.month + delta, 1));
      return { year: d.getUTCFullYear(), month: d.getUTCMonth() };
    });

  // 6 weeks, Monday first.
  const first = new Date(Date.UTC(view.year, view.month, 1));
  const startOffset = (first.getUTCDay() + 6) % 7;
  const cells = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(first.getTime() + (i - startOffset) * DAY);
    return d;
  });

  const now = new Date();
  const todayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  const minDay = minDate
    ? Date.UTC(
        minDate.getUTCFullYear(),
        minDate.getUTCMonth(),
        minDate.getUTCDate(),
      )
    : null;

  const hour = current.getUTCHours();
  const minute = current.getUTCMinutes();
  const minutes = Array.from({ length: 12 }, (_, i) => i * 5);
  if (!minutes.includes(minute)) minutes.push(minute);
  minutes.sort((a, b) => a - b);

  const selectClass =
    "rounded-lg border border-slate-200 bg-white px-2 py-1.5 font-mono text-sm text-slate-900 outline-none focus:border-slate-950";

  return (
    <div>
      <span
        id={`${id}-label`}
        className="mb-2 block text-sm font-semibold text-ink"
      >
        {label}
      </span>

      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={toggle}
        className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border bg-white px-3.5 py-2.5 text-left transition focus:outline-none focus-visible:ring-4 focus-visible:ring-accent/15 ${
          invalid
            ? "border-red-300"
            : open
              ? "border-accent ring-4 ring-accent/15"
              : "border-slate-300 hover:border-slate-400"
        }`}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
          <CalendarDays className="h-[18px] w-[18px]" />
        </span>
        <span id={`${id}-value`} className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-slate-950">
            {dayLabel(current, tag)}
          </span>
          <span className="block text-[13px] tabular-nums text-slate-500">
            {pad(hour)}:{pad(minute)}
          </span>
        </span>
      </button>

      {open && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={popRef}
              role="dialog"
              aria-label={`Choose ${label.toLowerCase()}`}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  // Close only the picker, not the modal underneath.
                  e.stopPropagation();
                  setOpen(false);
                  triggerRef.current?.focus();
                }
              }}
              style={{
                position: "fixed",
                top: pos?.top ?? 0,
                left: pos?.left ?? 0,
                width: Math.min(POPOVER_W, window.innerWidth - 16),
                visibility: pos ? "visible" : "hidden",
              }}
              className="z-[70] rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_24px_48px_-16px_rgb(48_36_32/0.35)]"
            >
              <div className="mb-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  aria-label={ui.prevMonth}
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-950"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <p className="font-display text-base font-medium text-slate-950">
                  {monthLabel(view.year, view.month, tag)}
                </p>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  aria-label={ui.nextMonth}
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-950"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-7 text-center">
                {ui.weekdays.map((d) => (
                  <span key={d} className="eyebrow pb-1 !text-xs">
                    {d}
                  </span>
                ))}
                {cells.map((d) => {
                  const y = d.getUTCFullYear();
                  const m = d.getUTCMonth();
                  const n = d.getUTCDate();
                  const outside = m !== view.month;
                  const selected =
                    y === current.getUTCFullYear() &&
                    m === current.getUTCMonth() &&
                    n === current.getUTCDate();
                  const isToday = `${y}-${m}-${n}` === todayKey;
                  const disabled =
                    minDay !== null && Date.UTC(y, m, n) < minDay;
                  return (
                    <button
                      key={d.getTime()}
                      type="button"
                      disabled={disabled}
                      onClick={() => pickDay(y, m, n)}
                      aria-label={dayLabel(d, tag)}
                      aria-pressed={selected}
                      className={`mx-auto my-0.5 flex h-9 w-9 items-center justify-center rounded-full text-sm transition ${
                        selected
                          ? "bg-slate-950 font-semibold text-white"
                          : disabled
                            ? "cursor-not-allowed text-slate-300 line-through decoration-slate-200"
                            : outside
                              ? "text-slate-400 hover:bg-slate-100"
                              : "text-slate-800 hover:bg-slate-100"
                      } ${
                        isToday && !selected
                          ? "ring-1 ring-inset ring-accent"
                          : ""
                      }`}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-slate-400" />
                  <select
                    aria-label={ui.hour}
                    value={hour}
                    onChange={(e) => setTime(Number(e.target.value), minute)}
                    className={selectClass}
                  >
                    {Array.from({ length: 24 }, (_, h) => (
                      <option key={h} value={h}>
                        {pad(h)}
                      </option>
                    ))}
                  </select>
                  <span className="font-mono text-slate-400">:</span>
                  <select
                    aria-label={ui.minute}
                    value={minute}
                    onChange={(e) => setTime(hour, Number(e.target.value))}
                    className={selectClass}
                  >
                    {minutes.map((m) => (
                      <option key={m} value={m}>
                        {pad(m)}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="ml-auto rounded-full bg-accent px-4 py-1.5 text-sm font-semibold text-cream transition hover:bg-wine-deep"
                  >
                    {ui.done}
                  </button>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {QUICK_TIMES.map((t) => {
                    const [h, m] = t.split(":").map(Number);
                    const active = h === hour && m === minute;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTime(h, m)}
                        className={`rounded-full border px-2.5 py-1 font-mono text-xs transition ${
                          active
                            ? "border-slate-950 bg-slate-950 text-white"
                            : "border-slate-200 text-slate-600 hover:border-slate-400"
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

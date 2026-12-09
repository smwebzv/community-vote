"use client";

import { useSyncExternalStore } from "react";
import { useI18n } from "@/components/i18n/language-provider";
import { localeTag } from "@/lib/i18n/config";

/*
 * Election dates are real instants (ISO strings). They are shown in the
 * visitor's own time zone, which only the browser knows: until it mounts we
 * print the same instant in UTC so the server HTML and the first client render
 * agree, then switch to local time.
 */

const subscribe = () => () => {};
function useMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

export type TimeVariant = "full" | "short" | "date" | "stamp";

const OPTIONS: Record<TimeVariant, Intl.DateTimeFormatOptions> = {
  full: {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  },
  short: {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  },
  date: { day: "numeric", month: "long", year: "numeric" },
  // For records: unambiguous on paper, so the time zone is printed too.
  stamp: {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  },
};

function format(
  date: Date,
  variant: TimeVariant,
  mounted: boolean,
  tag: string,
) {
  return mounted
    ? date.toLocaleString(tag, OPTIONS[variant])
    : date.toLocaleString(tag, { ...OPTIONS[variant], timeZone: "UTC" });
}

const parse = (value?: string | null) => {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

export function LocalTime({
  value,
  variant = "full",
}: {
  value?: string | null;
  variant?: TimeVariant;
}) {
  const mounted = useMounted();
  const { locale } = useI18n();
  const tag = localeTag(locale);
  const date = parse(value);
  if (!date) return value ? <>{value}</> : null;
  return <time dateTime={date.toISOString()}>{format(date, variant, mounted, tag)}</time>;
}

export function LocalRange({
  start,
  end,
  variant = "short",
}: {
  start?: string | null;
  end?: string | null;
  variant?: TimeVariant;
}) {
  const mounted = useMounted();
  const { locale } = useI18n();
  const tag = localeTag(locale);
  const a = parse(start);
  const b = parse(end);
  if (!a || !b) return null;
  return (
    <>
      <time dateTime={a.toISOString()}>{format(a, variant, mounted, tag)}</time>
      {" → "}
      <time dateTime={b.toISOString()}>{format(b, variant, mounted, tag)}</time>
    </>
  );
}

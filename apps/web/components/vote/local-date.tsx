"use client";

import { LocalTime } from "@/components/local-time";

/** Renders a date in the visitor's own time zone (the server runs in UTC). */
export function LocalDate({ value }: { value: string | null }) {
  return <LocalTime value={value} variant="full" />;
}

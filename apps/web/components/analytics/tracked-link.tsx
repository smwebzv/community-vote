"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { track } from "@/lib/analytics";

/** A normal link that also reports a click event (no-op without consent). */
export function TrackedLink({
  event,
  eventParams,
  onClick,
  ...props
}: ComponentProps<typeof Link> & {
  event: string;
  eventParams?: Parameters<typeof track>[1];
}) {
  return (
    <Link
      {...props}
      onClick={(e) => {
        track(event, eventParams);
        onClick?.(e);
      }}
    />
  );
}

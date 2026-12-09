"use client";

import { Printer } from "lucide-react";

/** Opens the browser's print dialog, where "Save as PDF" is one of the printers. */
export function PrintButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex h-10 items-center gap-2 rounded-xl border border-accent bg-white px-4 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-cream"
    >
      <Printer aria-hidden className="h-4 w-4" />
      {label}
    </button>
  );
}

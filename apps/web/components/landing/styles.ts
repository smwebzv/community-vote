/**
 * Shared classes of the home page (the Figma design). A plain module, not
 * "use client", so server components can import it too.
 */
import { PAGE_SHELL } from "@/lib/layout";

export const NEXT_SHELL = PAGE_SHELL;

/** Vertical rhythm of a section: 100px top and bottom on desktop. */
export const NEXT_SECTION = "py-16 sm:py-20 lg:py-[100px]";

export const NEXT_H2 =
  "text-balance font-heading text-[2.25rem] font-semibold leading-[1.15] text-espresso sm:text-[2.625rem] lg:text-[48px] lg:leading-[56px]";

export const NEXT_LEAD = "font-body text-base leading-[22px] text-cocoa";

/** A card or step title: Crimson Pro 28/32. */
export const NEXT_H3 =
  "font-heading text-[1.5rem] font-semibold leading-[1.2] text-espresso sm:text-[28px] sm:leading-8";

const BUTTON =
  "inline-flex min-h-14 items-center justify-center rounded-[10px] px-6 py-4 text-center font-body text-base font-semibold leading-6 transition-colors";

/** The one filled action: wine with cream text. */
export const NEXT_BUTTON = `${BUTTON} bg-wine text-cream hover:bg-wine-deep`;

/** A quieter action: a wine outline that fills on hover. */
export const NEXT_BUTTON_OUTLINE = `${BUTTON} border border-wine text-wine hover:bg-wine hover:text-cream`;

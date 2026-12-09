import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";

/*
  The admin's building blocks. A panel is one white sheet on the paper:
  an optional header row, then content that runs to its edges. Lists inside
  it are rows divided by hairlines (ROW), never cards inside the card.
  Panel titles are plain sans; the display serif is kept for page titles
  and figures.
*/

export function AdminPanel({
  title,
  description,
  action,
  className = "",
  children,
}: {
  title?: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgb(48_36_32/0.04)] ${className}`}
    >
      {title ? (
        <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-ink">{title}</h2>
            {description ? (
              <p className="mt-0.5 text-sm text-slate-500">{description}</p>
            ) : null}
          </div>
          {action}
        </header>
      ) : null}
      {children}
    </section>
  );
}

/** A quiet link in a panel header, such as "All elections". */
export function PanelLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-0.5 text-sm font-semibold text-slate-500 transition-colors hover:text-ink"
    >
      {children}
      <ChevronRight aria-hidden className="h-4 w-4" />
    </Link>
  );
}

/** Rows of a list inside a panel, divided by hairlines. */
export const ROWS = "divide-y divide-slate-100";

/** One row: full width, padded like the panel header. */
export const ROW = "px-5 py-3.5 sm:px-6";

/** What a panel shows when its list is empty. */
export function PanelEmpty({ title, body }: { title?: string; body: string }) {
  return (
    <div className="px-6 py-12 text-center">
      {title ? <p className="font-semibold text-ink">{title}</p> : null}
      <p className={`text-sm text-slate-500 ${title ? "mt-1" : ""}`}>{body}</p>
    </div>
  );
}

/**
 * Figures at the top of a page: one sheet split into cells, each cell a
 * label and a number. As links the cells only change their background.
 */
export function StatRow({
  stats,
}: {
  stats: { label: string; value: string | number; href?: string }[];
}) {
  return (
    <section className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 shadow-[0_1px_2px_rgb(48_36_32/0.04)]">
      {stats.map(({ label, value, href }) => {
        const content = (
          <>
            <span className="block text-[13px] leading-snug text-slate-500 sm:text-sm">{label}</span>
            <span className="mt-1.5 block truncate font-display text-[1.6rem] font-medium leading-none tabular-nums text-ink sm:text-[2rem]">
              {value}
            </span>
          </>
        );
        return href ? (
          <Link
            key={label}
            href={href}
            className="flex flex-col justify-between bg-white px-3.5 py-3 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent sm:px-6 sm:py-4"
          >
            {content}
          </Link>
        ) : (
          <div key={label} className="flex flex-col justify-between bg-white px-3.5 py-3 sm:px-6 sm:py-4">
            {content}
          </div>
        );
      })}
    </section>
  );
}

/** Small buttons inside rows (Approve, Reject, Make admin). */
export const ROW_BUTTON = "!h-9 !rounded-lg !px-3.5 !py-0 !text-[13px]";

/** A member's initials in a quiet circle, to make lists of people scannable. */
export function Initials({ name }: { name: string }) {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
  return (
    <span
      aria-hidden
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[13px] font-semibold text-slate-600"
    >
      {letters || "?"}
    </span>
  );
}

/* ---------- Form pieces (create and edit an election) ---------- */

/** A text field: the same edge and blue focus ring as the app's Input. */
export const FIELD =
  "w-full min-w-0 max-w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-[15px] text-ink outline-none transition placeholder:text-slate-400 focus:border-accent focus:ring-4 focus:ring-accent/15";

/** A field's label and the hint under it. */
export const FIELD_LABEL = "block text-sm font-semibold text-ink";
export const FIELD_HINT = "mt-0.5 block text-[13px] leading-relaxed text-slate-500";

/** A segmented control: the track, and one segment, on or off. */
export const SEGMENTS = "inline-flex max-w-full flex-wrap gap-1 rounded-xl bg-slate-100 p-1";
export const segment = (on: boolean) =>
  `inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
    on
      ? "bg-white text-ink shadow-[0_1px_2px_rgb(48_36_32/0.12)]"
      : "text-slate-600 hover:text-ink"
  }`;

/** A quiet text action inside a form ("Add answer", "Remove question"). */
export const TEXT_ACTION =
  "inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-accent transition-colors hover:bg-accent/[0.06] disabled:cursor-not-allowed disabled:text-slate-400 disabled:hover:bg-transparent";

/*
  Shared pieces of the public pages (landing, pricing, audience pages).
  A plain module, not "use client", so server components can use it too.

  Design: the home page's cream & wine (see globals.css). Pages are laid out
  like the election record: each section opens with a rule, its title on
  the left, the content on the right or full width below. Content sits on
  white sheets divided inside, the way a printed form is. Headings in
  Crimson Pro semibold, wine only for what you act on or mark.
*/

/** The page's one headline, set like the ballot's question. */
export const PAGE_TITLE =
  "text-pretty font-display text-[2.5rem] font-semibold leading-[1.12] text-ink sm:text-[3.25rem] lg:text-[56px] lg:leading-[64px] [.locale-el_&]:text-[2.3rem] [.locale-el_&]:sm:text-[2.85rem] [.locale-el_&]:lg:text-[3rem] [.locale-el_&]:lg:leading-[1.15]";

/** The paragraph under the page headline. */
export const PAGE_LEAD = "text-base leading-relaxed text-slate-700 sm:text-[17px]";

/** A ballot-white sheet split into cells by 1px rules (the gap shows through). */
export const SHEET =
  "grid gap-px overflow-hidden rounded-[10px] border border-slate-200 bg-slate-200";

/** One cell of a SHEET. */
export const CELL = "bg-white";

export const TEXT_LINK =
  "font-semibold text-accent underline-offset-4 hover:underline focus-visible:underline";

/**
 * One section of a page, ruled off at the top like a section of the
 * election record. "split": title on the left, content on the right.
 * "wide": title and lead on top, content full width below.
 */
export function Section({
  layout = "split",
  title,
  lead,
  extra,
  ruled = true,
  children,
}: {
  layout?: "split" | "wide";
  title: string;
  lead?: string;
  extra?: React.ReactNode;
  /** False right after a rule that is already there. */
  ruled?: boolean;
  children: React.ReactNode;
}) {
  const head = (
    <div className="flex max-w-2xl flex-col items-start gap-4">
      <h2 className="text-balance font-display text-[2.25rem] font-semibold leading-[1.15] text-ink sm:text-[2.625rem] lg:text-[48px] lg:leading-[56px] [.locale-el_&]:sm:text-[2.25rem] [.locale-el_&]:lg:text-[2.5rem]">
        {title}
      </h2>
      {lead ? <p className="text-base leading-relaxed text-slate-700 sm:text-[17px]">{lead}</p> : null}
      {extra}
    </div>
  );
  return (
    <section className={`py-16 sm:py-24 ${ruled ? "border-t border-slate-300" : ""}`}>
      {layout === "split" ? (
        <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div className="lg:sticky lg:top-10 lg:self-start">{head}</div>
          <div className="min-w-0">{children}</div>
        </div>
      ) : (
        <>
          {head}
          <div className="mt-10 sm:mt-12">{children}</div>
        </>
      )}
    </section>
  );
}

/** Numbered steps on rules: only for content that really is a sequence. */
export function StepList({
  steps,
}: {
  steps: ReadonlyArray<readonly [number: string, title: string, body: string]>;
}) {
  return (
    <ol className="divide-y divide-slate-300">
      {steps.map(([n, title, body]) => (
        <li
          key={n}
          className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-4 py-7 first:pt-1 last:pb-0 sm:grid-cols-[4.5rem_minmax(0,1fr)]"
        >
          <span className="font-display text-[2rem] font-semibold leading-none tabular-nums text-accent">
            {n}
          </span>
          <div>
            <h3 className="font-display text-[1.375rem] font-semibold leading-snug text-ink">{title}</h3>
            <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-slate-600">{body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/**
 * The last call on a page is a ballot too: the community's first one,
 * Nº 0001. `children` is the action row under the perforated line.
 */
export function ClosingTicket({
  stub,
  title,
  body,
  children,
}: {
  /** The stub's left label, e.g. "Official ballot". */
  stub: string;
  title: string;
  body: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-slate-300 py-16 sm:py-24">
      <div className="ballot-wrap mx-auto max-w-2xl">
        <div className="ballot">
          <div className="ballot-stub">
            <span className="ballot-caps !text-slate-700">{stub}</span>
            <span className="ballot-caps">Nº 0001</span>
          </div>
          <div className="ballot-perforation" />
          <div className="px-6 pb-8 pt-9 sm:px-10 sm:pb-10">
            <h2 className="text-balance font-display text-[2.1rem] font-semibold leading-[1.12] text-ink sm:text-[2.6rem]">
              {title}
            </h2>
            <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-slate-600">{body}</p>
            <div className="mt-8 border-t-2 border-dashed border-slate-200 pt-6">{children}</div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The full-width button inside a ClosingTicket, like "Cast ballot" on a real one. */
export const TICKET_CTA =
  "flex h-14 w-full items-center justify-center rounded-xl bg-accent px-6 text-base font-semibold text-cream transition-colors hover:bg-wine-deep";

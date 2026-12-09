import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";

/**
 * Title row at the top of every admin page: an optional trail back up
 * (Elections › Title), the title and a line under it on the left, the
 * page's actions on the right. No label above the title.
 */
export function PageHeader({
  crumbs,
  title,
  description,
  meta,
  action,
}: {
  crumbs?: { href: string; label: string }[];
  title: string;
  description?: ReactNode;
  /** A status or similar, shown on the line above the title. */
  meta?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        {crumbs?.length ? (
          <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1 text-sm">
            {crumbs.map((crumb) => (
              <span key={crumb.href} className="inline-flex min-w-0 items-center gap-1">
                <Link
                  href={crumb.href}
                  className="max-w-[16rem] truncate font-medium text-slate-500 transition-colors hover:text-ink"
                >
                  {crumb.label}
                </Link>
                <ChevronRight aria-hidden className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              </span>
            ))}
          </nav>
        ) : null}
        {meta ? <div className="mb-2 flex flex-wrap items-center gap-3">{meta}</div> : null}
        <h1 className="text-balance font-display text-[1.9rem] font-medium leading-[1.1] tracking-[-0.02em] text-ink sm:text-[2.25rem]">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-slate-600">{description}</p>
        ) : null}
      </div>
      {action ? (
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center">{action}</div>
      ) : null}
    </header>
  );
}

/** Vertical rhythm of an admin page: the header, then sections 24px apart. */
export const ADMIN_PAGE = "py-8 sm:py-10";

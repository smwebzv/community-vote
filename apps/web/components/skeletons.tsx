"use client";

import { useParams } from "next/navigation";
import { AppNav, PublicNav } from "@/components/nav";
import { Card } from "@/components/ui";
import { PAGE_SHELL } from "@/lib/layout";
import { useI18n } from "@/components/i18n/language-provider";

/** A grey shimmering placeholder block. Size it with className. */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`skeleton ${className}`} />;
}

/** Wraps a loading screen so assistive tech announces it once. */
function Busy({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  return (
    <div role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">{t.ui.loading}</span>
      {children}
    </div>
  );
}

function Crumbs() {
  return (
    <div className="flex items-center gap-2">
      <Skeleton className="h-3.5 w-28" />
      <Skeleton className="h-3.5 w-3.5" />
      <Skeleton className="h-3.5 w-20" />
    </div>
  );
}

function Heading({ width = "w-72" }: { width?: string }) {
  return <Skeleton className={`mt-4 h-9 max-w-full ${width} sm:h-10`} />;
}

/** My communities: card grid. */
export function CommunitiesSkeleton() {
  return (
    <div className="min-h-screen bg-slate-100">
      <AppNav />
      <Busy>
        <main className={`${PAGE_SHELL} py-6 sm:py-10`}>
          <Skeleton className="h-36 w-full rounded-3xl" />
          <div className="mt-8 space-y-2">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-3.5 w-64 max-w-full" />
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-5"
              >
                <Skeleton className="h-12 w-12 shrink-0 rounded-2xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
              </div>
            ))}
          </div>
        </main>
      </Busy>
    </div>
  );
}

/** The timeline itself, without a menu: the admin layout already has one. */
export function TimelineSkeleton({ className }: { className: string }) {
  return (
    <Busy>
      <main className={`${PAGE_SHELL} ${className}`}>
        <div className="mx-auto w-full max-w-3xl">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="mt-3 h-10 w-72 max-w-full" />
          <Skeleton className="mt-3 h-4 w-96 max-w-full" />
          <div className="relative mt-10 pl-12">
            <div aria-hidden className="absolute bottom-0 left-4 top-4 w-px bg-slate-200" />
            <Skeleton className="h-64 rounded-3xl !bg-slate-900/90" />
            <Skeleton className="mt-8 h-3 w-28" />
            <Skeleton className="mt-4 h-40 rounded-2xl" />
            <Skeleton className="mt-4 h-40 rounded-2xl" />
          </div>
        </div>
      </main>
    </Busy>
  );
}

/** Member view of a community: the timeline under the top bar. */
export function CommunitySkeleton() {
  // loading.tsx can't await params, so read the id on the client.
  const communityId = useParams<{ communityId?: string }>().communityId;
  return (
    <>
      <AppNav communityId={communityId} />
      <TimelineSkeleton className="py-8 sm:py-10" />
    </>
  );
}

/** Admin pages: nav + dashboard-like body. */
export function AdminSkeleton() {
  // Same frame as an admin page: title, a row of figures, two panels.
  return (
    <Busy>
      <main className={`${PAGE_SHELL} py-8 sm:py-10`}>
        <Heading />
        <Skeleton className="mt-3 h-4 w-80 max-w-full" />
        <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-2.5 bg-white px-6 py-4">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-8 w-12" />
            </div>
          ))}
        </div>
        <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          {[4, 3].map((rows, panel) => (
            <div key={panel} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="border-b border-slate-200 px-6 py-4">
                <Skeleton className="h-4 w-36" />
              </div>
              <div className="divide-y divide-slate-100">
                {Array.from({ length: rows }, (_, i) => (
                  <div key={i} className="space-y-2 px-6 py-4">
                    <Skeleton className="h-4 w-2/3 max-w-xs" />
                    <Skeleton className="h-3 w-1/3 max-w-[10rem]" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </Busy>
  );
}

/** Admin election details / results: header + two columns. */
export function ElectionDetailSkeleton() {
  return (
    <Busy>
      <main className={`${PAGE_SHELL} py-8 sm:py-10`}>
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="mt-4 h-3.5 w-40" />
        <Heading width="w-96" />
        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          {[3, 2].map((rows, panel) => (
            <div key={panel} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="border-b border-slate-200 px-6 py-4">
                <Skeleton className="h-4 w-32" />
              </div>
              <div className="divide-y divide-slate-100">
                {Array.from({ length: rows }, (_, i) => (
                  <div key={i} className="space-y-2 px-6 py-4">
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-3 w-2/3" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </Busy>
  );
}

/** Ballot page. */
export function BallotSkeleton({ communityId }: { communityId?: string }) {
  return (
    <>
      <AppNav communityId={communityId} />
      <Busy>
        <main className={`${PAGE_SHELL} py-8`}>
          <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b-2 border-dashed border-slate-200 px-6 py-4">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-3 w-16" />
              </div>
              <div className="space-y-6 p-6 sm:p-8">
                <Skeleton className="h-9 w-4/5" />
                <Skeleton className="h-4 w-2/3" />
                <div className="space-y-3 pt-2">
                  <Skeleton className="h-16 w-full rounded-2xl" />
                  <Skeleton className="h-16 w-full rounded-2xl" />
                  <Skeleton className="h-16 w-full rounded-2xl" />
                </div>
                <Skeleton className="h-12 w-full rounded-full" />
              </div>
            </div>
            <Card className="hidden h-fit lg:block">
              <Skeleton className="mb-4 h-5 w-36" />
              <div className="space-y-2.5">
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-11/12" />
                <Skeleton className="h-3.5 w-3/4" />
              </div>
            </Card>
          </div>
        </main>
      </Busy>
    </>
  );
}

/** Billing page. The layout already renders the nav and background. */
export function BillingSkeleton() {
  return (
    <Busy>
      <main className={`${PAGE_SHELL} py-8`}>
        <Crumbs />
        <Heading width="w-40" />
        <Skeleton className="mt-3 h-4 w-96 max-w-full" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <Skeleton className="h-5 w-20" />
              <Skeleton className="mt-4 h-9 w-24" />
              <div className="mt-5 space-y-2">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-5/6" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            </Card>
          ))}
        </div>
      </main>
    </Busy>
  );
}

/** Simple centred card (invite, pending…). */
export function CardPageSkeleton() {
  return (
    <>
      <PublicNav />
      <Busy>
        <div className={`${PAGE_SHELL} py-16`}>
          <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8">
            <Skeleton className="h-6 w-3/4" />
            <div className="mt-4 space-y-2">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-5/6" />
            </div>
            <Skeleton className="mt-6 h-11 w-full rounded-full" />
          </div>
        </div>
      </Busy>
    </>
  );
}

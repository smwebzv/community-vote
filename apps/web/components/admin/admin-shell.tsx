"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, use, useEffect, useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  CreditCard,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  ScrollText,
  UserRound,
  Users,
  Vote,
  X,
} from "lucide-react";
import { logoutAction } from "@/app/actions/user/logout/actions";
import { CommunitySwitcher } from "@/components/admin/community-switcher";
import { BrandLogo } from "@/components/brand-logo";
import { useI18n } from "@/components/i18n/language-provider";
import type { SwitchCommunity } from "@/lib/community-switch";

type Item = {
  href: string;
  label: string;
  icon: LucideIcon;
  match: (pathname: string) => boolean;
  badge?: number;
};

/** The values that need an API round-trip. Everything else is instant. */
export type ShellMeta = {
  communityName: string;
  pendingCount: number;
  communities?: SwitchCommunity[];
};

type Props = {
  communityId: string;
  /** Not awaited by the layout: the frame paints first, these fill in. */
  meta: ShellMeta | Promise<ShellMeta>;
  userName?: string;
  userEmail?: string;
  /**
   * The page the menu marks as current. Only for the landing-page screens
   * (app/dev/screens), which live at another address than the real page.
   */
  currentPath?: string;
  children: React.ReactNode;
};

/**
 * The admin workspace: a menu on the left, and what is happening in the middle.
 * On phones the menu is a drawer opened from a top bar.
 */
export function AdminShell({
  communityId,
  meta,
  userName,
  userEmail,
  currentPath,
  children,
}: Props) {
  const routePath = usePathname();
  const pathname = currentPath ?? routePath;
  const { t } = useI18n();
  const ui = t.ui;
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const base = `/admin/${communityId}`;
  const startsWith = (p: string) => (path: string) =>
    path === p || path.startsWith(`${p}/`);

  const workspaceItems = (pendingCount: number): Item[] => [
    {
      href: `${base}/dashboard`,
      label: ui.shellOverview,
      icon: LayoutDashboard,
      match: startsWith(`${base}/dashboard`),
    },
    {
      href: `${base}/elections`,
      label: ui.shellElections,
      icon: Vote,
      match: startsWith(`${base}/elections`),
    },
    {
      href: `${base}/users`,
      label: ui.shellMembers,
      icon: Users,
      match: startsWith(`${base}/users`),
      badge: pendingCount,
    },
    {
      href: `${base}/votes`,
      label: ui.shellVoteLog,
      icon: ScrollText,
      match: startsWith(`${base}/votes`),
    },
  ];
  const community: Item[] = [
    {
      href: `${base}/timeline`,
      label: ui.shellTimeline,
      icon: History,
      match: startsWith(`${base}/timeline`),
    },
  ];
  const account: Item[] = [
    {
      href: `${base}/billing`,
      label: t.nav.billing,
      icon: CreditCard,
      match: startsWith(`${base}/billing`),
    },
    {
      href: `${base}/account`,
      label: t.nav.account,
      icon: UserRound,
      match: startsWith(`${base}/account`),
    },
  ];

  const renderMenu = (m: ShellMeta | null) => (
    <SidebarContent
      pathname={pathname}
      communityId={communityId}
      communityName={m?.communityName}
      communities={m?.communities ?? []}
      main={workspaceItems(m?.pendingCount ?? 0)}
      community={community}
      account={account}
      userName={userName}
      userEmail={userEmail}
      onNavigate={() => setOpen(false)}
    />
  );
  const menu = <WithMeta meta={meta} render={renderMenu} />;

  return (
    <div className="admin-shell min-h-screen lg:pl-64">
      {/* Desktop sidebar: the navy that anchors the page next to the white panels. */}
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-ink text-white lg:flex">
        {menu}
      </aside>

      {/* Mobile top bar + drawer */}
      <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/10 bg-ink px-4 text-white lg:hidden">
        <Link href={`${base}/dashboard`} className="flex min-w-0 items-center gap-2.5">
          <BrandLogo size={28} variant="onDark" alt="" />
          <span className="truncate font-display text-base font-semibold tracking-tight">
            <WithMeta
              meta={meta}
              render={(m) => m?.communityName ?? <NamePlaceholder className="w-28" />}
            />
          </span>
        </Link>
        <button
          type="button"
          aria-label={open ? ui.closeMenu : ui.openMenu}
          aria-expanded={open}
          aria-controls="admin-drawer"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-300 hover:bg-white/10 hover:text-white"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      <div
        className={`no-print fixed inset-0 z-40 lg:hidden ${open ? "" : "pointer-events-none"}`}
        aria-hidden={!open}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label={ui.closeMenu}
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-ink/40 transition-opacity duration-200 ${
            open ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          id="admin-drawer"
          className={`absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col bg-ink text-white shadow-xl transition-transform duration-200 ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {menu}
        </aside>
      </div>

      {children}
    </div>
  );
}

function SidebarContent({
  pathname,
  communityId,
  communityName,
  communities,
  main,
  community,
  account,
  userName,
  userEmail,
  onNavigate,
}: {
  pathname: string;
  communityId: string;
  communityName?: string;
  communities: SwitchCommunity[];
  main: Item[];
  community: Item[];
  account: Item[];
  userName?: string;
  userEmail?: string;
  onNavigate: () => void;
}) {
  const { t } = useI18n();
  const ui = t.ui;
  const initial = (userName || userEmail || "?").trim().charAt(0).toUpperCase();
  const communityInitial = (communityName ?? "").trim().charAt(0).toUpperCase();

  return (
    <>
      <div className="px-4 pb-3 pt-5">
        <Link
          href="/my-communities"
          onClick={onNavigate}
          className="flex w-fit items-center gap-2.5 px-1"
        >
          <BrandLogo size={28} variant="onDark" alt="" />
          <span className="font-display text-[17px] font-semibold tracking-tight text-white">
            Community Vote
          </span>
        </Link>

        {/* The community this workspace runs; opens the list to switch. */}
        <CommunitySwitcher
          communityId={communityId}
          communities={communities}
          pathname={pathname}
          onNavigate={onNavigate}
        >
          <span
            aria-hidden
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white font-display text-sm font-semibold text-ink"
          >
            {communityInitial || "·"}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-white">
              {communityName ?? <NamePlaceholder className="w-28" />}
            </span>
            <span className="block truncate text-xs text-slate-400">{ui.shellAdmin}</span>
          </span>
        </CommunitySwitcher>
      </div>

      <nav className="flex flex-1 flex-col overflow-y-auto px-3 py-2" aria-label={ui.shellAdmin}>
        <NavList items={main} pathname={pathname} onNavigate={onNavigate} />
        <div className="mx-3 my-3 h-px bg-white/10" aria-hidden />
        <NavList items={community} pathname={pathname} onNavigate={onNavigate} />
        <div className="mt-auto pt-6">
          <NavList items={account} pathname={pathname} onNavigate={onNavigate} />
        </div>
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-xl px-2 py-1.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[13px] font-semibold text-white">
            {initial}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              {userName || ui.shellAdmin}
            </p>
            {userEmail ? (
              <p className="truncate text-xs text-slate-400">{userEmail}</p>
            ) : null}
          </div>
          <button
            type="button"
            title={t.nav.signOut}
            aria-label={t.nav.signOut}
            onClick={() => logoutAction()}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  );
}

/** One group of menu links. The current page is a lighter tab with a blue icon. */
function NavList({
  items,
  pathname,
  onNavigate,
}: {
  items: Item[];
  pathname: string;
  onNavigate: () => void;
}) {
  return (
    <ul className="space-y-0.5">
      {items.map((item) => {
        const active = item.match(pathname);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={[
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-white/10 text-white"
                  : "text-slate-300 hover:bg-white/[0.05] hover:text-white",
              ].join(" ")}
            >
              <item.icon
                aria-hidden
                className={`h-[18px] w-[18px] shrink-0 ${active ? "text-[#f8bb83]" : "text-slate-400"}`}
              />
              <span className="flex-1 truncate">{item.label}</span>
              {item.badge ? (
                <span className="min-w-5 rounded-full bg-amber-300 px-1.5 py-0.5 text-center text-[11px] font-semibold leading-none tabular-nums text-ink">
                  {item.badge}
                </span>
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Reads the meta promise inside a Suspense boundary so only these small
 * pieces wait for the API; the sidebar frame and the page itself do not.
 */
function WithMeta({
  meta,
  render,
}: {
  meta: ShellMeta | Promise<ShellMeta>;
  render: (m: ShellMeta | null) => ReactNode;
}) {
  return (
    <Suspense fallback={render(null)}>
      <Resolved meta={meta} render={render} />
    </Suspense>
  );
}

function Resolved({
  meta,
  render,
}: {
  meta: ShellMeta | Promise<ShellMeta>;
  render: (m: ShellMeta | null) => ReactNode;
}) {
  return <>{render(meta instanceof Promise ? use(meta) : meta)}</>;
}

function NamePlaceholder({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-block h-3.5 animate-pulse rounded bg-white/15 align-middle ${className}`}
    />
  );
}

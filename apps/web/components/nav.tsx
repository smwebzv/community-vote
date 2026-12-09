"use client";
import { useEffect, useId, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { CreditCard, LayoutGrid, LogOut, Menu, UserRound, X } from "lucide-react";
import { logoutAction } from "@/app/actions/user/logout/actions";
import { BrandLockup } from "@/components/brand-logo";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { useI18n } from "@/components/i18n/language-provider";
import { PAGE_SHELL } from "@/lib/layout";
import { landingCopy } from "@/lib/i18n/landing";

/**
 * The header of the public pages: a cocoa band. Four links in the middle
 * from 1280px (Greek words and the language name need the room); below
 * that, a menu button opens them as a list under the band. On the home page
 * About, Pricing and Contact jump to its sections.
 */
export function PublicNav({ signedIn = false }: { signedIn?: boolean }) {
  const pathname = usePathname();
  const { t, locale } = useI18n();
  const N = landingCopy(locale).nav;
  const [open, setOpen] = useMobileMenu(pathname);
  const menuId = useId();
  const home = pathname === "/";

  const links = [
    { href: home ? "#about" : "/#about", label: N.about },
    { href: home ? "#pricing" : "/pricing", label: t.nav.pricing },
    { href: "/compare", label: t.landing.compare },
    { href: home ? "#contact" : "/#contact", label: N.contact },
  ];
  const account = signedIn
    ? { href: "/my-communities", label: t.nav.communities }
    : { href: "/login", label: `${t.nav.register}/${t.nav.login}` };
  const current = (href: string) => (href === pathname ? "page" : undefined);

  return (
    <header className="relative z-30 bg-cocoa text-cream">
      <div className={`${PAGE_SHELL} flex h-[72px] items-center justify-between gap-4 lg:h-[100px]`}>
        <Link href="/" aria-label="Community Vote" className="min-w-0">
          <BrandLockup />
        </Link>

        <nav aria-label={N.main} className="hidden items-center gap-9 text-base xl:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={current(link.href)}
              className="underline-offset-8 transition-colors hover:text-white aria-[current=page]:underline aria-[current=page]:decoration-wine aria-[current=page]:decoration-2"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <LanguageSwitcher tone="dark" />
          <Link
            href={account.href}
            aria-current={current(account.href)}
            className="hidden h-11 min-w-[168px] items-center justify-center rounded-[10px] border border-wine px-5 text-base font-semibold transition-colors hover:bg-wine xl:inline-flex"
          >
            {account.label}
          </Link>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? t.ui.closeMenu : t.ui.openMenu}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex size-11 items-center justify-center rounded-[10px] border border-cream/20 transition-colors hover:border-cream/50 xl:hidden"
          >
            {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div id={menuId} className="border-t border-cream/10 xl:hidden">
          <nav aria-label={N.main} className={`${PAGE_SHELL} flex flex-col py-3 text-lg`}>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={current(link.href)}
                onClick={() => setOpen(false)}
                className="border-b border-cream/10 py-3.5 transition-colors hover:text-white"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href={account.href}
              className="my-4 inline-flex h-12 items-center justify-center rounded-[10px] bg-wine px-5 text-base font-semibold transition-colors hover:bg-wine-deep"
            >
              {account.label}
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

type NavItem = { href: string; label: string; icon: LucideIcon; active: boolean };

/** Closes the mobile menu on route change and on Escape. */
function useMobileMenu(pathname: string) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return [open, setOpen] as const;
}

/** Desktop link: text only, active state is an accent line on the header edge. */
function DesktopLink({
  item,
  tone,
}: {
  item: NavItem;
  tone: "light" | "dark";
}) {
  const dark = tone === "dark";
  return (
    <Link
      href={item.href}
      aria-current={item.active ? "page" : undefined}
      className={[
        "relative flex h-full items-center gap-2 whitespace-nowrap px-3.5 text-sm font-semibold transition-colors",
        "after:absolute after:inset-x-3.5 after:-bottom-px after:h-0.5 after:rounded-full after:transition-opacity",
        dark
          ? "after:bg-[#f8bb83]"
          : "after:bg-accent",
        item.active
          ? dark
            ? "text-white after:opacity-100"
            : "text-slate-950 after:opacity-100"
          : dark
            ? "text-slate-400 after:opacity-0 hover:text-white"
            : "text-slate-500 after:opacity-0 hover:text-slate-950",
      ].join(" ")}
    >
      <item.icon className="hidden h-4 w-4 lg:block" />
      {item.label}
    </Link>
  );
}

function SignOutButton({
  tone,
  children = "Sign out",
  className = "",
}: {
  tone: "light" | "dark";
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => logoutAction()}
      className={[
        "inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors",
        tone === "dark"
          ? "border-white/15 text-slate-200 hover:border-white/30 hover:bg-white/10 hover:text-white"
          : "border-slate-300 text-slate-700 hover:border-slate-400 hover:bg-white hover:text-slate-950",
        className,
      ].join(" ")}
    >
      <LogOut className="h-4 w-4" />
      {children}
    </button>
  );
}

function MobilePanel({
  id,
  items,
  tone,
}: {
  id: string;
  items: NavItem[];
  tone: "light" | "dark";
}) {
  const dark = tone === "dark";
  const { t } = useI18n();
  return (
    <nav
      id={id}
      className={`md:hidden ${dark ? "border-t border-white/10" : "border-t border-slate-200"}`}
    >
      <div className={`${PAGE_SHELL} flex flex-col gap-1 py-3 text-sm font-semibold`}>
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={item.active ? "page" : undefined}
            className={[
              "flex items-center gap-3 rounded-xl px-3 py-3 transition-colors",
              dark
                ? item.active
                  ? "bg-white/10 text-white"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
                : item.active
                  ? "bg-white text-slate-950 shadow-sm ring-1 ring-slate-200"
                  : "text-slate-600 hover:bg-white/70 hover:text-slate-950",
            ].join(" ")}
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </Link>
        ))}
        <div className={`my-1 h-px ${dark ? "bg-white/10" : "bg-slate-200"}`} />
        <div className="px-3 py-2">
          <LanguageSwitcher tone={tone} />
        </div>
        <SignOutButton tone={tone} className="justify-center py-2.5">
          {t.nav.signOut}
        </SignOutButton>
      </div>
    </nav>
  );
}

function MenuToggle({
  open,
  onClick,
  controls,
  tone,
}: {
  open: boolean;
  onClick: () => void;
  controls: string;
  tone: "light" | "dark";
}) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl md:hidden ${
        tone === "dark"
          ? "text-slate-200 hover:bg-white/10"
          : "text-slate-700 hover:bg-slate-950/5"
      }`}
      aria-expanded={open}
      aria-controls={controls}
      aria-label={open ? t.ui.closeMenu : t.ui.openMenu}
      onClick={onClick}
    >
      {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
    </button>
  );
}

export function AppNav({ communityId }: { communityId?: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useMobileMenu(pathname);
  const { t } = useI18n();

  const items: NavItem[] = [
    {
      href: "/my-communities",
      label: t.nav.communities,
      icon: LayoutGrid,
      active: pathname === "/my-communities",
    },
    {
      href: "/billing",
      label: t.nav.billing,
      icon: CreditCard,
      active: pathname.startsWith("/billing"),
    },
    {
      href: "/account",
      label: t.nav.account,
      icon: UserRound,
      active: pathname === "/account",
    },
  ];

  return (
    <header className="sticky top-0 z-30 bg-cocoa text-cream">
      <div className={`${PAGE_SHELL} flex h-16 items-center justify-between gap-3 md:h-[72px]`}>
        <Link
          href={communityId ? `/community/${communityId}` : "/my-communities"}
          aria-label="Community Vote"
          className="min-w-0"
        >
          <BrandLockup className="!h-[30px] sm:!h-[34px]" />
        </Link>

        <nav className="hidden h-full items-center md:flex">
          {items.map((item) => (
            <DesktopLink key={item.href} item={item} tone="dark" />
          ))}
          <span className="mx-3 h-5 w-px bg-cream/20" aria-hidden />
          <LanguageSwitcher tone="dark" />
          <SignOutButton tone="dark" className="ml-2">{t.nav.signOut}</SignOutButton>
        </nav>

        <MenuToggle
          open={open}
          onClick={() => setOpen((v) => !v)}
          controls="app-mobile-menu"
          tone="dark"
        />
      </div>
      {open ? <MobilePanel id="app-mobile-menu" items={items} tone="dark" /> : null}
    </header>
  );
}

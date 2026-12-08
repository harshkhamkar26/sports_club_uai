"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Search, User, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/club", label: "Club" },
  { href: "/legacy", label: "Legacy" },
  { href: "/achievements", label: "Achievements" },
  { href: "/olympics", label: "Olympics" },
  { href: "/moments", label: "Moments" },
  { href: "/alumni", label: "Alumni" },
  { href: "/news", label: "News" },
];

export function SiteHeader({
  isAuthenticated = false,
  isApproved = false,
  hasAdminAccess = false,
}: {
  isAuthenticated?: boolean;
  isApproved?: boolean;
  hasAdminAccess?: boolean;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;

    closeButtonRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        openButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const memberHref = !isAuthenticated
    ? "/login"
    : isApproved
      ? "/portal"
      : "/status";
  const memberLabel = !isAuthenticated
    ? "Member Login"
    : isApproved
      ? "Portal"
      : "Status";

  return (
    <header className="sticky top-0 z-40 border-b border-chalk/15 bg-night text-chalk">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="font-display text-xl font-extrabold uppercase tracking-[0.12em] text-chalk transition-colors hover:text-flare sm:text-2xl"
        >
          UAI SPORTS CLUB
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative py-1 text-xs font-semibold uppercase tracking-[0.13em] transition-colors ${
                  active ? "text-flare" : "text-chalk/85 hover:text-chalk"
                }`}
              >
                {item.label}
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-flare"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/search"
            aria-label="Search club archive"
            className="inline-flex items-center gap-1.5 border border-chalk/20 px-2.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-chalk/90 transition-colors hover:border-flare hover:text-flare"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
          </Link>

          {hasAdminAccess ? (
            <Link
              href="/admin"
              className="hidden border border-brass/50 px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-brass transition-colors hover:bg-brass hover:text-night sm:inline-flex"
            >
              Admin
            </Link>
          ) : null}

          <Link
            href={memberHref}
            className="hidden items-center gap-1.5 bg-flare px-3.5 py-2 text-xs font-bold uppercase tracking-[0.12em] text-night transition-colors hover:bg-chalk sm:inline-flex"
          >
            <User className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{memberLabel}</span>
          </Link>

          <button
            ref={openButtonRef}
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center border border-chalk/25 text-chalk hover:border-flare hover:text-flare lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Signature Baton Hairline */}
      <div className="h-[2px] w-full bg-flare" aria-hidden="true" />

      {/* Full-Screen Mobile Menu */}
      {mobileOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-night p-6 text-chalk lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-chalk/15 pb-4">
            <span className="font-display text-xl font-extrabold uppercase tracking-[0.12em]">
              UAI SPORTS CLUB
            </span>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openButtonRef.current?.focus();
              }}
              aria-label="Close navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center border border-chalk/25 text-chalk hover:border-flare hover:text-flare"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <nav className="my-auto flex flex-col gap-3 py-6" aria-label="Mobile primary navigation">
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between border-b border-chalk/10 py-2 font-display text-4xl font-extrabold uppercase tracking-wide ${
                    active ? "text-flare" : "text-chalk hover:text-flare"
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="text-xs font-sans tracking-[0.16em] text-chalk/50">
                    →
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="grid grid-cols-2 gap-3 border-t border-chalk/15 pt-5">
            <Link
              href="/search"
              className="flex items-center justify-center gap-2 border border-chalk/25 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-chalk"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Search
            </Link>
            <Link
              href={memberHref}
              className="flex items-center justify-center gap-2 bg-flare py-3 text-xs font-bold uppercase tracking-[0.12em] text-night"
            >
              <User className="h-4 w-4" aria-hidden="true" />
              {memberLabel}
            </Link>
            {hasAdminAccess ? (
              <Link
                href="/admin"
                className="col-span-2 border border-brass py-3 text-center text-xs font-semibold uppercase tracking-[0.12em] text-brass"
              >
                Admin Console
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </header>
  );
}

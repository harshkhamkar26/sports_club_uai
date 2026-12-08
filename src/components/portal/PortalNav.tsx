"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const PORTAL_TABS = [
  { href: "/portal", label: "Dashboard" },
  { href: "/portal/directory", label: "Alumni Directory" },
  { href: "/portal/mentorship", label: "Mentorship" },
  { href: "/portal/documents", label: "Documents" },
];

export function PortalNav({ roles }: { roles: string[] }) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="border-b border-night/15 bg-chalk-paper">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2">
          {PORTAL_TABS.map((tab) => {
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`border px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.12em] ${
                  active
                    ? "border-night bg-night text-chalk"
                    : "border-night/20 bg-chalk text-night hover:border-flare"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate">
            Roles: {roles.join(", ") || "member"}
          </span>
          <button
            type="button"
            onClick={signOut}
            className="border border-night/25 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-night hover:border-flare hover:text-flare-ink"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
